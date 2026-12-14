import { useQuery } from '@tanstack/react-query'
import { useRouter, type Href } from 'expo-router'
import { CaretRight, ChartBar, Clock, Drop, MagnifyingGlass, QrCode, TrendDown, TrendUp } from 'phosphor-react-native'
import { useEffect, useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'

import { semaforoApi, type BuscarItem } from '@/features/semaforo/data-access/api'
import { getWatchedItemColor, useSemaforoWatch } from '@/features/semaforo/data-access/semaforo-store'
import { SemaforoTendencias } from '@/features/semaforo/semaforo-tendencias'
import { AppIcon } from '@/features/semaforo/ui/app-icon'
import { BrandHeader } from '@/features/semaforo/ui/brand-header'
import { ProviderErrorState } from '@/features/semaforo/ui/error-state'
import { HealthBar } from '@/features/semaforo/ui/health-bar'
import { staggerDelay } from '@/features/semaforo/ui/motion'
import { QrScannerModal } from '@/features/semaforo/ui/qr-scanner-modal'
import { SemaforoFooter } from '@/features/semaforo/ui/semaforo-footer'
import { Skeleton } from '@/features/semaforo/ui/skeleton'
import { TokenAvatar } from '@/features/semaforo/ui/token-avatar'
import { VerdictBadge } from '@/features/semaforo/ui/verdict-badge'
import { WatchedWalletRow } from '@/features/semaforo/ui/watched-wallet-row'
import { useWatchedWalletsHydration } from '@/features/semaforo/data-access/watch-sync'
import { TourTarget } from '@/features/tour/tour-target'
import { shouldAutoStartTour, startTour } from '@/features/tour/tour-store'
import {
  formatPct,
  formatUpdatedAgo,
  formatUsd,
  isValidSolanaAddress,
  shortAddress,
} from '@/features/semaforo/util/formatters'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useAuroraVariante } from '@/features/shell/data-access/use-aurora-variante'
import { LearningPathCard } from '@/features/glossary/learning-path-card'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { parteCompras, usdCompacto } from '@/features/semaforo/util/presentacion'
import { useI18n } from '@/i18n'

