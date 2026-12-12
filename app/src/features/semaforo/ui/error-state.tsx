import { CloudSlash } from 'phosphor-react-native'
import { Text, View } from 'react-native'

import { DataButton } from '@/features/semaforo/ui/app-buttons'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

/**
 * Estado de error de datos (docs/maqueta.html, franja «Estados»): borde y texto,
 * no rojo (el rojo es solo el veredicto «Salir»). Sin datos, la barra queda gris.
 */
export function ProviderErrorState({ onRetry }: { onRetry(): void }) {
  const { t } = useI18n()
  const { mutedColor } = useTheme()

  return (
    <View className="gap-4 rounded-2xl border border-linea-fuerte bg-tarjeta p-4">
      <View className="flex-row items-start gap-3">
        <CloudSlash color={mutedColor} size={26} />
        <View className="flex-1 gap-1">
          <Text className="font-texto-fuerte text-base text-tinta">{t.errors.providerTitle}</Text>
          <Text className="font-texto text-xs leading-5 text-tinta-suave">{t.errors.providerBody}</Text>
        </View>
      </View>
      <View className="flex-row items-center gap-2">
        <Text className="flex-1 font-texto-semi text-xs text-tinta-suave">{t.colors.grey}</Text>
        <View className="h-2.5 w-24 overflow-hidden rounded-full border border-dashed border-linea-fuerte bg-tarjeta-alta" />
      </View>
      <DataButton icon="refresh-outline" label={t.common.retry} onPress={onRetry} />
    </View>
  )
}
