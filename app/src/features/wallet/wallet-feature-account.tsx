import { AppIcon } from '@/features/semaforo/ui/app-icon'
import { Account } from '@wallet-ui/react-native-kit'
import { useToast } from 'heroui-native/toast'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { useGetPrimarySkrDomain } from '@/features/wallet/data-access/use-get-primary-skr-domain'
import { useHasSeekerGenesisToken } from '@/features/wallet/data-access/use-has-seeker-genesis-token'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'
import { useI18n } from '@/i18n'

const WALLET_DISCONNECT_TOAST_ID = 'wallet-disconnect-error'

export function WalletFeatureAccount({ account, disconnect }: { account: Account; disconnect: () => Promise<void> }) {
  const { t } = useI18n()
  const label = account.label ?? t.wallet.mobileWallet
  const { tintColor } = useTheme()
  const { toast } = useToast()
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const { data: skrDomain } = useGetPrimarySkrDomain(account.address)
  const { data: isSeekerVerified } = useHasSeekerGenesisToken(account.address)

  async function handleDisconnect() {
    if (isDisconnecting) {
      return
    }

    setIsDisconnecting(true)
    try {
      toast.hide(WALLET_DISCONNECT_TOAST_ID)
      await disconnect()
    } catch (error) {
      toast.show({
        description: formatError(error),
        id: WALLET_DISCONNECT_TOAST_ID,
        label: t.wallet.disconnectError,
        placement: 'bottom',
        variant: 'danger',
      })
    } finally {
      setIsDisconnecting(false)
    }
  }

  return (
    <View className="gap-2 rounded-2xl border border-linea bg-tarjeta p-4">
      <View className="flex-row items-center gap-2">
        <AppIcon color={tintColor} name="wallet-outline" size={20} />
        <Text className="flex-1 font-titulo text-lg text-tinta">{label}</Text>
        <Pressable
          accessibilityLabel={t.wallet.disconnectA11y}
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full"
          disabled={isDisconnecting}
          onPress={() => void handleDisconnect()}
        >
          <AppIcon color={tintColor} name="power" size={18} />
        </Pressable>
      </View>
      <Text className="font-mono text-xs text-tinta-media">
        {skrDomain ? `${skrDomain} · ${ellipsify(account.address)}` : ellipsify(account.address)}
      </Text>
      {isSeekerVerified ? (
        <View className="self-start rounded-full bg-dato-suave px-2 py-1">
          <Text className="font-cuerpo-semi text-xs text-dato">{t.settings.seekerBadge}</Text>
        </View>
      ) : null}
    </View>
  )
}
