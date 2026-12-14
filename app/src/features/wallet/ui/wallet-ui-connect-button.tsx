import { Button, type ButtonRootProps } from 'heroui-native/button'
import { X } from 'phosphor-react-native'
import { useState, type PropsWithChildren } from 'react'
import { Pressable, Text, View } from 'react-native'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { connectErrorState, type ConnectErrorState } from '@/features/wallet/util/connect-error'
import { formatError } from '@/features/wallet/util/format-error'
import { useI18n } from '@/i18n'

/**
 * Connect button with its error shown INLINE under it (owner photo 2026-12-13: the old persistent toast covered the
 * tab bar and had no way to close it). The box has Close and Try again; tapping Connect again also clears it.
 */
export function WalletUiConnectButton({
  children,
  connect,
  size,
}: PropsWithChildren<{ connect: () => Promise<unknown>; size?: ButtonRootProps['size'] }>) {
  const { t } = useI18n()
  const { mutedColor } = useTheme()
  const [error, setError] = useState<ConnectErrorState | null>(null)

  async function handleConnect() {
    setError((prev) => connectErrorState(prev, { type: 'start' }))
    try {
      await connect()
    } catch (err) {
      setError((prev) => connectErrorState(prev, { error: err, message: formatError(err), type: 'fail' }))
    }
  }

  const title = error?.kind === 'canceled' ? t.wallet.connectCanceledTitle : t.wallet.connectError
  const body =
    error?.kind === 'canceled'
      ? t.wallet.connectCanceledBody
      : error?.kind === 'not_found'
        ? t.wallet.connectNoWallet
        : error?.message || t.wallet.unknownError

  return (
    <View className="gap-2">
      <Button size={size} onPress={() => void handleConnect()}>
        {children ?? t.settings.connectWallet}
      </Button>
      {error ? (
        <View
          accessibilityLiveRegion="polite"
          className={`gap-2 rounded-xl border p-3 ${
            error.kind === 'canceled'
              ? 'border-veredicto-ojo bg-veredicto-ojo-suave'
              : 'border-veredicto-salir bg-veredicto-salir-suave'
          }`}
        >
          <View className="flex-row items-start gap-2">
            <Text
              className={`min-w-0 flex-1 font-texto-semi text-sm ${
                error.kind === 'canceled' ? 'text-veredicto-ojo' : 'text-veredicto-salir'
              }`}
            >
              {title}
            </Text>
            <Pressable
              accessibilityLabel={t.common.close}
              accessibilityRole="button"
              className="-m-2 h-10 w-10 items-center justify-center"
              hitSlop={6}
              onPress={() => setError((prev) => connectErrorState(prev, { type: 'close' }))}
            >
              <X color={mutedColor} size={18} weight="bold" />
            </Pressable>
          </View>
          <Text className="font-texto text-[12.5px] leading-[18px] text-tinta-media">{body}</Text>
          <Pressable
            accessibilityRole="button"
            className="min-h-10 self-start justify-center rounded-lg border border-linea-fuerte px-3"
            onPress={() => void handleConnect()}
          >
            <Text className="font-texto-semi text-[13px] text-tinta">{t.common.retry}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  )
}
