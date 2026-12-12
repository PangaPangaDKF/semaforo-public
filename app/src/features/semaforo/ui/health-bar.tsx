import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { cn } from 'heroui-native/utils'
import { useCSSVariable } from 'uniwind'

import { verdictTone, type VerdictTone } from '@/features/semaforo/ui/verdict-badge'
import { useFillWidth } from '@/features/semaforo/ui/motion'
import { healthBand } from '@/features/semaforo/util/formatters'

/** Same tokens as the `bg-veredicto-*-relleno` classes; read as values because the animated layer takes no className. */
const FILL_VAR: Record<VerdictTone, string> = {
  ok: '--color-veredicto-ok-relleno',
  ojo: '--color-veredicto-ojo-relleno',
  salir: '--color-veredicto-salir-relleno',
  gris: '--color-veredicto-gris-relleno',
}

function bandTone(value: number | null | undefined): VerdictTone {
  const band = healthBand(value)
  if (band === 'green') return 'ok'
  if (band === 'yellow') return 'ojo'
  if (band === 'red') return 'salir'
  return 'gris'
}

/**
 * Barra de vida (concepto 3): se lee por el largo, no solo por el color.
 * `value` null = sin datos: la pista queda vacía y el veredicto dice «Sin datos».
 * `color` fuerza el color del veredicto global (la barra de Salud).
 * `delay` (ms) escalona el llenado: en una lista, cada barra empieza un poco después (staggerDelay).
 */
export function HealthBar({
  accessibilityLabel,
  className,
  color,
  delay = 0,
  size = 'md',
  value,
}: {
  accessibilityLabel?: string
  className?: string
  color?: string | null
  delay?: number
  size?: 'mini' | 'md' | 'lg'
  value: number | null | undefined
}) {
  const hasValue = typeof value === 'number' && Number.isFinite(value)
  const pct = hasValue ? Math.max(0, Math.min(100, value)) : 0
  const tone = color ? verdictTone(color) : bandTone(value)
  const fillColor = useCSSVariable(FILL_VAR[tone]) as string | undefined
  const fillStyle = useFillWidth(pct, delay)

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="progressbar"
      accessibilityValue={hasValue ? { max: 100, min: 0, now: Math.round(pct) } : undefined}
      className={cn(
        'overflow-hidden rounded-full bg-tarjeta-alta',
        size === 'lg' ? 'h-4' : size === 'md' ? 'h-2.5' : 'h-1.5',
        className,
      )}
    >
      {pct > 0 ? <Animated.View style={[styles.fill, { backgroundColor: fillColor }, fillStyle]} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { borderRadius: 999, height: '100%' },
})
