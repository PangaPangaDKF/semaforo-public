import { useId } from 'react'
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import { useCSSVariable } from 'uniwind'

import { useI18n } from '@/i18n'

const GRADIENT_OFFSETS = [0.08, 0.3, 0.5, 0.6, 0.72, 0.97]

/**
 * Sello de red: dibujo genérico «S» con el degradado de Solana.
 * NO es el logo oficial de Solana y nunca se coloca junto al logo de Coingecko.
 */
export function NetworkSeal({ size = 16 }: { size?: number }) {
  const stops = useCSSVariable([
    '--color-solana-1',
    '--color-solana-2',
    '--color-solana-3',
    '--color-solana-4',
    '--color-solana-5',
    '--color-solana-6',
  ]) as (string | undefined)[]
  const { t } = useI18n()
  const disc = useCSSVariable('--color-sello-fondo') as string | undefined
  const gradientId = `sello-solana-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <Svg accessibilityLabel={t.brand.networkSolana} height={size} viewBox="0 0 40 40" width={size}>
      <Defs>
        <LinearGradient gradientUnits="userSpaceOnUse" id={gradientId} x1="6" x2="34" y1="34" y2="6">
          {stops.map((color, index) => (
            <Stop key={index} offset={GRADIENT_OFFSETS[index]} stopColor={color ?? 'currentColor'} />
          ))}
        </LinearGradient>
      </Defs>
      <Circle cx="20" cy="20" fill={disc ?? 'transparent'} r="20" />
      <Path
        d="M27 14 C24 10, 13 10, 13 16 C13 21, 27 19, 27 24 C27 30, 16 30, 13 26"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeLinecap="round"
        strokeWidth="5"
      />
    </Svg>
  )
}
