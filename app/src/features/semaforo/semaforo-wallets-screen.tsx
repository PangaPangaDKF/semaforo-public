import { useRouter, type Href } from 'expo-router'
import { Input } from 'heroui-native/input'
import { QrCode } from 'phosphor-react-native'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { useSemaforoWatch } from '@/features/semaforo/data-access/semaforo-store'
import { DataButton } from '@/features/semaforo/ui/app-buttons'
import { BrandHeader } from '@/features/semaforo/ui/brand-header'
import { QrScannerModal } from '@/features/semaforo/ui/qr-scanner-modal'
import { SemaforoFooter } from '@/features/semaforo/ui/semaforo-footer'
import { WatchedWalletRow } from '@/features/semaforo/ui/watched-wallet-row'
import { useWatchedWalletsHydration } from '@/features/semaforo/data-access/watch-sync'
import { isValidSolanaAddress } from '@/features/semaforo/util/formatters'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useAuroraVariante } from '@/features/shell/data-access/use-aurora-variante'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { useI18n } from '@/i18n'

export function SemaforoWalletsScreen() {
  useAuroraVariante(3)
  const { lang, t } = useI18n()
  const { tintColor } = useTheme()
  const router = useRouter()
  const { watch } = useSemaforoWatch()
  useWatchedWalletsHydration(lang)
  const [address, setAddress] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [qrOpen, setQrOpen] = useState(false)

  function handleOpen() {
    const trimmed = address.trim()
    if (!isValidSolanaAddress(trimmed)) {
      setFeedback(t.carteras.invalidAddress)
      return
    }
    setFeedback(null)
    router.push(`/cartera/${encodeURIComponent(trimmed)}` as Href)
  }

  return (
    <ShellUiPage>
      <BrandHeader subtitle={t.carteras.subtitle} title={t.carteras.title} />

      <View className="gap-2">
        <Text className="font-cuerpo-semi text-xs text-tinta-suave">
          {t.carteras.watchedTitle} ({watch.wallets.length})
        </Text>
        {watch.wallets.length === 0 ? (
          <View className="rounded-2xl border border-linea bg-tarjeta p-4">
            <Text className="font-cuerpo text-sm text-tinta-suave">{t.carteras.empty}</Text>
          </View>
        ) : (
          watch.wallets.map((wal) => (
            <WatchedWalletRow entrada={watch.ultimos[`cartera:${wal.dir}`]} key={wal.dir} wallet={wal} />
          ))
        )}
      </View>

      <View className="gap-3 rounded-2xl border border-linea bg-tarjeta p-4">
        <Text className="font-titulo text-base text-tinta">{t.walletScreen.headerTitle}</Text>
        <Input
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={setAddress}
          placeholder={t.carteras.addressPlaceholder}
          value={address}
        />
        <Pressable
          accessibilityLabel={t.search.scanQr}
          accessibilityRole="button"
          className="min-h-12 flex-row items-center justify-center gap-2 rounded-xl border border-dato-borde bg-dato-suave"
          onPress={() => setQrOpen(true)}
        >
          <QrCode color={tintColor} size={18} />
          <Text className="font-texto-semi text-sm text-dato">{t.search.scanQr}</Text>
        </Pressable>
        {feedback ? <Text className="font-texto text-xs text-veredicto-ojo">{feedback}</Text> : null}
        <DataButton icon="open-outline" label={t.carteras.openBtn} onPress={handleOpen} />
      </View>

      <SemaforoFooter />

      <QrScannerModal
        onClose={() => setQrOpen(false)}
        onScanned={(parsed) => {
          setAddress(parsed.address ?? parsed.query)
        }}
        visible={qrOpen}
      />
    </ShellUiPage>
  )
}
