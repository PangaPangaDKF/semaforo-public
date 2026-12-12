import * as BackgroundTask from 'expo-background-task'
import {
  AndroidImportance,
  clearLastNotificationResponseAsync,
  DEFAULT_ACTION_IDENTIFIER,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  useLastNotificationResponse,
} from 'expo-notifications'
import { useRouter, type Href } from 'expo-router'
import * as TaskManager from 'expo-task-manager'
import { useEffect, useRef } from 'react'
import { Platform } from 'react-native'

import { semaforoApi } from '@/features/semaforo/data-access/api'
import {
  $rulesState,
  $watchState,
  applyAlertCheckSnapshot,
  buildVigilanciasPayload,
  setAlertsEnabledFlag,
} from '@/features/semaforo/data-access/semaforo-store'
import { isWorse, type RuleImpactChange } from '@/features/semaforo/data-access/watch-sync'
import { filterAndMergeAlertChanges, type FilteredNotificationItem } from '@/features/semaforo/util/alerts-diff'
import { resolveApiPerfil } from '@/features/semaforo/util/rules'
import { getActiveLang, getTranslations } from '@/i18n'

export const SEMAFORO_ALERTS_TASK = 'semaforo-alerts-background-task'
const ANDROID_ALERT_CHANNEL_ID = 'semaforo-rule-alerts'

setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

async function ensureAndroidAlertChannel() {
  if (Platform.OS !== 'android') return
  await setNotificationChannelAsync(ANDROID_ALERT_CHANNEL_ID, {
    importance: AndroidImportance.HIGH,
    lightColor: '#9945FF',
    name: getTranslations().rules.alertsChannelName,
    vibrationPattern: [0, 250, 150, 250],
  })
}

export async function runSemaforoAlertsCheck(options: { showNotifications?: boolean } = {}): Promise<{
  checked: boolean
  notifications: FilteredNotificationItem[]
  reason?: 'empty'
}> {
  const showNotifications = options.showNotifications ?? true
  const watch = $watchState.get()
  const rules = $rulesState.get()
  const vigilancias = buildVigilanciasPayload(watch)

  if (vigilancias.length === 0) {
    return { checked: true, notifications: [], reason: 'empty' }
  }

  const lang = getActiveLang()
  const perfil = resolveApiPerfil(rules.selectedProfile, rules.customNumbers)

  const response = await semaforoApi.alertas({
    lang,
    perfil,
    ultimos: watch.ultimos,
    vigilancias,
  })

  const { nextUltimos, notifications } = filterAndMergeAlertChanges({
    alertRed: rules.alertRed,
    alertYellow: rules.alertYellow,
    cambios: response.cambios,
    estados: response.estados,
    prevUltimos: watch.ultimos,
  })

  const changedColorsByClave: Record<string, string> = {}
  for (const cambio of response.cambios ?? []) {
    if (cambio?.clave && typeof cambio.color === 'string') {
      changedColorsByClave[cambio.clave] = cambio.color
    }
  }

  applyAlertCheckSnapshot({
    changedColorsByClave,
    nextUltimos,
  })

  if (showNotifications && notifications.length > 0) {
    const perms = await getPermissionsAsync()
    const t = getTranslations(lang)
    if (perms.granted) {
      await ensureAndroidAlertChannel()
      for (const item of notifications) {
        // The verdict word, not an emoji: the colour already travels in `color` (Android accent).
        const verdictWord =
          item.color === 'red' ? t.colors.red : item.color === 'yellow' ? t.colors.yellow : t.colors.grey
        await scheduleNotificationAsync({
          content: {
            body: item.texto,
            color: item.color === 'red' ? '#ef4444' : '#eab308',
            data: {
              clave: item.clave,
              mint: item.mint,
              route: item.route,
            },
            sound: 'default',
            title: `${verdictWord}: ${item.titulo}`,
          },
          trigger: Platform.OS === 'android' ? { channelId: ANDROID_ALERT_CHANNEL_ID } : null,
        })
      }
    }
  }

  return { checked: true, notifications }
}

/**
 * A rule change that makes a watched token worse warns like a background alert does: same channel, same
 * «red only / red and yellow» choice, and the tap opens the token with its Sell action (fromAlert=1).
 * Returns how many notifications were shown.
 */
