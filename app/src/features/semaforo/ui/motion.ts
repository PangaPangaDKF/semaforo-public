import { useEffect } from 'react'
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

/**
 * Movimiento de Semáforo (UI v7, L-186): IDEAS de anime.js, sin la librería.
 * - Resorte perceptual: anime.js describe un resorte con «rebote» y «duración percibida»; Reanimated 4 acepta lo
 *   mismo como `{ duration, dampingRatio }` (dampingRatio < 1 = rebote).
 * - Escalonado: `stagger(65)` de anime.js = cada barra empieza 65 ms después de la anterior.
 * - Con «reducir movimiento» del teléfono: nada se mueve; el estado final aparece directo.
 * - El fondo Aurora NUNCA se anima (docs/MARCA.md §10.5).
 */
export const MOTION = {
  /** Al apretar: rápido y sin rebote, para que el dedo sienta respuesta inmediata. */
  pressIn: { duration: 90, easing: Easing.out(Easing.quad) },
  /** Al soltar: resorte corto con un rebote pequeño (≈ anime.js spring({ bounce: .35, duration: 380 })). */
  release: { dampingRatio: 0.55, duration: 380 },
  /** Barras de vida: se llenan de izquierda a derecha y frenan al final. */
  fill: { duration: 560, easing: Easing.out(Easing.cubic) },
  /** Ficha del veredicto: aparece sin rebote visible. */
  entrance: { dampingRatio: 0.8, duration: 420 },
  stagger: 65,
} as const

/** Retraso de la barra `index` en un escalonado; se corta en `max` para que una lista larga no espere de más. */
export function staggerDelay(index: number, step: number = MOTION.stagger, max = 8): number {
  return Math.max(0, Math.min(index, max)) * step
}

/**
 * Respuesta al toque de un botón: baja a `scaleTo` y se aclara un poco al apretar; vuelve con un resorte al soltar.
 * Con «reducir movimiento» solo cambia la opacidad, sin escala ni resorte.
 */
export function usePressMotion(scaleTo = 0.97) {
  const reduced = useReducedMotion()
  const pressed = useSharedValue(0)

  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, 1 - pressed.value * 0.12),
    transform: reduced ? [] : [{ scale: 1 - pressed.value * (1 - scaleTo) }],
  }))

  return {
    onPressIn() {
      pressed.value = reduced ? 1 : withTiming(1, MOTION.pressIn)
    },
    onPressOut() {
      pressed.value = reduced ? 0 : withSpring(0, MOTION.release)
    },
    style,
  }
}

/**
 * Entrada suave (opacidad + escala 0.92 → 1) que se repite cuando cambia `trigger` (por ejemplo, el color del
 * veredicto). Con «reducir movimiento» el elemento aparece ya quieto.
 */
export function useEntrance(trigger: string) {
  const reduced = useReducedMotion()
  const shown = useSharedValue(reduced ? 1 : 0)

  useEffect(() => {
    if (reduced) {
      shown.value = 1
      return
    }
    shown.value = 0
    shown.value = withSpring(1, MOTION.entrance)
  }, [reduced, shown, trigger])

  return useAnimatedStyle(() => ({
    opacity: Math.min(1, shown.value),
    transform: reduced ? [] : [{ scale: 0.92 + shown.value * 0.08 }],
  }))
}

/** Ancho animado (0 → `pct` %) para una barra, con retraso de escalonado. Sin movimiento si se pidió reducirlo. */
export function useFillWidth(pct: number, delay = 0) {
  const reduced = useReducedMotion()
  const width = useSharedValue(reduced ? pct : 0)

  useEffect(() => {
    width.value = reduced ? pct : withDelay(delay, withTiming(pct, MOTION.fill))
  }, [delay, pct, reduced, width])

  return useAnimatedStyle(() => ({ width: `${width.value}%` }))
}
