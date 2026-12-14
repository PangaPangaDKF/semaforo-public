import { Modal, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import type { QueMidePreparado } from '@/features/semaforo/util/semaforo-v5'
import { SheetCloseButton, sheetFooterPadding } from '@/features/shell/ui/sheet-close-button'
import { useI18n } from '@/i18n'

/** «¿Qué mide?» sheet: what the bar measures, the endpoints behind it and what it cannot see. */
export function QueMideSheet({ data, onClose }: { data: QueMidePreparado | null; onClose(): void }) {
  const { t } = useI18n()
  // Keep «Close» above Android's navigation buttons.
  const insets = useSafeAreaInsets()

  return (
    <Modal animationType="fade" onRequestClose={onClose} transparent visible={data !== null}>
      <View className="flex-1 justify-end bg-black/60">
        <View
          className="gap-3 rounded-t-3xl border border-linea bg-tarjeta-solida px-5 pt-3"
          style={{ paddingBottom: sheetFooterPadding(insets.bottom) }}
        >
          <View className="h-1 w-10 self-center rounded-full bg-linea" />
          <Text className="font-titulo text-lg text-tinta">{t.project.whatDoesItMeasure}</Text>
          {data ? (
            <>
              <Text className="font-cuerpo text-sm leading-5 text-tinta-media">{data.texto}</Text>
              {data.fuentes.length > 0 ? (
                <View className="gap-1.5">
                  <Text className="font-texto-semi text-[11px] uppercase tracking-wider text-tinta-suave">
                    {t.project.queMideFuentes}
                  </Text>
                  <View className="flex-row flex-wrap gap-1.5">
                    {data.fuentes.map((fuente) => (
                      <View className="rounded-lg border border-linea bg-tarjeta-alta px-2 py-0.5" key={fuente}>
                        <Text className="font-mono text-[10.5px] text-tinta-media">{fuente}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}
              {data.noVe ? (
                <View className="gap-1 rounded-xl border border-dashed border-linea-fuerte p-2.5">
                  <Text className="font-texto-semi text-[11px] uppercase tracking-wider text-tinta-suave">
                    {t.project.queMideNoVe}
                  </Text>
                  <Text className="font-texto text-xs leading-4 text-tinta-media">{data.noVe}</Text>
                </View>
              ) : null}
            </>
          ) : null}
          <SheetCloseButton onPress={onClose} />
        </View>
      </View>
    </Modal>
  )
}
