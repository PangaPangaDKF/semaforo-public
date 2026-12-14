import { useEffect } from 'react'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { GECKO_FACE, GECKO_POSE, GECKO_STATE, type GeckoArt } from '@/features/tour/gecko-art'

export type GeckoMood = 'happy' | 'wink' | 'alert' | 'think'
/** Verdict tone: the gecko is a chameleon and takes the colour of the verdict (brand guide: 4 states). */
export type GeckoTone = 'ok' | 'ojo' | 'salir' | 'gris'
/** The 5 teacher poses of the brand guide: one per feature. */
export type GeckoPoseName = keyof typeof GECKO_POSE

/** Without a tone or a pose, the mood picks the picture: a thumbs-up, the professor, or the careful yellow gecko. */
const POR_MOOD: Record<GeckoMood, GeckoArt> = {
  alert: GECKO_STATE.ojo,
  happy: GECKO_STATE.ok,
  think: GECKO_POSE.professor,
  wink: GECKO_STATE.ok,
}

/** Which picture to draw: a pose wins, then the round face, then the verdict tone, then the mood. */
export function geckoArt({
  face,
  mood = 'happy',
  pose,
  tone,
}: {
  face?: boolean
  mood?: GeckoMood
  pose?: GeckoPoseName
  tone?: GeckoTone
}): GeckoArt {
  if (pose) return GECKO_POSE[pose]
  if (face) return tone ? GECKO_FACE[tone] : GECKO_FACE.logo
  if (tone) return GECKO_STATE[tone]
  return POR_MOOD[mood]
}

/**
 * Gecko, Gecko Learn's guide, drawn with the official brand art (owner's brand guide, 2026-12-14). `size` is the
 * height; the width follows the picture. The tour guide bobs; a new colour springs, red gives a short shake.
 * Decorative: screen readers skip it (the text next to it says everything).
 */
export function GeckoMascot({
  face,
  mood = 'happy',
  pose,
  size = 64,
  still = false,
  tone,
}: {
  /** The round face (small places such as the assistant button). */
  face?: boolean
  mood?: GeckoMood
  pose?: GeckoPoseName
  size?: number
  /** Tips next to content stay still; only the tour guide bobs. */
  still?: boolean
  /** Verdict colour: green OK, yellow Watch, red Exit, grey No data. */
  tone?: GeckoTone
}) {
  const bob = useSharedValue(0)
  const scale = useSharedValue(1)
  const shake = useSharedValue(0)
  const reduceMotion = useReducedMotion()
  const art = geckoArt({ face, mood, pose, tone })

  useEffect(() => {
    if (still || reduceMotion) return
    bob.value = withRepeat(
      withSequence(
        withTiming(-3, { duration: 700, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 700, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    )
  }, [bob, still, reduceMotion])

  // A small spring when the colour changes, and a short shake for red. Nothing moves with reduced motion.
  useEffect(() => {
    if (!tone || reduceMotion) return
    scale.value = withSequence(withTiming(0.88, { duration: 90 }), withSpring(1, { damping: 7, stiffness: 180 }))
    if (tone === 'salir') {
      shake.value = withSequence(
        withTiming(-4, { duration: 50 }),
        withTiming(4, { duration: 70 }),
        withTiming(-3, { duration: 70 }),
        withTiming(3, { duration: 70 }),
        withTiming(0, { duration: 50 }),
      )
    }
  }, [tone, reduceMotion, scale, shake])

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.value }, { translateX: shake.value }, { scale: scale.value }],
  }))

  return (
    <Animated.Image
      accessibilityElementsHidden
      importantForAccessibility="no"
      resizeMode="contain"
      source={art.src}
      style={[{ height: size, width: Math.round(size * art.ratio) }, style]}
    />
  )
}
