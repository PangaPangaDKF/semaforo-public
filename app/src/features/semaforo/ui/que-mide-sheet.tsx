import { Modal, Pressable, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import type { QueMidePreparado } from '@/features/semaforo/util/semaforo-v5'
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
          style={{ paddingBottom: Math.max(insets.bottom, 16) + 12 }}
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
          <Pressable accessibilityRole="button" className="min-h-11 items-center justify-center" onPress={onClose}>
            <Text className="font-cuerpo-semi text-sm text-tinta-media">{t.common.close}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  )
}
