import { useQuery } from '@tanstack/react-query'
import * as Clipboard from 'expo-clipboard'
import * as Linking from 'expo-linking'
import { useRouter, type Href } from 'expo-router'
import { Copy, Info, Wallet as WalletIcon } from 'phosphor-react-native'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { semaforoApi } from '@/features/semaforo/data-access/api'
import { useSemaforoWatch } from '@/features/semaforo/data-access/semaforo-store'
import { AppIcon } from '@/features/semaforo/ui/app-icon'
import { DataButton } from '@/features/semaforo/ui/app-buttons'
import { ProviderErrorState } from '@/features/semaforo/ui/error-state'
import { SemaforoFooter } from '@/features/semaforo/ui/semaforo-footer'
import { Skeleton } from '@/features/semaforo/ui/skeleton'
import { TokenAvatar } from '@/features/semaforo/ui/token-avatar'
import { WalletWatchState } from '@/features/semaforo/ui/wallet-watch-state'
import { formatUpdatedAgo, formatUsd, shortAddress } from '@/features/semaforo/util/formatters'
import { prepararQueEsCartera } from '@/features/semaforo/util/semaforo-v6'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useAuroraVariante } from '@/features/shell/data-access/use-aurora-variante'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { GeckoTip } from '@/features/tour/gecko-tip'
import { useI18n } from '@/i18n'

