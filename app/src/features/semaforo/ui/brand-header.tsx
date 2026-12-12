import { useId } from 'react'
import { Text, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { useCSSVariable } from 'uniwind'

import { useI18n } from '@/i18n'

/**
 * Línea de 2px con el degradado de fusión oficial (§10): #4BCC00 → #14F195 38 %
 * → #43B4CA 62 % → #9945FF. Solo en momentos de marca, nunca en un control.
 */
export function BrandHairline({ className }: { className?: string }) {
  const stops = useCSSVariable(['--color-fusion-1', '--color-fusion-2', '--color-fusion-3', '--color-fusion-4']) as (
    string | undefined
  )[]
  const gradientId = `fusion-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <View
      accessibilityElementsHidden
      className={`w-full overflow-hidden ${className ?? ''}`}
      importantForAccessibility="no-hide-descendants"
      style={{ height: 2 }}
    >
      <Svg height="100%" preserveAspectRatio="none" width="100%">
        <Defs>
          <LinearGradient id={gradientId} x1="0" x2="1" y1="0" y2="0">
            <Stop offset="0" stopColor={stops[0] ?? 'currentColor'} />
            <Stop offset="0.38" stopColor={stops[1] ?? 'currentColor'} />
            <Stop offset="0.62" stopColor={stops[2] ?? 'currentColor'} />
            <Stop offset="1" stopColor={stops[3] ?? 'currentColor'} />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${gradientId})`} height="100%" width="100%" />
      </Svg>
    </View>
  )
}

/** Marca decorativa: un semáforo pequeño (no es un veredicto, es el logo). */
function TrafficMark() {
  return (
    <View
      accessibilityElementsHidden
      className="h-7 w-5 items-center justify-center gap-0.5 rounded-md border border-linea bg-tarjeta-alta p-0.5"
      importantForAccessibility="no-hide-descendants"
    >
      <View className="h-1.5 w-1.5 rounded-full bg-veredicto-salir-relleno" />
      <View className="h-1.5 w-1.5 rounded-full bg-veredicto-ojo-relleno" />
      <View className="h-1.5 w-1.5 rounded-full bg-veredicto-ok-relleno" />
    </View>
  )
}

export function BrandHeader({ subtitle, title }: { subtitle?: string; title?: string }) {
  const { t } = useI18n()

  return (
    <View className="gap-2 pt-2">
      <View className="flex-row items-center gap-2">
        <TrafficMark />
        <Text className="font-titulo text-xl text-tinta">{title ?? t.brand.name}</Text>
      </View>
      <BrandHairline />
      {subtitle ? <Text className="font-texto text-sm text-tinta-media">{subtitle}</Text> : null}
    </View>
  )
}
