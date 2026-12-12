import { CheckCircle, Warning } from 'phosphor-react-native'
import { StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { cn } from 'heroui-native/utils'
import { useCSSVariable } from 'uniwind'

import { useEntrance } from '@/features/semaforo/ui/motion'
import type { TrafficColor } from '@/features/semaforo/util/formatters'
import { useI18n } from '@/i18n'

/**
 * Veredicto: SIEMPRE ícono + palabra + color (nunca color solo).
 * Forma distinta por veredicto para que se lea sin distinguir colores:
 * OK = círculo ✓ · Vigilar = triángulo ! · Salir = octágono ✕ · Sin datos = cuadrado ?
 */
export type VerdictTone = 'ok' | 'ojo' | 'salir' | 'gris'

export function verdictTone(raw: string | null | undefined): VerdictTone {
  const value = String(raw ?? '')
    .trim()
    .toLowerCase()
  if (value === 'green' || value === 'verde') return 'ok'
  if (value === 'yellow' || value === 'amarillo') return 'ojo'
  if (value === 'red' || value === 'rojo') return 'salir'
  return 'gris'
}

export function toneToTrafficColor(tone: VerdictTone): TrafficColor {
  if (tone === 'ok') return 'green'
  if (tone === 'ojo') return 'yellow'
  if (tone === 'salir') return 'red'
  return 'grey'
}

const TONE_CLASS: Record<VerdictTone, { chip: string; glyph: string; word: string; symbol: string }> = {
  ok: {
    chip: 'bg-veredicto-ok-suave',
    glyph: 'bg-veredicto-ok-relleno',
    symbol: '✓',
    word: 'text-veredicto-ok',
  },
  ojo: {
    chip: 'bg-veredicto-ojo-suave',
    glyph: 'bg-veredicto-ojo-relleno',
    symbol: '!',
    word: 'text-veredicto-ojo',
  },
  salir: {
    chip: 'bg-veredicto-salir-suave',
    glyph: 'bg-veredicto-salir-relleno',
    symbol: '✕',
    word: 'text-veredicto-salir',
  },
  gris: {
    chip: 'bg-veredicto-gris-suave',
    glyph: 'border border-dashed border-veredicto-gris-marca',
    symbol: '?',
    word: 'text-veredicto-gris',
  },
}

function glyphSize(size: 'sm' | 'md' | 'lg'): number {
  if (size === 'lg') return 24
  if (size === 'md') return 18
  return 14
}

function VerdictGlyph({ size, tone }: { size: 'sm' | 'md' | 'lg'; tone: VerdictTone }) {
  const colors = useCSSVariable([
    '--color-veredicto-ok-marca',
    '--color-veredicto-ojo-marca',
    '--color-veredicto-salir-marca',
    '--color-veredicto-gris-marca',
  ]) as (string | undefined)[]
  const px = glyphSize(size)
  const toneIndex = tone === 'ok' ? 0 : tone === 'ojo' ? 1 : tone === 'salir' ? 2 : 3
  const color = colors[toneIndex]

  if (tone === 'ok') {
    return <CheckCircle color={color} size={px} weight="fill" />
  }

  if (tone === 'ojo') {
    return <Warning color={color} size={px} weight="fill" />
  }

  const symbolClass = tone === 'gris' ? 'text-veredicto-gris' : 'text-veredicto-tinta'

  if (tone === 'salir') {
    return (
      <View
        className={cn('items-center justify-center', TONE_CLASS.salir.glyph)}
        style={{ borderRadius: px * 0.3, height: px, width: px }}
      >
        <Text className={cn('font-texto-fuerte', symbolClass)} style={{ fontSize: px * 0.66, lineHeight: px }}>
          ✕
        </Text>
      </View>
    )
  }

  return (
    <View
      className={cn('items-center justify-center', TONE_CLASS.gris.glyph)}
      style={{ borderRadius: px * 0.3, height: px, width: px }}
    >
      <Text className={cn('font-texto-fuerte', symbolClass)} style={{ fontSize: px * 0.66, lineHeight: px }}>
        ?
      </Text>
    </View>
  )
}

export function VerdictBadge({
  className,
  color,
  points,
  size = 'md',
}: {
  className?: string
  color: TrafficColor | string | null | undefined
  points?: number | null
  size?: 'sm' | 'md' | 'lg'
}) {
  const { t } = useI18n()
  const tone = verdictTone(color)
  const word = t.colors[toneToTrafficColor(tone)]
  const showPoints = typeof points === 'number' && Number.isFinite(points)
  // Aparece suave al llegar el veredicto y cuando cambia de color; quieto con «reducir movimiento».
  const entrance = useEntrance(tone)

  return (
    <Animated.View style={[styles.wrap, entrance]}>
      <View
        accessibilityLabel={showPoints ? `${word}, ${Math.round(points)}` : word}
        className={cn(
          'flex-row items-center gap-1.5 self-start rounded-full',
          size === 'lg' ? 'px-3 py-1.5' : size === 'md' ? 'px-2 py-1' : 'px-1.5 py-0.5',
          TONE_CLASS[tone].chip,
          className,
        )}
      >
        <VerdictGlyph size={size} tone={tone} />
        <Text
          className={cn(
            'font-texto-semi',
            size === 'lg' ? 'text-base' : size === 'md' ? 'text-xs' : 'text-[11px]',
            TONE_CLASS[tone].word,
          )}
        >
          {word}
          {showPoints ? ` · ${Math.round(points)}` : ''}
        </Text>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  // The chip already sits at the start of its row/column (`self-start`); the animated layer keeps that place.
  wrap: { alignSelf: 'flex-start' },
})
