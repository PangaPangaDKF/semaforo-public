import { useStore } from '@nanostores/react'
import { useRouter, type Href } from 'expo-router'
import { BookOpenText, CaretRight } from 'phosphor-react-native'
import { Pressable, Text, View } from 'react-native'

import { $lessonsSeen } from '@/features/glossary/progress-store'
import { progresoRuta } from '@/features/glossary/ruta'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { GeckoPose } from '@/features/tour/gecko-pose'
import { useI18n } from '@/i18n'

/**
 * Home entry to the learning path: a newcomer sees at once that the app teaches from zero (owner 2026-12-14).
 * Its second row opens the crypto dictionary (owner 2026-12-15).
 */
export function LearningPathCard() {
  const { t } = useI18n()
  const { tintColor } = useTheme()
  const router = useRouter()
  const seen = useStore($lessonsSeen)
  const p = progresoRuta(seen)
  const pct = p.total > 0 ? Math.round((p.leidas / p.total) * 100) : 0
  return (
    <View className="overflow-hidden rounded-2xl border border-dato-borde bg-dato-suave">
      <Pressable
        accessibilityRole="button"
        className="flex-row items-center gap-3 p-3"
        onPress={() => router.push('/aprender' as Href)}
      >
        <GeckoPose pose="professor" size={52} />
        <View className="min-w-0 flex-1 gap-1">
          <Text className="font-titulo-semi text-[15px] text-tinta" maxFontSizeMultiplier={1.3}>
            {t.learn.homeTitle}
          </Text>
          <Text className="font-texto text-xs text-tinta-media" maxFontSizeMultiplier={1.3}>
            {t.learn.homeBody.replace('{n}', String(p.leidas)).replace('{total}', String(p.total))}
          </Text>
          <View className="h-1.5 overflow-hidden rounded-full bg-linea">
            <View className="h-full rounded-full bg-dato-fuerte" style={{ width: `${pct}%` }} />
          </View>
        </View>
        <CaretRight color={tintColor} size={18} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        className="min-h-11 flex-row items-center gap-2 border-t border-dato-borde px-3"
        onPress={() => router.push('/diccionario' as Href)}
      >
        <BookOpenText color={tintColor} size={18} />
        <Text className="min-w-0 flex-1 font-texto-semi text-[13px] text-dato" maxFontSizeMultiplier={1.3}>
          {t.dictionary.homeLink}
        </Text>
        <CaretRight color={tintColor} size={16} />
      </Pressable>
    </View>
  )
}
