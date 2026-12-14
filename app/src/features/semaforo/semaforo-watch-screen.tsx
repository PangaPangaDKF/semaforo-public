import { AppIcon } from '@/features/semaforo/ui/app-icon'
import { useRouter, type Href } from 'expo-router'
import { Input } from 'heroui-native/input'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { runSemaforoAlertsCheck } from '@/features/semaforo/data-access/alerts-task'
import { getWatchedItemColor, useSemaforoWatch } from '@/features/semaforo/data-access/semaforo-store'
import { describeAppError } from '@/features/semaforo/ui/api-error-banner'
import { DataButton } from '@/features/semaforo/ui/app-buttons'
import { BrandHeader } from '@/features/semaforo/ui/brand-header'
import { HealthBar } from '@/features/semaforo/ui/health-bar'
import { staggerDelay } from '@/features/semaforo/ui/motion'
import { QrScannerModal } from '@/features/semaforo/ui/qr-scanner-modal'
import { SemaforoFooter } from '@/features/semaforo/ui/semaforo-footer'
import { TokenAvatar } from '@/features/semaforo/ui/token-avatar'
import { VerdictBadge } from '@/features/semaforo/ui/verdict-badge'
import { WatchedWalletRow } from '@/features/semaforo/ui/watched-wallet-row'
import { followWallet, useWatchedWalletsHydration } from '@/features/semaforo/data-access/watch-sync'
import { formatUpdatedAgo } from '@/features/semaforo/util/formatters'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useAuroraVariante } from '@/features/shell/data-access/use-aurora-variante'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { TourTarget } from '@/features/tour/tour-target'
import { LearnHow } from '@/features/glossary/learn-term'
import { useI18n } from '@/i18n'

