import { keepPreviousData, useQuery } from '@tanstack/react-query'
import * as Linking from 'expo-linking'
import { useFocusEffect, useRouter, type Href } from 'expo-router'
import { Info, Heart, TrendDown, TrendUp } from 'phosphor-react-native'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { useCSSVariable } from 'uniwind'

import { clearAssistantToken, openResearch, setAssistantToken } from '@/features/assistant/assistant-store'
import { LearnHow, LearnTerm } from '@/features/glossary/learn-term'
import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { semaforoApi } from '@/features/semaforo/data-access/api'
import { useSemaforoRules, useSemaforoWatch } from '@/features/semaforo/data-access/semaforo-store'
import { SemaforoProjectWallets } from '@/features/semaforo/semaforo-project-wallets'
import { DataButton, SignatureButton } from '@/features/semaforo/ui/app-buttons'
import { AreaIcon } from '@/features/semaforo/ui/area-icon'
import { BrandHairline } from '@/features/semaforo/ui/brand-header'
import { ProviderErrorState } from '@/features/semaforo/ui/error-state'
import { HealthBar } from '@/features/semaforo/ui/health-bar'
import { staggerDelay } from '@/features/semaforo/ui/motion'
import { QueMideSheet } from '@/features/semaforo/ui/que-mide-sheet'
import { SemaforoFooter } from '@/features/semaforo/ui/semaforo-footer'
import { ProfileSwitcher } from '@/features/semaforo/ui/profile-switcher'
import { PoolsCard } from '@/features/semaforo/ui/pools-card'
import { RugWarningBanner, TokenHistoryCard } from '@/features/semaforo/ui/token-history'
import { ProjectSkeleton } from '@/features/semaforo/ui/skeleton'
import { TourTarget } from '@/features/tour/tour-target'
import { TokenAvatar } from '@/features/semaforo/ui/token-avatar'
import { VerdictBadge, verdictTone, type VerdictTone } from '@/features/semaforo/ui/verdict-badge'
import {
  formatPct,
  formatStoryLine,
  formatUpdatedAgo,
  formatUsd,
  normalizeTrafficColor,
  shortAddress,
} from '@/features/semaforo/util/formatters'
import { conteoAreas, listaNatural, motivoVeredicto, rellenoConteo } from '@/features/semaforo/util/presentacion'
import { resolveApiPerfil } from '@/features/semaforo/util/rules'
import { prepararQueMide, prepararSegundaOpinion, type QueMidePreparado } from '@/features/semaforo/util/semaforo-v5'
import { prepararMemecoin, prepararPorQueFalta } from '@/features/semaforo/util/semaforo-v6'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useAuroraVariante } from '@/features/shell/data-access/use-aurora-variante'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { useI18n } from '@/i18n'

const COINGECKO_API_URL = 'https://www.coingecko.com/en/api'

/** The Coingecko endpoint behind each area (the mockup's «¿de dónde sale?» line). */
const AREA_SOURCE: Record<string, { endpoint: string; code: string }> = {
  actividad: { code: 'kind / volume_in_usd', endpoint: 'trades' },
  creador: { code: 'developer', endpoint: 'token info' },
  duenos: { code: 'supply', endpoint: 'top_holders' },
  mercado: { code: 'reserve_in_usd', endpoint: 'pools' },
  reglas: { code: 'mint / freeze authority', endpoint: 'token info' },
  vida: { code: 'holders_chart', endpoint: 'market_chart' },
}

/** Area id -> its Tap-to-Learn lesson (glossary-data.mjs). */
const LECCION_DE_AREA: Record<string, string> = {
  actividad: 'sell_pressure',
  creador: 'creator_wallet',
  duenos: 'top_holders',
  mercado: 'liquidity',
  reglas: 'mint_freeze',
  vida: 'ath',
}

/** Dot colour of a memecoin danger: the same verdict colours used everywhere else. */
const DANGER_DOT: Record<VerdictTone, string> = {
  ok: 'bg-veredicto-ok-relleno',
  ojo: 'bg-veredicto-ojo-relleno',
  salir: 'bg-veredicto-salir-relleno',
  gris: 'bg-veredicto-gris-relleno',
}

