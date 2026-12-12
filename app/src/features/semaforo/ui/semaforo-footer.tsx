import * as Linking from 'expo-linking'
import { Pressable, Text, View } from 'react-native'

import { normalizarAtribucion } from '@/features/semaforo/util/semaforo-v5'
import { useI18n } from '@/i18n'

const COINGECKO_API_URL = 'https://www.coingecko.com/en/api'

/**
 * Atribución obligatoria de Coingecko: una sola línea por bloque de datos,
 * tocable, cerca de donde se muestran los datos. En el proyecto se suma la
 * frase del `informe.aviso`.
 */
export function SemaforoFooter({
  atribucion,
  atribucionOnchain,
  aviso,
}: {
  atribucion?: string | null
  atribucionOnchain?: string | null
  aviso?: string | null
}) {
  const { t } = useI18n()
  const label = normalizarAtribucion(atribucion) ?? t.brand.footerAttribution
  const onchain = normalizarAtribucion(atribucionOnchain)

  return (
    <View className="items-center gap-1 pt-2 pb-4">
      <Pressable
        accessibilityRole="link"
        hitSlop={8}
        onPress={() => {
          void Linking.openURL(COINGECKO_API_URL).catch(() => {})
        }}
      >
        <Text className="text-center font-cuerpo text-xs text-tinta-suave underline">{label}</Text>
      </Pressable>
      {onchain ? <Text className="text-center font-cuerpo text-xs text-tinta-suave">{onchain}</Text> : null}
      <Text className="text-center font-cuerpo text-xs text-tinta-suave">{t.brand.noFinancialAdvice}</Text>
      {aviso ? <Text className="text-center font-cuerpo text-xs text-tinta-suave">{aviso}</Text> : null}
    </View>
  )
}