export function SemaforoSearchScreen() {
  useAuroraVariante(1)
  const { lang, t } = useI18n()
  const { mutedColor, tintColor } = useTheme()
  const router = useRouter()
  const { watch } = useSemaforoWatch()
  useWatchedWalletsHydration(lang)

  // First open: the gecko tour starts by itself once the home has painted (only once; Settings replays it).
  useEffect(() => {
    if (!shouldAutoStartTour()) return
    const timer = setTimeout(startTour, 1200)
    return () => clearTimeout(timer)
  }, [])

  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [qrOpen, setQrOpen] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim())
    }, 320)
    return () => clearTimeout(timer)
  }, [query])

  const trimmed = query.trim()
  const isDirectAddress = isValidSolanaAddress(trimmed)

  const searchQuery = useQuery({
    enabled: debouncedQuery.length >= 2,
    queryFn: () => semaforoApi.buscar(debouncedQuery, lang),
    queryKey: ['semaforo-buscar', debouncedQuery, lang],
    staleTime: 60_000,
  })

  return (
    // A new query starts at the top, so result #1 (e.g. «ansem» -> The Black Bull) is visible above the keyboard.
    <ShellUiPage scrollTopKey={debouncedQuery}>
      <BrandHeader />

      <View className="gap-1.5">
        <TourTarget id="search">
          <View className="h-[50px] flex-row items-center gap-2 rounded-xl border-[1.5px] border-dato bg-tarjeta pr-1 pl-3">
            <MagnifyingGlass color={tintColor} size={20} />
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              className="h-full min-w-0 flex-1 py-0 font-texto text-base text-tinta"
              numberOfLines={1}
              onChangeText={setQuery}
              placeholder={t.search.placeholder}
              placeholderTextColor={mutedColor}
              value={query}
            />
            <Pressable
              accessibilityLabel={t.search.scanQr}
              accessibilityRole="button"
              className="h-11 w-11 items-center justify-center border-l border-linea"
              onPress={() => setQrOpen(true)}
            >
              <QrCode color={mutedColor} size={22} />
            </Pressable>
          </View>
        </TourTarget>
        <Text className="font-texto text-[11.5px] text-tinta-media">{t.search.hint}</Text>

        {isDirectAddress ? (
          <View className="gap-2 rounded-2xl border border-dato-borde bg-dato-suave p-3">
            <Text className="font-texto-semi text-xs text-dato">
              {t.search.pastedAddressTitle} · {shortAddress(trimmed, 6)}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              <Pressable
                accessibilityRole="button"
                className="min-h-11 justify-center rounded-xl bg-dato-fuerte px-3"
                onPress={() => router.push(`/proyecto/${encodeURIComponent(trimmed)}` as Href)}
              >
                <Text className="font-texto-semi text-sm text-dato-tinta">{t.search.openAsProject}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                className="min-h-11 justify-center rounded-xl border border-dato-borde px-3"
                onPress={() => router.push(`/cartera/${encodeURIComponent(trimmed)}` as Href)}
              >
                <Text className="font-texto-semi text-sm text-dato">{t.search.openWallet}</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>

      {debouncedQuery.length < 2 ? <LearningPathCard /> : null}

      {debouncedQuery.length < 2 ? (
        <TourTarget id="trending">
          <SemaforoTendencias />
        </TourTarget>
      ) : null}

      {debouncedQuery.length >= 2 ? (
        <View>
          {searchQuery.isLoading ? (
            <View className="gap-3 py-2">
              {[0, 1, 2].map((row) => (
                <View className="flex-row items-center gap-3" key={row}>
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <View className="flex-1 gap-2">
                    <Skeleton className="h-3.5 w-1/2" />
                    <Skeleton className="h-2.5 w-1/3" />
                  </View>
                  <Skeleton className="h-3 w-16" />
                </View>
              ))}
            </View>
          ) : null}

          {searchQuery.isError ? <ProviderErrorState onRetry={() => void searchQuery.refetch()} /> : null}

          {searchQuery.data ? (
            <View>
              <View className="flex-row items-center justify-between gap-2 pb-1">
                <Text className="font-titulo text-xl text-tinta">
                  {t.search.resultsCount} ({searchQuery.data.resultados.length})
                </Text>
              </View>
              {searchQuery.data.resultados.length === 0 ? (
                <Text className="py-3 font-texto text-sm text-tinta-suave">{t.search.noResults}</Text>
              ) : (
                searchQuery.data.resultados.map((item, index) => (
                  <ResultadoFila
                    isLast={index === searchQuery.data.resultados.length - 1}
                    item={item}
                    key={`${item.id}-${item.mint}`}
                    onPress={() => router.push(`/proyecto/${encodeURIComponent(item.mint)}` as Href)}
                    watchedColor={(() => {
                      const w = watch.projects.find((p) => p.mint === item.mint)
                      return w ? getWatchedItemColor(w.lastColor) : null
                    })()}
                  />
                ))
              )}
            </View>
          ) : null}
        </View>
      ) : null}

      <View className="gap-2">
        <View className="flex-row items-center justify-between gap-2">
          <Text className="font-titulo text-xl text-tinta">
            {t.search.myWatchlist} · {watch.projects.length + watch.wallets.length}
          </Text>
          <Pressable
            accessibilityRole="button"
            className="min-h-11 justify-center"
            onPress={() => router.push('/watch' as Href)}
          >
            <Text className="font-texto-semi text-xs text-dato underline">{t.search.seeAll}</Text>
          </Pressable>
        </View>

        {watch.projects.length === 0 && watch.wallets.length === 0 ? (
          <View className="items-center gap-2 rounded-2xl border border-linea bg-tarjeta px-4 py-6">
            <View className="h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-linea-fuerte">
              <EyeIcon />
            </View>
            <Text className="font-titulo text-[17px] text-tinta">{t.watch.emptyTitle}</Text>
            <Text className="text-center font-texto text-[13px] leading-5 text-tinta-suave">{t.watch.emptyBody}</Text>
          </View>
        ) : (
          <View className="gap-2">
            {watch.projects.map((proj, index) => (
              <Pressable
                accessibilityRole="button"
                className="flex-row items-start gap-3 rounded-xl border border-linea bg-tarjeta p-2.5 pr-3"
                key={`proj-${proj.mint}`}
                onPress={() => router.push(`/proyecto/${encodeURIComponent(proj.mint)}` as Href)}
              >
                <TokenAvatar image={proj.imagen} size={40} symbol={proj.simbolo} />
                <View className="flex-1 gap-1">
                  <View className="flex-row items-center gap-1.5">
                    <Text className="flex-1 font-texto-semi text-sm text-tinta" numberOfLines={1}>
                      {proj.nombre}
                    </Text>
                    <VerdictBadge color={getWatchedItemColor(proj.lastColor)} size="sm" />
                  </View>
                  <View className="flex-row items-center gap-2">
                    <HealthBar
                      accessibilityLabel={`${proj.nombre}: ${typeof proj.salud === 'number' ? proj.salud : t.watch.healthNoData}`}
                      className="flex-1"
                      color={proj.lastColor}
                      delay={staggerDelay(index)}
                      size="mini"
                      value={proj.salud}
                    />
                  </View>
                  <Text className="font-texto text-[11.5px] text-tinta-media" numberOfLines={1}>
                    {proj.resumen ?? formatUpdatedAgo(proj.updatedAt, lang)}
                  </Text>
                </View>
              </Pressable>
            ))}

            {watch.wallets.map((wal) => (
              <WatchedWalletRow entrada={watch.ultimos[`cartera:${wal.dir}`]} key={`wal-${wal.dir}`} wallet={wal} />
            ))}
          </View>
        )}
      </View>

      <View className="flex-row gap-2.5">
        <Pressable
          accessibilityRole="button"
          className="min-h-[52px] flex-1 flex-row items-center gap-2 rounded-xl border border-linea bg-tarjeta px-3"
          onPress={() => router.push('/rules' as Href)}
        >
          <AppIcon color={mutedColor} name="options-outline" size={22} />
          <View className="flex-1">
            <Text className="font-texto-semi text-sm text-tinta">{t.search.goToRules}</Text>
            <Text className="font-texto text-[11px] text-tinta-suave">{t.search.rulesShortcutHint}</Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          className="min-h-[52px] flex-1 flex-row items-center gap-2 rounded-xl border border-linea bg-tarjeta px-3"
          onPress={() => router.push('/carteras' as Href)}
        >
          <AppIcon color={mutedColor} name="wallet-outline" size={22} />
          <View className="flex-1">
            <Text className="font-texto-semi text-sm text-tinta">{t.search.goToWallets}</Text>
            <Text className="font-texto text-[11px] text-tinta-suave">{t.search.walletsShortcutHint}</Text>
          </View>
        </Pressable>
      </View>

      <SemaforoFooter atribucion={searchQuery.data?.atribucion} />

      <QrScannerModal
        onClose={() => setQrOpen(false)}
        onScanned={(parsed) => {
          setQuery(parsed.query)
          setDebouncedQuery(parsed.query)
        }}
        visible={qrOpen}
      />
    </ShellUiPage>
  )
}

function EyeIcon() {
  const { mutedColor } = useTheme()
  return <AppIcon color={mutedColor} name="eye-outline" size={30} />
}

const contarCompacto = (n: number) =>
  n >= 10_000 ? `${Math.round(n / 1000)}K` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n)