export function SemaforoWatchScreen() {
  useAuroraVariante(6)
  const { lang, t } = useI18n()
  const { tintColor } = useTheme()
  const router = useRouter()
  const { removeWatchedProject, removeWatchedWallet, watch } = useSemaforoWatch()
  useWatchedWalletsHydration(lang)

  const [walletDir, setWalletDir] = useState('')
  const [walletName, setWalletName] = useState('')
  const [formFeedback, setFormFeedback] = useState<string | null>(null)
  const [checkFeedback, setCheckFeedback] = useState<string | null>(null)
  const [isChecking, setIsChecking] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)

  function handleAddWallet() {
    setFormFeedback(null)
    const res = followWallet(
      {
        dir: walletDir,
        nombre: walletName,
      },
      lang,
    )
    if (!res.ok) {
      if (res.reason === 'invalid_address') setFormFeedback(t.watch.invalidAddress)
      else if (res.reason === 'limit_max_wallets') setFormFeedback(t.watch.limitMaxWallets)
      return
    }
    setWalletDir('')
    setWalletName('')
  }

  async function handleCheckNow() {
    setIsChecking(true)
    setCheckFeedback(null)
    try {
      const res = await runSemaforoAlertsCheck({ showNotifications: true })
      setCheckFeedback(
        res.notifications.length > 0
          ? `${t.watch.alertsCheckedFound} (${res.notifications.length})`
          : t.watch.alertsCheckedNone,
      )
    } catch (err) {
      setCheckFeedback(describeAppError(err, t.errors))
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <ShellUiPage>
      <BrandHeader subtitle={t.watch.subtitle} title={t.watch.title} />
      <View className="-mt-2 flex-row flex-wrap gap-x-2">
        <LearnHow id="feature_watch" />
        <LearnHow id="feature_follow_wallet" label={t.glossary.followWalletLesson} />
      </View>

      <TourTarget className="gap-3 rounded-2xl border border-linea bg-tarjeta p-4" id="watch-check-now">
        {/* Badge on its own line, button full width: side by side it left the card with big fonts. */}
        <View className="self-start rounded-full bg-dato-suave px-2 py-1">
          <Text className="font-cuerpo-semi text-xs text-dato">{t.watch.freeBadge}</Text>
        </View>
        <DataButton
          className="min-h-11 self-stretch"
          icon="refresh-outline"
          label={isChecking ? t.watch.checkingBtn : t.watch.checkNowBtn}
          onPress={() => void handleCheckNow()}
        />
        <Text className="font-cuerpo text-xs text-tinta-suave">{t.watch.planHint}</Text>
        {checkFeedback ? <Text className="font-cuerpo text-xs text-dato">{checkFeedback}</Text> : null}
      </TourTarget>

      <View className="gap-2">
        <Text className="font-titulo text-xl text-tinta">
          {t.watch.projectsSection} ({watch.projects.length})
        </Text>
        {watch.projects.length === 0 ? (
          <View className="items-center gap-2 rounded-2xl border border-linea bg-tarjeta px-4 py-6">
            <View className="h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-linea-fuerte">
              <AppIcon color={tintColor} name="eye-outline" size={30} />
            </View>
            <Text className="font-titulo text-[17px] text-tinta">{t.watch.emptyTitle}</Text>
            <Text className="text-center font-texto text-[13px] leading-5 text-tinta-suave">{t.watch.emptyBody}</Text>
            <DataButton
              className="mt-1 min-h-12 self-stretch"
              icon="search-outline"
              label={t.search.searchTokenBtn}
              onPress={() => router.push('/' as Href)}
            />
          </View>
        ) : (
          watch.projects.map((proj, index) => (
            // Two rows (big fonts squeezed the name to «…»): avatar + name + colour, then bar + date + Sell + delete.
            <View className="gap-2 rounded-2xl border border-linea bg-tarjeta p-3" key={proj.mint}>
              <Pressable
                accessibilityRole="button"
                className="min-h-12 flex-row items-center gap-3"
                onPress={() => router.push(`/proyecto/${encodeURIComponent(proj.mint)}` as Href)}
              >
                <TokenAvatar image={proj.imagen} size={40} symbol={proj.simbolo} />
                <Text className="min-w-0 flex-1 font-cuerpo-semi text-sm text-tinta" numberOfLines={1}>
                  {proj.nombre} <Text className="font-cuerpo text-tinta-suave">· {proj.simbolo}</Text>
                </Text>
                <VerdictBadge color={getWatchedItemColor(proj.lastColor)} size="sm" />
              </Pressable>
              <View className="flex-row items-center gap-2">
                <View className="min-w-0 flex-1 gap-1">
                  <HealthBar delay={staggerDelay(index)} size="mini" value={proj.salud} />
                  <Text className="font-cuerpo text-[11px] text-tinta-suave" numberOfLines={1}>
                    {formatUpdatedAgo(proj.updatedAt, lang)}
                  </Text>
                </View>
                {/* Devnet too: the sell screen only simulates there. */}
                {['rojo', 'red', 'amarillo', 'yellow'].includes(proj.lastColor) ? (
                  <Pressable
                    accessibilityRole="button"
                    className="min-h-10 justify-center rounded-lg border border-firma bg-firma-suave px-3"
                    onPress={() =>
                      router.push(
                        `/vender/${encodeURIComponent(proj.mint)}?symbol=${encodeURIComponent(proj.simbolo)}` as Href,
                      )
                    }
                  >
                    <Text className="font-texto-semi text-xs text-firma-texto">{t.sync.sellBtn}</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  accessibilityLabel={t.watch.removeBtn}
                  accessibilityRole="button"
                  className="h-11 w-11 items-center justify-center"
                  onPress={() => removeWatchedProject(proj.mint)}
                >
                  <AppIcon color={tintColor} name="trash-outline" size={18} />
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>

      <View className="gap-2">
        <Text className="font-titulo text-xl text-tinta">
          {t.watch.walletsSection} ({watch.wallets.length})
        </Text>
        {watch.wallets.length === 0 ? (
          <View className="rounded-2xl border border-linea bg-tarjeta p-4">
            <Text className="font-cuerpo text-sm text-tinta-suave">{t.watch.emptyWallets}</Text>
          </View>
        ) : (
          watch.wallets.map((wal) => (
            <WatchedWalletRow
              entrada={watch.ultimos[`cartera:${wal.dir}`]}
              key={wal.dir}
              onRemove={() => removeWatchedWallet(wal.dir)}
              removeLabel={t.watch.removeBtn}
              wallet={wal}
            />
          ))
        )}
      </View>

      <View className="gap-3 rounded-2xl border border-linea bg-tarjeta p-4">
        <Text className="font-titulo text-base text-tinta">{t.watch.addWalletTitle}</Text>
        <View className="flex-row items-center gap-2">
          <View className="flex-1">
            <Input
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setWalletDir}
              placeholder={t.watch.walletAddressPlaceholder}
              value={walletDir}
            />
          </View>
          <Pressable
            accessibilityLabel={t.search.scanQr}
            accessibilityRole="button"
            className="h-12 items-center justify-center rounded-xl border border-dato-borde bg-dato-suave px-3"
            onPress={() => setQrOpen(true)}
          >
            <AppIcon color={tintColor} name="qr-code-outline" size={20} />
          </Pressable>
        </View>
        <Input onChangeText={setWalletName} placeholder={t.watch.walletNamePlaceholder} value={walletName} />
        {formFeedback ? <Text className="font-cuerpo text-xs text-veredicto-ojo">{formFeedback}</Text> : null}
        <DataButton icon="add-outline" label={t.watch.addWalletBtn} onPress={handleAddWallet} />
      </View>

      <SemaforoFooter />

      <QrScannerModal
        onClose={() => setQrOpen(false)}
        onScanned={(parsed) => {
          setWalletDir(parsed.address ?? parsed.query)
        }}
        visible={qrOpen}
      />
    </ShellUiPage>
  )
}