function SourceLine({ areaId }: { areaId: string }) {
  const { t } = useI18n()
  const source = AREA_SOURCE[areaId]
  if (!source) return null

  return (
    <Pressable
      accessibilityRole="link"
      className="flex-row flex-wrap items-center gap-1 py-1"
      // Invisible touch margin instead of a 44-point box: the box left a blank band above «What does it measure?».
      hitSlop={10}
      onPress={() => {
        void Linking.openURL(COINGECKO_API_URL).catch(() => {})
      }}
    >
      <Text className="font-texto text-[11px] text-tinta-media">{t.project.whereFrom}</Text>
      <Text className="font-texto-semi text-[11.5px] text-dato underline">{source.endpoint}</Text>
      <Text className="font-mono text-[10.5px] text-tinta-media">{source.code}</Text>
    </Pressable>
  )
}

export function SemaforoProjectScreen({ fromAlert = false, mint }: { fromAlert?: boolean; mint: string }) {
  useAuroraVariante(2)
  const { lang, t } = useI18n()
  const { mutedColor, tintColor } = useTheme()
  const [okColor, ojoColor, salirColor, grisColor] = useCSSVariable([
    '--color-veredicto-ok',
    '--color-veredicto-ojo',
    '--color-veredicto-salir',
    '--color-veredicto-gris-icono',
  ]) as (string | undefined)[]
  const { cluster } = useAppCluster()
  const router = useRouter()
  const { rules } = useSemaforoRules()
  const { removeWatchedProject, syncCachedProjectVerdict, upsertWatchedProject, watch } = useSemaforoWatch()

  const [expandedAreas, setExpandedAreas] = useState<Record<string, boolean>>({})
  const [watchFeedback, setWatchFeedback] = useState<string | null>(null)
  const [queMide, setQueMide] = useState<QueMidePreparado | null>(null)

  const perfil = resolveApiPerfil(rules.selectedProfile, rules.customNumbers)
  const profileLabel = t.profiles[rules.selectedProfile]
  const isMainnet = cluster.id === 'solana:mainnet'

  const projectQuery = useQuery({
    enabled: mint.trim().length > 0,
    // Switching profile keeps the last verdict on screen while the new one loads (no skeleton flash).
    placeholderData: keepPreviousData,
    queryFn: () =>
      semaforoApi.proyecto({
        lang,
        mint: mint.trim(),
        perfil,
      }),
    queryKey: ['semaforo-proyecto', mint.trim(), JSON.stringify(perfil), lang],
  })

  const data = projectQuery.data
  const isWatched = watch.projects.some((p) => p.mint === mint.trim())
  const salud = typeof data?.informe?.salud === 'number' ? data.informe.salud : null
  const segundaOpinion = prepararSegundaOpinion(data?.informe?.segundaOpinion)

  // Lets the Gecko assistant explain THIS verdict in plain words; built only from the server's report. Written only
  // while this page is in front: a page left loading under another one must not paint its colour there (v30 review:
  // SOL's late report turned JUP's header gecko green). The mint is the address's, which the readers compare.
  const informe = data?.informe
  const mintRuta = mint.trim()
  useFocusEffect(
    useCallback(() => {
      if (!informe) return
      setAssistantToken({
        areas: (informe.areas ?? []).map((a) => ({ color: String(a.color ?? ''), titulo: String(a.titulo ?? '') })),
        mint: mintRuta,
        global: informe.global ?? null,
        gtBajo: Boolean(segundaOpinion?.bajoTuMinimo),
        nombre: data?.simbolo || data?.nombre || null,
        rugRojo: data?.alertaRug?.nivel === 'rojo',
        salud: typeof informe.salud === 'number' ? informe.salud : null,
      })
      return () => clearAssistantToken(mintRuta)
    }, [informe, segundaOpinion?.bajoTuMinimo, data?.simbolo, data?.nombre, data?.alertaRug?.nivel, mintRuta]),
  )
  // «4 of 6 checks OK» replaces the opaque «69/100» (a cap keeps that number at 69 or 39); the bar stays.
  const conteo = conteoAreas(informe?.areas)
  const motivo = informe
    ? motivoVeredicto({
        areas: informe.areas ?? [],
        global: informe.global,
        gtBajo: Boolean(segundaOpinion?.bajoTuMinimo),
        rugRojo: data?.alertaRug?.nivel === 'rojo',
      })
    : null
  const motivoTexto = !motivo
    ? null
    : motivo.tipo === 'rug'
      ? t.project.flagRug
      : motivo.tipo === 'rojo'
        ? motivo.nombres.length
          ? t.project.flagRed.replace(
              '{areas}',
              listaNatural(
                motivo.nombres.map((n) => `«${n}»`),
                lang,
              ),
            )
          : t.project.flagRedRules
        : motivo.tipo === 'gt'
          ? t.project.flagGt
          : motivo.tipo === 'amarillo'
            ? (motivo.n === 1 ? t.project.flagYellowOne : t.project.flagYellow)
                .replace('{n}', String(motivo.n))
                .replace(
                  '{areas}',
                  listaNatural(
                    motivo.nombres.map((n) => `«${n}»`),
                    lang,
                  ),
                )
            : motivo.tipo === 'verdeGris'
              ? t.project.flagGreenGrey.replace(
                  '{areas}',
                  listaNatural(
                    motivo.nombres.map((n) => `«${n}»`),
                    lang,
                  ),
                )
              : t.project.flagGrey
  const memecoin = prepararMemecoin(data?.informe?.memecoin)
  const previousHealth = watch.projects.find((p) => p.mint === mint.trim())?.salud ?? null
  const isRejudging = projectQuery.isPlaceholderData && projectQuery.isFetching

  // What the last profile change did to THIS token: «Normal 68 Watch → Cautious 39 Exit».
  const lastJudged = useRef<{
    mint: string
    perfil: string
    global: string
    salud: number | null
    profileId: string
  } | null>(null)
  // Tied to its token: the screen can be reused for another mint, and the line must never compare two tokens.
  const [profileDeltaState, setProfileDelta] = useState<{
    mint: string
    fromProfile: string
    fromColor: string
    fromSalud: number | null
  } | null>(null)
  useEffect(() => {
    if (!data || projectQuery.isPlaceholderData) return
    const key = JSON.stringify(perfil)
    const prev = lastJudged.current
    if (prev && prev.mint === data.mint && prev.perfil !== key) {
      setProfileDelta({ fromColor: prev.global, fromProfile: prev.profileId, fromSalud: prev.salud, mint: data.mint })
    }
    lastJudged.current = {
      global: data.informe?.global ?? 'gris',
      mint: data.mint,
      perfil: key,
      profileId: rules.selectedProfile,
      salud,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, projectQuery.isPlaceholderData])
  const profileDelta = profileDeltaState?.mint === mint.trim() ? profileDeltaState : null

  useEffect(() => {
    if (data && isWatched) {
      syncCachedProjectVerdict(data.mint, data.informe?.global ?? 'gris', data.informe?.resumen ?? null, salud)
    }
  }, [data, isWatched, salud, syncCachedProjectVerdict])

  function toggleArea(id: string) {
    setExpandedAreas((curr) => ({ ...curr, [id]: !curr[id] }))
  }

  function handleToggleWatchProject() {
    setWatchFeedback(null)
    if (isWatched) {
      removeWatchedProject(mint.trim())
      return
    }
    const res = upsertWatchedProject({
      imagen: data?.imagen ?? null,
      lastColor: data?.informe?.global ?? 'gris',
      mint: mint.trim(),
      nombre: data?.nombre ?? shortAddress(mint, 4),
      resumen: data?.informe?.resumen ?? null,
      salud,
      simbolo: data?.simbolo ?? 'SPL',
    })
    if (!res.ok) {
      if (res.reason === 'limit_max_projects') setWatchFeedback(t.watch.limitMaxProjects)
      else setWatchFeedback(t.watch.invalidAddress)
    }
  }

  const globalColor = normalizeTrafficColor(data?.informe?.global)
  const globalTone = verdictTone(data?.informe?.global)
  const verdictColor =
    globalTone === 'ok' ? okColor : globalTone === 'ojo' ? ojoColor : globalTone === 'salir' ? salirColor : grisColor
  const storyLine = formatStoryLine(data?.historia)
  const sellHref = `/vender/${encodeURIComponent(mint.trim())}${
    data?.simbolo ? `?symbol=${encodeURIComponent(data.simbolo)}` : ''
  }` as Href

  // Devnet too (Gemini review 2026-12-12): the sell screen asks Jupiter for a quote and only SIMULATES there.
  const sellAction = data ? (
    <View className="gap-1">
      <SignatureButton icon="swap-horizontal-outline" label={t.project.sellBtn} onPress={() => router.push(sellHref)} />
      <LearnHow id="feature_prepare_sale" />
      {isMainnet ? null : (
        <Text className="text-center font-texto text-xs text-tinta-suave">{t.sell.devnetSimBadge}</Text>
      )}
    </View>
  ) : null

  return (
    <ShellUiPage>
      <BrandHairline />

      {fromAlert ? (
        <View className="gap-3 rounded-2xl border border-veredicto-salir bg-veredicto-salir-suave p-4">
          <View className="flex-row items-center gap-2">
            <VerdictBadge color="red" size="sm" />
            <Text className="flex-1 font-texto-fuerte text-sm text-veredicto-salir">{t.project.alertBannerTitle}</Text>
          </View>
          <Text className="font-texto text-sm text-tinta">{t.project.alertBannerBody}</Text>
          {previousHealth !== null && salud !== null && previousHealth !== salud ? (
            <View className="gap-1">
              <Text className="font-texto text-[11px] text-tinta-suave">{t.project.healthBefore}</Text>
              <HealthBar color={globalColor} value={previousHealth} />
            </View>
          ) : null}
          {sellAction}
        </View>
      ) : null}

      {projectQuery.isLoading ? <ProjectSkeleton /> : null}

      {projectQuery.isError ? <ProviderErrorState onRetry={() => void projectQuery.refetch()} /> : null}

      {data ? (
        <>
          <RugWarningBanner alerta={data.alertaRug} />

          <View className="flex-row items-center gap-3">
            <TokenAvatar image={data.imagen} size={52} symbol={data.simbolo || data.nombre} />
            <View className="flex-1 gap-0.5">
              <View className="flex-row flex-wrap items-baseline gap-1.5">
                <Text className="font-titulo text-lg text-tinta" numberOfLines={1}>
                  {data.nombre}
                </Text>
                <Text className="font-texto text-sm text-tinta-suave">{data.simbolo?.toUpperCase()}</Text>
              </View>
              <Text className="font-mono text-[11px] text-tinta-suave">{shortAddress(data.mint, 6)}</Text>
              <View className="flex-row flex-wrap items-center gap-2">
                <Text className="font-titulo text-2xl text-tinta tabular-nums">{formatUsd(data.precioUsd)}</Text>
                {data.cambio24h !== null && data.cambio24h !== undefined ? (
                  <View className="flex-row items-center gap-0.5">
                    {data.cambio24h >= 0 ? (
                      <TrendUp color={tintColor} size={14} weight="bold" />
                    ) : (
                      <TrendDown color={mutedColor} size={14} weight="bold" />
                    )}
                    <Text
                      className={
                        data.cambio24h >= 0
                          ? 'font-texto-semi text-xs text-veredicto-ok tabular-nums'
                          : 'font-texto-semi text-xs text-tinta-media tabular-nums'
                      }
                    >
                      {formatPct(data.cambio24h, { signed: true })} · {t.project.price24h}
                    </Text>
                  </View>
                ) : (
                  <Text className="font-texto text-xs text-tinta-suave">
                    {t.project.price24h}: {t.common.noData}
                  </Text>
                )}
              </View>
            </View>
          </View>

          <TourTarget className="gap-2 rounded-2xl bg-tarjeta p-4" id="project-health">
            <View className="flex-row items-center gap-2">
              <Heart color={verdictColor} size={22} weight="fill" />
              <Text className="flex-1 font-texto-semi text-sm text-tinta">{t.project.healthTitle}</Text>
              <Text
                accessibilityLabel={
                  conteo.total
                    ? t.project.checksOk.replace('{ok}', String(conteo.ok)).replace('{total}', String(conteo.total))
                    : t.common.noData
                }
                className="font-titulo text-[26px] leading-none text-tinta tabular-nums"
                maxFontSizeMultiplier={1.4}
              >
                {conteo.total ? conteo.ok : '--'}
                <Text className="font-texto text-[13px] text-tinta-suave">
                  {conteo.total ? t.project.checksSuffix.replace('{total}', String(conteo.total)) : ''}
                </Text>
              </Text>
            </View>
            <HealthBar
              accessibilityLabel={t.project.healthTitle}
              color={globalColor}
              size="lg"
              value={rellenoConteo(conteo) ?? salud}
            />
            {conteo.total ? (
              <Text className="font-texto text-xs text-tinta-media" maxFontSizeMultiplier={1.4}>
                {t.project.checksOk.replace('{ok}', String(conteo.ok)).replace('{total}', String(conteo.total))}
                {conteo.ojo + conteo.salir + conteo.gris > 0
                  ? ` · ${t.project.checksBreakdown
                      .replace('{ojo}', String(conteo.ojo))
                      .replace('{salir}', String(conteo.salir))
                      .replace('{gris}', String(conteo.gris))}`
                  : ''}
              </Text>
            ) : null}
            {motivoTexto ? (
              <Text className="font-texto-semi text-xs text-tinta" maxFontSizeMultiplier={1.4}>
                {motivoTexto}
              </Text>
            ) : null}
            <View className="flex-row flex-wrap items-center gap-2">
              <LearnTerm iconSize={11} id="gecko_chameleon">
                <VerdictBadge color={globalColor} size="sm" />
              </LearnTerm>
              {data?.nativo ? (
                <LearnTerm className="rounded-full bg-tarjeta-alta px-2 py-0.5" iconSize={11} id="solana">
                  <Text className="font-texto-semi text-[10px] text-tinta-media">{t.project.nativeChip}</Text>
                </LearnTerm>
              ) : null}
              {memecoin?.es === true ? (
                <LearnTerm className="rounded-full bg-tarjeta-alta px-2 py-0.5" iconSize={11} id="memecoin">
                  <Text className="font-texto-semi text-[10px] text-tinta-media">{t.project.memecoinChip}</Text>
                </LearnTerm>
              ) : null}
              {segundaOpinion ? (
                <LearnTerm className="max-w-full rounded-full bg-tarjeta-alta px-2 py-0.5" iconSize={11} id="gt_score">
                  {/* One text: two side by side split the chip over two lines (owner photo 2026-12-14). */}
                  <Text className="shrink font-texto-semi text-[10px] text-tinta-media">
                    {segundaOpinion.chip}
                    {segundaOpinion.banda ? (
                      <Text className="font-texto text-tinta-suave"> · {t.project.gtBands[segundaOpinion.banda]}</Text>
                    ) : null}
                  </Text>
                </LearnTerm>
              ) : null}
            </View>
            <DataButton icon="search-outline" label={t.research.button} onPress={openResearch} />
            <LearnHow className="-mt-1" id="feature_research" />
            <TourTarget id="project-profile">
              <ProfileSwitcher />
            </TourTarget>
            {isRejudging ? (
              <Text className="font-texto text-[11px] text-tinta-media">{t.sync.recalculating}</Text>
            ) : profileDelta ? (
              <View className="flex-row flex-wrap items-center gap-1.5 rounded-xl bg-tarjeta-alta px-2.5 py-1.5">
                <Text className="font-texto text-[11px] text-tinta-media">
                  {t.profiles[profileDelta.fromProfile as keyof typeof t.profiles] ?? profileDelta.fromProfile}
                </Text>
                <VerdictBadge color={profileDelta.fromColor} size="sm" />
                <Text className="font-texto text-[11px] text-tinta-suave">→</Text>
                <Text className="font-texto-semi text-[11px] text-tinta">{profileLabel}</Text>
                <VerdictBadge color={globalColor} size="sm" />
              </View>
            ) : null}
            {segundaOpinion?.bajoTuMinimo ? (
              <Text className="font-texto text-[11px] text-veredicto-ojo">{t.project.belowYourMinimum}</Text>
            ) : null}
          </TourTarget>

          <View className="gap-1 rounded-2xl bg-tarjeta px-3 py-2">
            {(data.informe?.areas ?? []).map((area, idx, all) => {
              const firstMeasureIdx = all.findIndex((a) => prepararQueMide(a.queMide) !== null)
              const areaColor = normalizeTrafficColor(area.color)
              const reasons = Array.isArray(area.razones) ? area.razones : []
              const firstLine = reasons[0] ?? t.project.noReasons
              const hasPointsField = area.puntos !== undefined
              const points = typeof area.puntos === 'number' ? area.puntos : null
              const isExpanded = Boolean(expandedAreas[area.id || String(idx)])
              const detail = area.detalle && area.detalle.trim().length > 0 ? area.detalle : firstLine
              const queMideArea = prepararQueMide(area.queMide)
              const porQueFalta = prepararPorQueFalta(area.porQueFalta)

              return (
                <Pressable
                  accessibilityRole="button"
                  className="min-h-11 gap-1.5 py-2.5 pl-11"
                  key={area.id || String(idx)}
                  onPress={() => toggleArea(area.id || String(idx))}
                >
                  <View className="absolute top-2 left-0">
                    <AreaIcon areaId={area.id} tone={verdictTone(area.color)} />
                  </View>
                  {/* Wraps: with a big font the badge drops under the title instead of squeezing it to «The / developer». */}
                  <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
                    {LECCION_DE_AREA[area.id] ? (
                      <LearnTerm className="max-w-full" id={LECCION_DE_AREA[area.id]}>
                        <Text className="font-titulo-semi text-base text-tinta">{area.titulo}</Text>
                      </LearnTerm>
                    ) : (
                      <Text className="max-w-full font-titulo-semi text-base text-tinta">{area.titulo}</Text>
                    )}
                    <View className="ml-auto">
                      <VerdictBadge color={areaColor} points={points} size="sm" />
                    </View>
                  </View>
                  {hasPointsField ? (
                    <HealthBar
                      accessibilityLabel={`${area.titulo}: ${points ?? t.common.noData}`}
                      color={area.color}
                      delay={staggerDelay(idx + 1)}
                      value={points}
                    />
                  ) : null}
                  {porQueFalta ? (
                    <View className="gap-0.5">
                      <Text className="font-texto text-xs leading-5 text-tinta-media">
                        {t.project.porQueFalta}: {porQueFalta.texto}
                      </Text>
                      {porQueFalta.significa ? (
                        <Text className="font-texto text-xs leading-5 text-tinta-media">
                          {t.project.queSignifica}: {porQueFalta.significa}
                        </Text>
                      ) : null}
                    </View>
                  ) : null}
                  <Text
                    className="font-texto text-[13px] leading-[18px] text-tinta-media"
                    numberOfLines={isExpanded ? undefined : 3}
                  >
                    {detail}
                  </Text>
                  <SourceLine areaId={area.id} />
                  {queMideArea ? (
                    // A clear learning pill (was faint underlined text); the first one is the tour's «measure» step.
                    <TourTarget
                      className="self-start"
                      id={idx === firstMeasureIdx ? 'project-measure' : `project-measure-${idx}`}
                    >
                      <Pressable
                        accessibilityRole="button"
                        className="min-h-9 flex-row items-center gap-1.5 rounded-full border border-dato-borde bg-dato-suave px-3"
                        onPress={() => setQueMide(queMideArea)}
                      >
                        <Info color={tintColor} size={14} weight="bold" />
                        <Text className="font-texto-semi text-xs text-dato">{t.project.whatDoesItMeasure}</Text>
                      </Pressable>
                    </TourTarget>
                  ) : null}
                  {isExpanded ? (
                    <View className="gap-1">
                      {(reasons.length > 0 ? reasons : [t.project.noReasons]).map((reason, rIdx) => (
                        <Text className="font-texto text-xs leading-5 text-tinta-media" key={rIdx}>
                          • {reason}
                        </Text>
                      ))}
                    </View>
                  ) : null}
                </Pressable>
              )
            })}
          </View>

          {memecoin?.es === true ? (
            <View className="gap-2 rounded-2xl bg-tarjeta p-4">
              <LearnTerm id="memecoin">
                <Text className="shrink font-titulo-semi text-base text-tinta">{t.project.memecoinTitle}</Text>
              </LearnTerm>
              {memecoin.texto ? (
                <Text className="font-texto text-sm leading-5 text-tinta-media">{memecoin.texto}</Text>
              ) : null}
              {memecoin.peligros.map((peligro, idx) => (
                <View className="flex-row items-start gap-2" key={`${peligro.id}-${idx}`}>
                  <View className={`mt-1.5 h-2.5 w-2.5 rounded-full ${DANGER_DOT[verdictTone(peligro.color)]}`} />
                  <Text className="flex-1 font-texto text-xs leading-5 text-tinta-media">{peligro.texto}</Text>
                </View>
              ))}
              {memecoin.noVe ? (
                <View className="gap-1 rounded-xl bg-tarjeta-alta p-2.5">
                  <Text className="font-texto-semi text-[11px] uppercase tracking-wider text-tinta-suave">
                    {t.project.queMideNoVe}
                  </Text>
                  <Text className="font-texto text-xs leading-4 text-tinta-media">{memecoin.noVe}</Text>
                </View>
              ) : null}
            </View>
          ) : null}

          <TokenHistoryCard
            alerta={data.alertaRug}
            detalle={data.historiaDetalle}
            redes={data.redes}
            storyLine={storyLine}
          />

          <PoolsCard pools={data.pools} />

          {data.actualizado ? (
            <Text className="font-texto text-[11px] text-tinta-suave">{formatUpdatedAgo(data.actualizado, lang)}</Text>
          ) : null}

          {/* The creator lives only here (it was shown twice); adding any wallet is the input inside this block. */}
          <SemaforoProjectWallets
            carteras={data.carteras}
            creatorLabel={`${t.project.creatorWalletName} ${data.simbolo || data.nombre}`}
            mint={mint.trim()}
            nativo={data.nativo === true}
            simbolo={data.simbolo || data.nombre}
          />

          <TourTarget className="gap-3" id="project-follow">
            <DataButton
              icon={isWatched ? 'eye' : 'eye-outline'}
              label={isWatched ? t.project.watchingBtn : t.project.watchBtn}
              onPress={handleToggleWatchProject}
            />
            <LearnHow className="-mt-2" id="feature_watch" />
          </TourTarget>
          {/* Outside the «follow» spotlight: Sell is its own tour step (emulator 2026-12-14, tour step 5 lit both). */}
          {fromAlert ? null : sellAction}

          {watchFeedback ? <Text className="font-texto text-xs text-veredicto-ojo">{watchFeedback}</Text> : null}

          <SemaforoFooter
            atribucion={data.atribucion}
            atribucionOnchain={data.atribucionOnchain}
            aviso={data.informe?.aviso}
          />
        </>
      ) : null}
      <QueMideSheet data={queMide} onClose={() => setQueMide(null)} />
    </ShellUiPage>
  )
}
