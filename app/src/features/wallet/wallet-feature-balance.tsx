import { AppIcon } from '@/features/semaforo/ui/app-icon'
import type { Lamports } from '@solana/kit'
import { Account } from '@wallet-ui/react-native-kit'
import { Pressable, Text, View } from 'react-native'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { useGetBalance } from '@/features/wallet/data-access/use-get-balance'
import { formatError } from './util/format-error'
import { WalletUiStatusAlert } from './ui/wallet-ui-status-alert'
import { useI18n } from '@/i18n'

export const LAMPORTS_PER_SOL = 1_000_000_000n
function formatLamports(lamports: Lamports) {
  const fractional = lamports % LAMPORTS_PER_SOL
  const whole = lamports / LAMPORTS_PER_SOL

  if (fractional === 0n) {
    return `${whole.toLocaleString()} SOL`
  }

  const fractionalDisplay = fractional.toString().padStart(9, '0').replace(/0+$/, '')
  return `${whole.toLocaleString()}.${fractionalDisplay} SOL`
}

export function WalletFeatureBalance({ account }: { account: Account }) {
  const { t } = useI18n()
  const balance = useGetBalance(account.address)
  const { tintColor } = useTheme()
  const value = balance.data?.value
  const balanceText =
    value !== undefined ? formatLamports(value) : balance.isError ? t.wallet.balanceUnavailable : t.common.loading
  // A failed refetch keeps the last value, so say so rather than passing it off as current.
  const isStale = value !== undefined && balance.isError

  return (
    <View className="w-full gap-3 rounded-2xl border border-linea bg-tarjeta p-4">
      <View className="flex-row items-center gap-2">
        <AppIcon color={tintColor} name="cash-outline" size={20} />
        <Text className="flex-1 font-titulo text-lg text-tinta">{t.wallet.balanceTitle}</Text>
        <Pressable
          accessibilityLabel={t.wallet.balanceRefreshA11y}
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center"
          disabled={balance.isFetching}
          onPress={() => void balance.refetch()}
        >
          <AppIcon color={tintColor} name={balance.isFetching ? 'sync-outline' : 'refresh-outline'} size={20} />
        </Pressable>
      </View>
      <Text className="text-right font-titulo text-2xl text-tinta tabular-nums">{balanceText}</Text>
      {isStale ? (
        <Text className="text-right font-cuerpo text-sm text-tinta-suave">{t.wallet.balanceStale}</Text>
      ) : null}
      {balance.isError ? (
        <WalletUiStatusAlert description={formatError(balance.error)} status="danger" title={t.wallet.balanceError} />
      ) : null}
    </View>
  )
}