export function SemaforoWalletScreen({ dir }: { dir: string }) {
  useAuroraVariante(4)
  const { lang, t } = useI18n()
  const { mutedColor } = useTheme()
  const { cluster } = useAppCluster()
  const router = useRouter()
  const { addWatchedWallet, watch } = useSemaforoWatch()
  const [feedback, setFeedback] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const watchedEntry = watch.wallets.find((w) => w.dir === dir.trim())
  const isFollowed = Boolean(watchedEntry)

  const walletQuery = useQuery({
    enabled: dir.trim().length > 0,
    queryFn: () => semaforoApi.cartera(dir.trim(), lang),
    queryKey: ['semaforo-cartera', dir.trim(), lang],
    retry: false,
  })

  const total = walletQuery.data?.totalUsd ?? null
  const queEsCartera = prepararQueEsCartera(walletQuery.data?.queEs)
  const solscanUrl = `https://solscan.io/account/${encodeURIComponent(dir.trim())}${
    cluster.id === 'solana:devnet' ? '?cluster=devnet' : ''
  }`

  function follow() {
    setFeedback(null)
    const res = addWatchedWallet({ dir: dir.trim(), nombre: watchedEntry?.nombre ?? shortAddress(dir, 4) })
    if (!res.ok) {
      setFeedback(res.reason === 'limit_max_wallets' ? t.watch.limitMaxWallets : t.watch.invalidAddress)
    }
  }

  return (
    <ShellUiPage>
      <View className="flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-2xl border border-linea bg-tarjeta-alta">
          <WalletIcon color={mutedColor} size={24} />
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="font-texto text-[13px] text-tinta-media">
            {watchedEntry ? `${watchedEntry.nombre} · ${t.walletScreen.following}` : t.walletScreen.notFollowed}
          </Text>
          <Text className="font-titulo text-2xl text-tinta tabular-nums">{formatUsd(total)}</Text>
          <Text className="font-texto text-xs text-tinta-suave">
            {walletQuery.data
              ? `${walletQuery.data.filas.length} · ${t.walletScreen.holdingsTitle}`
              : t.walletScreen.totalValue}
          </Text>
        </View>
      </View>

      <GeckoTip text={t.gecko.wallet} title={t.gecko.walletTitle} />

      {walletQuery.isLoading ? (
        <View className="gap-3">
          <Skeleton className="h-24 rounded-2xl" />
          {[0, 1, 2, 3].map((row) => (
            <View className="flex-row items-center gap-3" key={row}>
              <Skeleton className="h-7 w-7 rounded-full" />
              <Skeleton className="h-3 flex-1" />
              <Skeleton className="h-3 w-14" />
            </View>
          ))}
        </View>
      ) : null}

      {walletQuery.isError ? <ProviderErrorState onRetry={() => void walletQuery.refetch()} /> : null}

      {walletQuery.data ? (
        <>
          <View className="gap-2">
            <Text className="font-texto-semi text-xs text-tinta-suave">
              {t.walletScreen.holdingsTitle} · {t.walletScreen.pctOfPortfolio}
            </Text>
            <View className="gap-1 rounded-2xl border border-linea bg-tarjeta px-3 py-1.5">
              {walletQuery.data.filas.length === 0 ? (
                <Text className="py-2 font-texto text-sm text-tinta-suave">{t.walletScreen.emptyHoldings}</Text>
              ) : (
                walletQuery.data.filas.map((fila) => {
                  const pct =
                    total && total > 0 && typeof fila.usd === 'number'
                      ? Math.max(0, Math.min(100, (fila.usd / total) * 100))
                      : null
                  return (
                    <Pressable
                      accessibilityRole="button"
                      className="min-h-12 flex-row items-center gap-2 border-b border-linea py-2 last:border-b-0"
                      key={`${fila.mint}-${fila.simbolo}`}
                      onPress={() => router.push(`/proyecto/${encodeURIComponent(fila.mint)}` as Href)}
                    >
                      <TokenAvatar size={28} symbol={fila.simbolo} />
                      <Text className="w-16 font-texto-semi text-[13px] text-tinta" numberOfLines={1}>
                        {fila.simbolo}
                      </Text>
                      <View className="h-2 flex-1 overflow-hidden rounded-full bg-tarjeta-alta">
                        <View className="h-full rounded-full bg-linea-fuerte" style={{ width: `${pct ?? 0}%` }} />
                      </View>
                      <Text className="w-14 text-right font-texto-semi text-xs text-tinta tabular-nums">
                        {pct !== null ? `${pct.toFixed(1)} %` : '--'}
                      </Text>
                      <Text className="w-[68px] text-right font-texto text-[11.5px] text-tinta-media tabular-nums">
                        {formatUsd(fila.usd)}
                      </Text>
                    </Pressable>
                  )
                })
              )}
            </View>
          </View>

          {queEsCartera ? (
            <View className="flex-row gap-2 rounded-xl border border-dashed border-linea-fuerte p-2.5">
              <Info color={mutedColor} size={16} />
              <Text className="flex-1 font-texto text-[11px] leading-4 text-tinta-media">{queEsCartera.texto}</Text>
            </View>
          ) : null}

          <View className="gap-2">
            <Text className="font-texto-semi text-xs text-tinta-suave">
              {t.walletScreen.tradesTitle} ({walletQuery.data.ultimas.length})
            </Text>
            <View className="gap-1 rounded-2xl border border-linea bg-tarjeta px-3 py-1.5">
              {walletQuery.data.ultimas.length === 0 ? (
                <Text className="py-2 font-texto text-sm text-tinta-suave">{t.walletScreen.emptyTrades}</Text>
              ) : (
                walletQuery.data.ultimas.map((op, idx) => {
                  const isSell = op.tipo === 'venta'
                  return (
                    <View
                      className="flex-row items-center gap-2 border-b border-linea py-2.5 last:border-b-0"
                      key={`${op.cuando}-${idx}`}
                    >
                      <View
                        className={`rounded-full border px-2 py-0.5 ${
                          isSell
                            ? 'border-veredicto-salir bg-veredicto-salir-suave'
                            : 'border-linea-fuerte bg-tarjeta-alta'
                        }`}
                      >
                        <Text
                          className={`font-texto-semi text-[10px] ${
                            isSell ? 'text-veredicto-salir' : 'text-tinta-media'
                          }`}
                        >
                          {isSell ? t.walletScreen.sellBadge : t.walletScreen.buyBadge}
                        </Text>
                      </View>
                      <Text className="flex-1 font-texto-semi text-sm text-tinta">{op.simbolo}</Text>
                      <Text className="font-texto-semi text-xs text-tinta-media tabular-nums">{formatUsd(op.usd)}</Text>
                      <Text className="w-12 text-right font-texto text-[11px] text-tinta-suave">
                        {formatUpdatedAgo(op.cuando, lang)}
                      </Text>
                    </View>
                  )
                })
              )}
            </View>
          </View>

          <View className="gap-2 rounded-xl border border-linea bg-tarjeta p-2.5">
            <View className="flex-row items-center gap-2">
              <Text className="flex-1 font-mono text-[10.5px] leading-4 text-tinta-media">{dir}</Text>
              <Pressable
                accessibilityLabel={t.walletScreen.copyAddr}
                accessibilityRole="button"
                className="h-11 w-11 items-center justify-center"
                onPress={() => {
                  void Clipboard.setStringAsync(dir).then(() => setCopied(true))
                }}
              >
                <Copy color={mutedColor} size={18} />
              </Pressable>
            </View>
            {copied ? <Text className="font-texto text-[11px] text-dato">{t.common.copied}</Text> : null}
          </View>

          <View className="flex-row gap-2.5">
            <Pressable
              accessibilityRole="link"
              className="min-h-12 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-linea px-2"
              onPress={() => {
                void Linking.openURL(solscanUrl).catch(() => {})
              }}
            >
              <Text className="font-texto-semi text-sm text-tinta-media">{t.walletScreen.viewSolscan}</Text>
              <AppIcon color={mutedColor} name="open-outline" size={16} />
            </Pressable>
            {isFollowed ? (
              <View className="min-h-12 flex-1 flex-row items-center justify-center rounded-xl border border-linea bg-tarjeta px-2">
                <WalletWatchState entrada={watch.ultimos[`cartera:${watchedEntry?.dir}`]} />
              </View>
            ) : (
              <DataButton
                className="flex-1"
                icon="notifications-outline"
                label={t.walletScreen.alertMe}
                onPress={follow}
              />
            )}
          </View>
          {feedback ? <Text className="font-texto text-xs text-veredicto-ojo">{feedback}</Text> : null}

          <SemaforoFooter atribucion={walletQuery.data.atribucion} />
        </>
      ) : null}
    </ShellUiPage>
  )
}
