import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'

import { notifyRuleChanges } from '@/features/semaforo/data-access/alerts-task'
import { semaforoApi } from '@/features/semaforo/data-access/api'
import { useSemaforoRules, useSemaforoWatch } from '@/features/semaforo/data-access/semaforo-store'
import { rejudgeWatchedProjects, type RuleImpactChange } from '@/features/semaforo/data-access/watch-sync'
import { HealthBar } from '@/features/semaforo/ui/health-bar'
import { TokenAvatar } from '@/features/semaforo/ui/token-avatar'
import { VerdictBadge } from '@/features/semaforo/ui/verdict-badge'
import { resolveApiPerfil } from '@/features/semaforo/util/rules'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

// Jupiter: a well-known token, used as the live example when nothing is watched yet.
const EXAMPLE = { mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', nombre: 'Jupiter', simbolo: 'JUP' }
const REJUDGE_DEBOUNCE_MS = 1200

/**
 * What the rules DO, right under the rules: a live verdict that moves with every profile or number, and the
 * watched tokens whose colour these rules just changed (owner 2026-12-12: «risky or normal does nothing»).
 */
export function RulesImpactPanel() {
  const { lang, t } = useI18n()
  const { tintColor } = useTheme()
  const { rules } = useSemaforoRules()
  const { watch } = useSemaforoWatch()
  const perfil = resolveApiPerfil(rules.selectedProfile, rules.customNumbers)
  const perfilKey = JSON.stringify(perfil)

  const first = watch.projects[0]
  const previewMint = first?.mint ?? EXAMPLE.mint
  const isExample = !first

  const preview = useQuery({
    placeholderData: keepPreviousData,
    queryFn: () => semaforoApi.proyecto({ lang, mint: previewMint, perfil }),
    queryKey: ['semaforo-proyecto', previewMint, perfilKey, lang],
  })

  const [checking, setChecking] = useState(false)
  const [impact, setImpact] = useState<RuleImpactChange[] | null>(null)
  const firstRun = useRef(true)

  useEffect(() => {
    // The first render is the rules as they were: nothing changed yet, so nothing to re-judge.
    if (firstRun.current) {
      firstRun.current = false
      return
    }
    if (watch.projects.length === 0) return
    let active = true
    const timer = setTimeout(() => {
      setChecking(true)
      void rejudgeWatchedProjects(JSON.parse(perfilKey), lang)
        .then(async (changes) => {
          if (!active) return
          setImpact(changes)
          await notifyRuleChanges(changes)
        })
        .finally(() => {
          if (active) setChecking(false)
        })
    }, REJUDGE_DEBOUNCE_MS)
    return () => {
      active = false
      clearTimeout(timer)
    }
    // Only a change of the rules themselves re-judges the list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perfilKey])

  const informe = preview.data?.informe
  const salud = typeof informe?.salud === 'number' ? informe.salud : null

  return (
    <View className="gap-3 rounded-2xl border border-dato-borde bg-tarjeta p-4">
      <View className="flex-row items-center gap-2">
        <Text className="flex-1 font-texto-semi text-xs text-dato">{t.sync.previewTitle}</Text>
        {preview.isFetching ? <ActivityIndicator color={tintColor} size="small" /> : null}
      </View>

      <View className="flex-row items-center gap-3">
        <TokenAvatar
          image={preview.data?.imagen ?? first?.imagen}
          size={36}
          symbol={preview.data?.simbolo ?? first?.simbolo ?? EXAMPLE.simbolo}
        />
        <View className="min-w-0 flex-1 gap-1">
          <View className="min-w-0 flex-row items-center gap-1.5">
            <Text className="shrink font-texto-semi text-sm text-tinta" numberOfLines={1}>
              {preview.data?.nombre ?? first?.nombre ?? EXAMPLE.nombre}
            </Text>
            {isExample ? (
              <View className="shrink-0 rounded-full bg-tarjeta-alta px-1.5 py-0.5">
                <Text className="font-texto text-[9.5px] text-tinta-suave">{t.sync.previewExample}</Text>
              </View>
            ) : null}
          </View>
          <View className="flex-row items-center gap-2">
            <HealthBar className="flex-1" color={informe?.global} size="mini" value={salud} />
            <Text className="w-12 text-right font-texto-semi text-xs text-tinta tabular-nums">
              {salud !== null ? `${Math.round(salud)}/100` : '--'}
            </Text>
          </View>
        </View>
        <VerdictBadge color={informe?.global ?? 'gris'} size="sm" />
      </View>
      <Text className="font-texto text-[11px] leading-4 text-tinta-suave">{t.sync.previewHint}</Text>

      {checking ? (
        <Text className="font-texto text-[11.5px] text-tinta-media">{t.sync.impactChecking}</Text>
      ) : impact ? (
        <View className="gap-1.5 border-t border-linea pt-2">
          <Text className="font-texto-semi text-xs text-tinta">{t.sync.impactTitle}</Text>
          {impact.length === 0 ? (
            <Text className="font-texto text-[11.5px] text-tinta-suave">{t.sync.impactNone}</Text>
          ) : (
            impact.map((c) => (
              <View className="gap-0.5" key={c.mint}>
                <View className="flex-row items-center gap-1.5">
                  <Text className="shrink font-texto-semi text-xs text-tinta" numberOfLines={1}>
                    {c.simbolo.toUpperCase()}
                  </Text>
                  <VerdictBadge color={c.from} size="sm" />
                  <Text className="font-texto text-xs text-tinta-suave">→</Text>
                  <VerdictBadge color={c.to} size="sm" />
                </View>
                {c.motivo ? (
                  <Text className="font-texto text-[11px] leading-4 text-tinta-suave" numberOfLines={2}>
                    {c.motivo}
                  </Text>
                ) : null}
              </View>
            ))
          )}
        </View>
      ) : null}
    </View>
  )
}
