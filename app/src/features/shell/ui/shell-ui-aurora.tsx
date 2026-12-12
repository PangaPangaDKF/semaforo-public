import { memo, useCallback, useId, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Defs, Ellipse, LinearGradient, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg'
import { useCSSVariable } from 'uniwind'

import { splitAlpha } from '@/features/shell/ui/svg-color'

/**
 * La Aurora (docs/MARCA.md §10.1): cuadrícula fina de 22 px y tres brillos
 * (verde Coingecko a la izquierda, morado→cian Solana a la derecha y un cian
 * suave abajo). Cubre TODA la altura de la pantalla y se dibuja una sola vez:
 * nada se anima por fotograma.
 *
 * Dueño 2026-12-07: «faltó toda la app hasta abajo, exactamente antes de los
 * botones, los colores boreales». Por eso, además de los brillos de arriba, hay
 * dos BANDAS lineales en los bordes (misma fuerza de arriba hasta abajo: verde a
 * la izquierda, cian a la derecha) y un brillo en cada esquina inferior, justo
 * encima de la barra de pestañas. La altura se mide con onLayout: la pantalla
 * termina donde empiezan los botones, así que «abajo» es exactamente ahí.
 */

export type AuroraVariante = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

type Glow = readonly [x: number, y: number, rx: number, ry: number]

/** Anclas de §10.1 (ajustadas a los bordes) en fracciones del ancho y alto. */
const VARIANTES: Record<AuroraVariante, { verde: Glow; morado: Glow; cian: Glow }> = {
  1: { verde: [0.06, 0, 0.35, 0.95], morado: [0.96, 0.03, 0.37, 0.92], cian: [0.5, 1.04, 0.45, 0.3] },
  2: { verde: [0, 0.07, 0.33, 0.95], morado: [1, 0, 0.37, 0.92], cian: [0.28, 1.02, 0.45, 0.3] },
  3: { verde: [0.12, 0.01, 0.35, 0.95], morado: [0.9, 0.09, 0.34, 0.92], cian: [0.72, 1.04, 0.45, 0.3] },
  4: { verde: [0.03, 0.12, 0.31, 0.95], morado: [0.98, 0.04, 0.37, 0.92], cian: [0.4, 1.06, 0.45, 0.3] },
  5: { verde: [0.09, 0.04, 0.35, 0.95], morado: [0.94, 0, 0.4, 0.92], cian: [0.62, 1.03, 0.45, 0.3] },
  6: { verde: [0.02, 0.02, 0.35, 0.95], morado: [1, 0.1, 0.35, 0.92], cian: [0.5, 1, 0.45, 0.3] },
  7: { verde: [0.1, 0, 0.35, 0.95], morado: [0.92, 0.05, 0.37, 0.92], cian: [0.35, 1, 0.4, 0.3] },
  8: { verde: [0.04, 0, 0.29, 0.95], morado: [0.98, 0.06, 0.3, 0.92], cian: [0.5, 1, 0.4, 0.3] },
}

const GRID_CELL = 22
/** Ancho de las bandas laterales y del tramo fuerte (maqueta-pestanas.html `.aurora.alto`). */
const BANDA = 118
const BANDA_FUERTE = 44 / BANDA
const ESQUINA_RX = 170
const ESQUINA_RY = 150
/** Alto de la barra de pestañas sin el margen del sistema: línea de 2 px + 62 px (shell-ui-tab-bar.tsx). */
export const ALTO_BARRA = 64

export const AuroraFondo = memo(function AuroraFondo({ variante = 1 }: { variante?: AuroraVariante }) {
  const ventana = useWindowDimensions()
  const [medida, setMedida] = useState<{ height: number; width: number } | null>(null)
  const alMedir = useCallback((e: LayoutChangeEvent) => {
    const { height: h, width: w } = e.nativeEvent.layout
    setMedida((prev) => (prev && prev.height === h && prev.width === w ? prev : { height: h, width: w }))
  }, [])
  const insets = useSafeAreaInsets()
  const height = medida?.height ?? ventana.height
  /** «Exactamente antes de los botones»: el borde de arriba de la barra de pestañas. */
  const antesDeBotones = Math.max(0, height - ALTO_BARRA - insets.bottom)
  const width = medida?.width ?? ventana.width
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [fondo, rejilla, verde, verdeFin, morado, moradoFin, cian, bandaVerde, bandaCian, esquinaVerde, esquinaCian] =
    useCSSVariable([
      '--color-fondo',
      '--color-aurora-rejilla',
      '--color-aurora-verde',
      '--color-aurora-verde-fin',
      '--color-aurora-morado',
      '--color-aurora-morado-fin',
      '--color-aurora-cian',
      '--color-aurora-banda-verde',
      '--color-aurora-banda-cian',
      '--color-aurora-esquina-verde',
      '--color-aurora-esquina-cian',
    ]) as (string | undefined)[]

  const v = VARIANTES[variante] ?? VARIANTES[1]
  const gridId = `rejilla-${uid}`
  const verdeId = `aurora-verde-${uid}`
  const moradoId = `aurora-morado-${uid}`
  const cianId = `aurora-cian-${uid}`
  const bandaVerdeId = `aurora-banda-verde-${uid}`
  const bandaCianId = `aurora-banda-cian-${uid}`
  const esquinaVerdeId = `aurora-esquina-verde-${uid}`
  const esquinaCianId = `aurora-esquina-cian-${uid}`

  const verdeCentro = splitAlpha(verde, 'currentColor')
  const verdeMedio = splitAlpha(verdeFin, 'currentColor')
  const moradoCentro = splitAlpha(morado, 'currentColor')
  const moradoMedio = splitAlpha(moradoFin, 'currentColor')
  const cianCentro = splitAlpha(cian, 'currentColor')
  const rejillaColor = splitAlpha(rejilla, 'currentColor')
  const bandaV = splitAlpha(bandaVerde, 'currentColor')
  const bandaC = splitAlpha(bandaCian, 'currentColor')
  const esquinaV = splitAlpha(esquinaVerde, 'currentColor')
  const esquinaC = splitAlpha(esquinaCian, 'currentColor')

  return (
    <View onLayout={alMedir} pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg
        accessibilityElementsHidden
        height={height}
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
        width={width}
      >
        <Defs>
          <Pattern height={GRID_CELL} id={gridId} patternUnits="userSpaceOnUse" width={GRID_CELL}>
            <Rect fill={rejillaColor.color} fillOpacity={rejillaColor.opacity} height={1} width={GRID_CELL} />
            <Rect fill={rejillaColor.color} fillOpacity={rejillaColor.opacity} height={GRID_CELL} width={1} />
          </Pattern>
          <RadialGradient id={verdeId}>
            <Stop offset="0" stopColor={verdeCentro.color} stopOpacity={verdeCentro.opacity} />
            <Stop offset="0.45" stopColor={verdeMedio.color} stopOpacity={verdeMedio.opacity} />
            <Stop offset="0.72" stopColor={verdeCentro.color} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={moradoId}>
            <Stop offset="0" stopColor={moradoCentro.color} stopOpacity={moradoCentro.opacity} />
            <Stop offset="0.48" stopColor={moradoMedio.color} stopOpacity={moradoMedio.opacity} />
            <Stop offset="0.74" stopColor={moradoCentro.color} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={cianId}>
            <Stop offset="0" stopColor={cianCentro.color} stopOpacity={cianCentro.opacity} />
            <Stop offset="0.7" stopColor={cianCentro.color} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id={bandaVerdeId} x1="0" x2="1" y1="0" y2="0">
            <Stop offset="0" stopColor={bandaV.color} stopOpacity={bandaV.opacity} />
            <Stop offset={BANDA_FUERTE} stopColor={verdeMedio.color} stopOpacity={verdeMedio.opacity} />
            <Stop offset="1" stopColor={bandaV.color} stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id={bandaCianId} x1="1" x2="0" y1="0" y2="0">
            <Stop offset="0" stopColor={bandaC.color} stopOpacity={bandaC.opacity} />
            <Stop offset={30 / BANDA} stopColor={bandaC.color} stopOpacity={bandaC.opacity} />
            <Stop offset="1" stopColor={bandaC.color} stopOpacity={0} />
          </LinearGradient>
          <RadialGradient id={esquinaVerdeId}>
            <Stop offset="0" stopColor={esquinaV.color} stopOpacity={esquinaV.opacity} />
            <Stop offset="0.45" stopColor={verdeMedio.color} stopOpacity={verdeMedio.opacity} />
            <Stop offset="0.72" stopColor={esquinaV.color} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={esquinaCianId}>
            <Stop offset="0" stopColor={esquinaC.color} stopOpacity={esquinaC.opacity} />
            <Stop offset="0.45" stopColor={bandaC.color} stopOpacity={bandaC.opacity} />
            <Stop offset="0.72" stopColor={esquinaC.color} stopOpacity={0} />
          </RadialGradient>
        </Defs>

        <Rect fill={fondo} height={height} width={width} />
        <Rect fill={`url(#${gridId})`} height={height} width={width} />

        <Ellipse
          cx={v.verde[0] * width}
          cy={v.verde[1] * height}
          fill={`url(#${verdeId})`}
          rx={v.verde[2] * width}
          ry={v.verde[3] * height}
        />
        <Ellipse
          cx={v.morado[0] * width}
          cy={v.morado[1] * height}
          fill={`url(#${moradoId})`}
          rx={v.morado[2] * width}
          ry={v.morado[3] * height}
        />
        <Ellipse
          cx={v.cian[0] * width}
          cy={v.cian[1] * height}
          fill={`url(#${cianId})`}
          rx={v.cian[2] * width}
          ry={v.cian[3] * height}
        />

        {/* Bandas de arriba hasta abajo y brillos justo antes de los botones. */}
        <Rect fill={`url(#${bandaVerdeId})`} height={height} width={BANDA} x={0} y={0} />
        <Rect fill={`url(#${bandaCianId})`} height={height} width={BANDA} x={width - BANDA} y={0} />
        <Ellipse cx={0} cy={antesDeBotones} fill={`url(#${esquinaVerdeId})`} rx={ESQUINA_RX} ry={ESQUINA_RY} />
        <Ellipse cx={width} cy={antesDeBotones} fill={`url(#${esquinaCianId})`} rx={ESQUINA_RX} ry={ESQUINA_RY} />
      </Svg>
    </View>
  )
})
