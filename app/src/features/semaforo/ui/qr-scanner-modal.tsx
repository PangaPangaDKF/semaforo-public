import { AppIcon } from '@/features/semaforo/ui/app-icon'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { Button } from 'heroui-native/button'
import { useEffect, useRef } from 'react'
import { Modal, Text, View } from 'react-native'

import { parseScannedSolanaTarget } from '@/features/semaforo/util/formatters'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { AuroraFondo } from '@/features/shell/ui/shell-ui-aurora'
import { useI18n } from '@/i18n'

export function QrScannerModal({
  onClose,
  onScanned,
  visible,
}: {
  onClose: () => void
  onScanned: (parsed: { address: string | null; query: string; splTokenMint: string | null }) => void
  visible: boolean
}) {
  const { t } = useI18n()
  const { tintColor } = useTheme()
  const [permission, requestPermission] = useCameraPermissions()
  const scannedLockRef = useRef(false)

  useEffect(() => {
    if (visible) {
      scannedLockRef.current = false
    }
  }, [visible])

  return (
    <Modal animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet" visible={visible}>
      <View className="flex-1 justify-between px-4 py-8">
        <AuroraFondo variante={8} />
        <View className="gap-2">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <AppIcon color={tintColor} name="qr-code-outline" size={24} />
              <Text className="font-titulo text-xl text-tinta">{t.qr.title}</Text>
            </View>
            <Button size="sm" variant="ghost" onPress={onClose}>
              {t.qr.closeBtn}
            </Button>
          </View>
          <Text className="font-cuerpo text-sm text-tinta-suave">{t.qr.subtitle}</Text>
        </View>

        {permission?.granted ? (
          <View className="my-6 flex-1 overflow-hidden rounded-3xl border border-linea">
            <CameraView
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={(event) => {
                if (scannedLockRef.current || !event.data) return
                scannedLockRef.current = true
                const parsed = parseScannedSolanaTarget(event.data)
                onScanned(parsed)
                onClose()
              }}
              style={{ flex: 1 }}
            />
          </View>
        ) : (
          <View className="my-6 items-center gap-4 rounded-3xl border border-linea bg-tarjeta p-6">
            <AppIcon color={tintColor} name="camera-outline" size={40} />
            <Text className="text-center font-cuerpo text-base leading-6 text-tinta-media">
              {t.qr.permissionNeeded}
            </Text>
            <Button onPress={() => void requestPermission()}>{t.qr.grantBtn}</Button>
          </View>
        )}

        <Button variant="outline" onPress={onClose}>
          {t.qr.closeBtn}
        </Button>
      </View>
    </Modal>
  )
}
