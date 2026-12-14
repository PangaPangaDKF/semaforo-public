import { Modal, Pressable, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { SignatureButton } from '@/features/semaforo/ui/app-buttons'
import { sheetFooterPadding } from '@/features/shell/ui/sheet-close-button'
import { useI18n } from '@/i18n'

export interface ConfirmRow {
  label: string
  mono?: boolean
  value: string
}

/**
 * Hoja de confirmación ANTES de firmar: siempre. Muestra lo que se va a firmar,
 * dice «lo firmas tú» y «el agente nunca vende solo», y tiene UN solo botón de firma.
 */
export function ConfirmSignSheet({
  body,
  busy,
  confirmLabel,
  onClose,
  onConfirm,
  rows,
  title,
  visible,
}: {
  body?: string
  busy?: boolean
  confirmLabel: string
  onClose(): void
  onConfirm(): void
  rows: ConfirmRow[]
  title: string
  visible: boolean
}) {
  const { t } = useI18n()
  const insets = useSafeAreaInsets()

  return (
    <Modal animationType="fade" onRequestClose={onClose} transparent visible={visible}>
      <View className="flex-1 justify-end bg-black/60">
        <View
          className="gap-4 rounded-t-3xl border border-linea bg-tarjeta-solida px-5 pt-3"
          style={{ paddingBottom: sheetFooterPadding(insets.bottom) }}
        >
          <View className="h-1 w-10 self-center rounded-full bg-linea" />
          <Text className="font-titulo text-lg text-tinta">{title}</Text>

          {body ? <Text className="font-cuerpo text-sm leading-5 text-tinta-media">{body}</Text> : null}

          <View className="gap-2 rounded-2xl border border-linea bg-tarjeta-alta p-3">
            {rows.map((row, index) => (
              <View className="flex-row items-center justify-between gap-3" key={`${row.label}-${index}`}>
                <Text className="font-cuerpo text-xs text-tinta-suave">{row.label}</Text>
                <Text
                  className={
                    row.mono
                      ? 'flex-shrink font-mono text-xs text-tinta'
                      : 'flex-shrink text-right font-cuerpo-semi text-sm text-tinta'
                  }
                  numberOfLines={2}
                >
                  {row.value}
                </Text>
              </View>
            ))}
          </View>

          <Text className="font-cuerpo text-xs leading-5 text-tinta-suave">
            {t.common.signHint} {t.common.neverAlone}
          </Text>

          <SignatureButton
            disabled={busy}
            icon="wallet-outline"
            label={confirmLabel}
            loading={busy}
            onPress={onConfirm}
          />

          <Pressable
            accessibilityRole="button"
            className="min-h-11 items-center justify-center"
            disabled={busy}
            onPress={onClose}
          >
            <Text className="font-cuerpo-semi text-sm text-tinta-media">{t.common.cancel}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  )
}
