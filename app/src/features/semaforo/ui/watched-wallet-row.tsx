import { useRouter, type Href } from 'expo-router'
import { Eye, Trash, Wallet } from 'phosphor-react-native'
import { Pressable, Text, View } from 'react-native'

import type { WatchedWalletItem } from '@/features/semaforo/data-access/semaforo-store'
import { useWalletLoading } from '@/features/semaforo/data-access/watch-sync'
import { estadoCarteraVigilada } from '@/features/semaforo/util/presentacion'
import { formatUsd, shortAddress } from '@/features/semaforo/util/formatters'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

/**
 * One compact row for a watched wallet, the same on every screen (owner 2026-12-12: the wallet cards were too
 * big). Line 1: name. Line 2: value and top coins from the snapshot, «Loading…» while it is fetched, or the
 * short address. The short neutral state chip sits beside the name (wallets never get a traffic-light colour).
 */
export function WatchedWalletRow({
  entrada,
  onRemove,
  removeLabel,
  wallet,
}: {
  entrada: unknown
  onRemove?: () => void
  removeLabel?: string
  wallet: WatchedWalletItem
}) {
  const { t } = useI18n()
  const { mutedColor } = useTheme()
  const router = useRouter()
  const loading = useWalletLoading(wallet.dir)
  const sawTrade = estadoCarteraVigilada(entrada) === 'vio_operacion'
  // Recency from the wallet's own snapshot (relative to when it was read, no clock in render); else the alert state.
  let tradeChip = sawTrade ? t.sync.walletShortNew : t.sync.walletShortQuiet
  if (wallet.snapshotAt && typeof wallet.ultimaOperacionAt === 'number') {
    const days = Math.max(0, Math.floor((wallet.snapshotAt - wallet.ultimaOperacionAt) / 86_400_000))
    tradeChip = days === 0 ? t.sync.walletTradedToday : t.sync.walletTradedDaysAgo.replace('{n}', String(days))
  } else if (wallet.snapshotAt && wallet.ultimaOperacionAt === null) {
    tradeChip = t.sync.walletShortQuiet
  }
  const hasValue = typeof wallet.totalUsd === 'number'
  const coins = (wallet.topSimbolos ?? []).join(' · ')

  let detail: string
  if (hasValue) detail = coins ? `${formatUsd(wallet.totalUsd)} · ${coins}` : formatUsd(wallet.totalUsd)
  else if (loading) detail = t.sync.walletLoading
  else if (wallet.snapshotAt) detail = t.sync.walletNoValue
  else detail = shortAddress(wallet.dir, 4)

  return (
    <View className="min-h-[52px] flex-row items-center gap-2.5 rounded-xl border border-linea bg-tarjeta py-1.5 pr-1 pl-2.5">
      <Pressable
        accessibilityRole="button"
        className="min-w-0 flex-1 flex-row items-center gap-2.5"
        onPress={() => router.push(`/cartera/${encodeURIComponent(wallet.dir)}` as Href)}
      >
        <View className="h-8 w-8 items-center justify-center rounded-full bg-tarjeta-alta">
          <Wallet color={mutedColor} size={16} />
        </View>
        {/* The state chip sits on the name line so the value keeps the whole second line (big fonts cut it). */}
        <View className="min-w-0 flex-1 gap-0.5">
          <View className="flex-row items-center gap-1.5">
            <Text className="min-w-0 shrink font-texto-semi text-[13.5px] text-tinta" numberOfLines={1}>
              {wallet.nombre}
            </Text>
            <View className="shrink-0 flex-row items-center gap-1 rounded-full bg-tarjeta-alta px-1.5 py-0.5">
              <Eye color={mutedColor} size={10} />
              <Text className="font-texto-semi text-[10px] text-tinta-media" numberOfLines={1}>
                {tradeChip}
              </Text>
            </View>
          </View>
          <Text className="font-texto text-[11px] text-tinta-suave tabular-nums" numberOfLines={1}>
            {detail}
          </Text>
        </View>
      </Pressable>
      {onRemove ? (
        <Pressable
          accessibilityLabel={removeLabel}
          accessibilityRole="button"
          className="h-10 w-9 items-center justify-center"
          onPress={onRemove}
        >
          <Trash color={mutedColor} size={16} />
        </Pressable>
      ) : null}
    </View>
  )
}
