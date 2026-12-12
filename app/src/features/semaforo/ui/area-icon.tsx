import type { Icon } from 'phosphor-react-native'
import {
  ChartPieSlice,
  ClockCounterClockwise,
  Drop,
  Pulse,
  Question,
  ShieldCheck,
  UserCircle,
} from 'phosphor-react-native'
import { View } from 'react-native'
import { useCSSVariable } from 'uniwind'

import type { VerdictTone } from '@/features/semaforo/ui/verdict-badge'

const AREA_ICON: Record<string, Icon> = {
  actividad: Pulse,
  creador: UserCircle,
  duenos: ChartPieSlice,
  mercado: Drop,
  reglas: ShieldCheck,
  vida: ClockCounterClockwise,
}

/**
 * Ícono de área (docs/MARCA.md §8.3): Phosphor duotono en el color del veredicto,
 * sobre un círculo del mismo color al 16 %. El ícono repite el veredicto; la ficha
 * sigue llevando forma + palabra.
 */
export function AreaIcon({ areaId, size = 32, tone }: { areaId?: string | null; size?: number; tone: VerdictTone }) {
  const colors = useCSSVariable([
    '--color-veredicto-ok-marca',
    '--color-veredicto-ojo-marca',
    '--color-veredicto-salir-marca',
    '--color-veredicto-gris-marca',
    '--color-veredicto-ok-circulo',
    '--color-veredicto-ojo-circulo',
    '--color-veredicto-salir-circulo',
    '--color-veredicto-gris-circulo',
  ]) as (string | undefined)[]

  const toneIndex = tone === 'ok' ? 0 : tone === 'ojo' ? 1 : tone === 'salir' ? 2 : 3
  const color = colors[toneIndex]
  const circle = colors[toneIndex + 4]
  const Icon = AREA_ICON[areaId ?? ''] ?? Question

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        alignItems: 'center',
        backgroundColor: circle,
        borderRadius: size / 2,
        height: size,
        justifyContent: 'center',
        width: size,
      }}
    >
      <Icon color={color} size={Math.round(size * 0.6)} weight="duotone" />
    </View>
  )
}