export async function notifyRuleChanges(changes: RuleImpactChange[]): Promise<number> {
  const rules = $rulesState.get()
  if (!$watchState.get().alertsEnabled) return 0
  const relevant = changes.filter(
    (c) => isWorse(c.from, c.to) && ((c.to === 'red' && rules.alertRed) || (c.to === 'yellow' && rules.alertYellow)),
  )
  if (relevant.length === 0) return 0
  const perms = await getPermissionsAsync()
  if (!perms.granted) return 0
  await ensureAndroidAlertChannel()
  const t = getTranslations(getActiveLang())
  for (const c of relevant) {
    const colorWord = c.to === 'red' ? t.colors.red : t.colors.yellow
    await scheduleNotificationAsync({
      content: {
        body: c.motivo ?? t.sync.ruleChangeNotifBody.replace('{color}', colorWord),
        color: c.to === 'red' ? '#ef4444' : '#eab308',
        data: { mint: c.mint, route: `/proyecto/${encodeURIComponent(c.mint)}?fromAlert=1` },
        sound: 'default',
        title: `${colorWord}: ${c.nombre} (${c.simbolo.toUpperCase()})`,
      },
      trigger: Platform.OS === 'android' ? { channelId: ANDROID_ALERT_CHANNEL_ID } : null,
    })
  }
  return relevant.length
}

if (!TaskManager.isTaskDefined(SEMAFORO_ALERTS_TASK)) {
  TaskManager.defineTask(SEMAFORO_ALERTS_TASK, async () => {
    try {
      await runSemaforoAlertsCheck({ showNotifications: true })
      return BackgroundTask.BackgroundTaskResult.Success
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed
    }
  })
}

export async function syncBackgroundTaskIfAuthorized() {
  try {
    const watch = $watchState.get()
    if (!watch.alertsEnabled) return
    const status = await BackgroundTask.getStatusAsync()
    if (status !== BackgroundTask.BackgroundTaskStatus.Available) return
    const registered = await TaskManager.isTaskRegisteredAsync(SEMAFORO_ALERTS_TASK)
    if (!registered) {
      await BackgroundTask.registerTaskAsync(SEMAFORO_ALERTS_TASK, {
        minimumInterval: 15,
      })
    }
  } catch {
    // Ignore on platforms where WorkManager is unavailable (e.g. web)
  }
}

export async function requestAlertsPermissionAndRegisterTask(): Promise<boolean> {
  let perms = await getPermissionsAsync()
  if (!perms.granted) {
    perms = await requestPermissionsAsync()
  }
  if (!perms.granted) {
    setAlertsEnabledFlag(false)
    return false
  }

  try {
    await ensureAndroidAlertChannel()
    const status = await BackgroundTask.getStatusAsync()
    if (status !== BackgroundTask.BackgroundTaskStatus.Available) {
      setAlertsEnabledFlag(false)
      return false
    }
    const registered = await TaskManager.isTaskRegisteredAsync(SEMAFORO_ALERTS_TASK)
    if (!registered) {
      await BackgroundTask.registerTaskAsync(SEMAFORO_ALERTS_TASK, {
        minimumInterval: 15,
      })
    }
    setAlertsEnabledFlag(true)
    return true
  } catch {
    setAlertsEnabledFlag(false)
    return false
  }
}

export function useNotificationDeepLinkObserver() {
  const router = useRouter()
  const lastResponse = useLastNotificationResponse()
  const handledIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!lastResponse) return
    if (lastResponse.actionIdentifier !== DEFAULT_ACTION_IDENTIFIER) return
    const reqId = lastResponse.notification.request.identifier
    if (handledIdRef.current === reqId) return

    const data = lastResponse.notification.request.content.data as { mint?: unknown; route?: unknown } | undefined
    const targetRoute =
      typeof data?.route === 'string' && data.route.startsWith('/')
        ? data.route
        : typeof data?.mint === 'string' && data.mint.length > 0
          ? `/proyecto/${encodeURIComponent(data.mint)}?fromAlert=1`
          : null

    if (targetRoute) {
      handledIdRef.current = reqId
      void (async () => {
        router.push(targetRoute as Href)
        await clearLastNotificationResponseAsync()
      })().catch(() => {})
    }
  }, [lastResponse, router])
}