/**
 * One search result, dense like a market list (Gemini «Solflare density», 2026-12-14): name and ticker; pool age and
 * short mint; credible liquidity, 24 h volume and trades; price with its 24 h change and a buy-vs-sell bar. Every
 * metric hides when the server sends no number (never «$0»). Wraps under big system fonts.
 */
function ResultadoFila({
  isLast,
  item,
  onPress,
  watchedColor,
}: {
  isLast: boolean
  item: BuscarItem
  onPress: () => void
  watchedColor: ReturnType<typeof getWatchedItemColor> | null
}) {
  const { t } = useI18n()
  const { mutedColor } = useTheme()
  const liq = usdCompacto(item.liquidezUsd)
  const vol = usdCompacto(item.volumen24hUsd)
  const compras = typeof item.compras24h === 'number' ? item.compras24h : null
  const ventas = typeof item.ventas24h === 'number' ? item.ventas24h : null
  const trades = compras != null && ventas != null ? compras + ventas : null
  const parte = parteCompras(compras, ventas)
  const hasPrice = typeof item.precioUsd === 'number'
  const cambio = typeof item.cambio24h === 'number' ? item.cambio24h : null
  const sube = cambio != null && cambio >= 0
  const edad = typeof item.edadDias === 'number' ? t.search.ageDays.replace('{n}', String(item.edadDias)) : null

  return (
    <Pressable
      accessibilityRole="button"
      className={`min-h-[64px] flex-row items-center gap-3 py-2 ${isLast ? '' : 'border-b border-linea'}`}
      onPress={onPress}
    >
      <TokenAvatar image={item.imagen} size={44} symbol={item.simbolo} />
      <View className="min-w-0 flex-1 gap-0.5">
        <View className="min-w-0 flex-row items-center gap-1.5">
          <Text className="shrink font-texto-semi text-[15px] text-tinta" maxFontSizeMultiplier={1.3} numberOfLines={1}>
            {item.nombre}
          </Text>
          <Text
            className="shrink-0 font-texto text-[12px] text-tinta-suave uppercase"
            maxFontSizeMultiplier={1.3}
            numberOfLines={1}
          >
            {item.simbolo}
          </Text>
        </View>
        <View className="flex-row flex-wrap items-center gap-x-2">
          {edad ? (
            <View className="flex-row items-center gap-0.5">
              <Clock color={mutedColor} size={11} />
              <Text className="font-texto text-[11px] text-tinta-suave tabular-nums" maxFontSizeMultiplier={1.3}>
                {edad}
              </Text>
            </View>
          ) : null}
          <Text className="font-mono text-[10.5px] text-tinta-suave" maxFontSizeMultiplier={1.3} numberOfLines={1}>
            {shortAddress(item.mint, 4)}
          </Text>
          {item.dex ? (
            <Text className="font-texto text-[11px] text-tinta-suave" maxFontSizeMultiplier={1.3} numberOfLines={1}>
              {item.dex}
            </Text>
          ) : null}
        </View>
        {liq || vol || trades != null ? (
          <View className="flex-row flex-wrap items-center gap-x-2.5">
            {liq ? (
              <View className="flex-row items-center gap-0.5">
                <Drop color={mutedColor} size={11} />
                <Text
                  className="font-texto-semi text-[11.5px] text-tinta-media tabular-nums"
                  maxFontSizeMultiplier={1.3}
                >
                  {t.search.liquidityShort} {liq}
                </Text>
              </View>
            ) : null}
            {vol ? (
              <View className="flex-row items-center gap-0.5">
                <ChartBar color={mutedColor} size={11} />
                <Text
                  className="font-texto-semi text-[11.5px] text-tinta-media tabular-nums"
                  maxFontSizeMultiplier={1.3}
                >
                  {t.search.volumeShort} {vol}
                </Text>
              </View>
            ) : null}
            {trades != null ? (
              <Text className="font-texto text-[11px] text-tinta-suave tabular-nums" maxFontSizeMultiplier={1.3}>
                {t.search.trades24h.replace('{n}', contarCompacto(trades))}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
      <View className="shrink-0 items-end gap-1">
        {hasPrice ? (
          <Text
            className="font-texto-semi text-[13px] text-tinta tabular-nums"
            maxFontSizeMultiplier={1.2}
            numberOfLines={1}
          >
            {formatUsd(item.precioUsd)}
          </Text>
        ) : null}
        {cambio != null ? (
          <View className="flex-row items-center gap-0.5">
            {sube ? (
              <TrendUp color={mutedColor} size={11} weight="bold" />
            ) : (
              <TrendDown color={mutedColor} size={11} weight="bold" />
            )}
            <Text
              className={`font-texto text-[11px] tabular-nums ${sube ? 'text-veredicto-ok' : 'text-veredicto-salir'}`}
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
            >
              {formatPct(cambio, { signed: true })}
            </Text>
          </View>
        ) : null}
        {parte != null ? (
          <View
            accessibilityLabel={t.search.trades24h.replace('{n}', String(trades ?? 0))}
            className="h-1.5 w-14 flex-row overflow-hidden rounded-full bg-veredicto-salir"
          >
            <View className="h-full bg-veredicto-ok" style={{ width: `${Math.round(parte * 100)}%` }} />
          </View>
        ) : null}
      </View>
      {watchedColor ? <VerdictBadge color={watchedColor} size="sm" /> : null}
      <CaretRight color={mutedColor} size={16} />
    </Pressable>
  )
}
