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
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg'

export type GeckoMood = 'happy' | 'wink' | 'alert' | 'think'
/** Verdict tone: the gecko is a chameleon and takes the colour of the verdict (Gemini palette, 2026-12-13). */
export type GeckoTone = 'ok' | 'ojo' | 'salir' | 'gris'

interface Paleta {
  body: string
  dark: string
  belly: string
}

const CLASICO: Paleta = { belly: '#D9F7A6', body: '#5BC236', dark: '#3C8A1F' }
const TONOS: Record<GeckoTone, Paleta> = {
  gris: { belly: '#CBD5E1', body: '#94A3B8', dark: '#334155' },
  ojo: { belly: '#FEF08A', body: '#FACC15', dark: '#713F12' },
  ok: { belly: '#86EFAC', body: '#22C55E', dark: '#14532D' },
  salir: { belly: '#FCA5A5', body: '#EF4444', dark: '#7F1D1D' },
}
const EYE = '#FFD43B'
const INK = '#10231A'
const CHEEK = '#FF8FA8'

/**
 * Gecko, Gecko Learn's guide: a small hand-drawn SVG (no image file, no new package). Gold gecko eyes with slit
 * pupils, sticky toe pads and a curled tail; the mood changes eyes and mouth per tour step. It bobs gently.
 */
export function GeckoMascot({
  mood = 'happy',
  size = 64,
  still = false,
  tone,
}: {
  mood?: GeckoMood
  size?: number
  /** Tips next to content stay still; only the tour guide bobs. */
  still?: boolean
  /** Verdict colour; without it the gecko keeps its classic green. */
  tone?: GeckoTone
}) {
  const bob = useSharedValue(0)
  const scale = useSharedValue(1)
  const shake = useSharedValue(0)
  const reduceMotion = useReducedMotion()
  const { belly: BELLY, body: BODY, dark: BODY_DARK } = tone ? TONOS[tone] : CLASICO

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
    <Animated.View style={[{ height: size, width: size }, style]}>
      <Svg height={size} viewBox="0 0 100 100" width={size}>
        {/* tail */}
        <Path
          d="M68 82 C88 86 97 70 88 62 C82 57 74 62 79 68"
          fill="none"
          stroke={BODY_DARK}
          strokeLinecap="round"
          strokeWidth={7}
        />
        {/* back feet with toe pads */}
        <Foot body={BODY} dark={BODY_DARK} x={31} y={90} />
        <Foot body={BODY} dark={BODY_DARK} x={69} y={90} />
        {/* body and belly */}
        <Ellipse cx={50} cy={76} fill={BODY} rx={21} ry={15} />
        <Ellipse cx={50} cy={79} fill={BELLY} rx={11} ry={9} />
        {/* front arms */}
        <Ellipse cx={31} cy={71} fill={BODY} rx={5} ry={8} transform="rotate(30 31 71)" />
        <Ellipse cx={69} cy={71} fill={BODY} rx={5} ry={8} transform="rotate(-30 69 71)" />
        {/* head */}
        <Ellipse cx={50} cy={45} fill={BODY} rx={33} ry={25} />
        <Circle cx={40} cy={25} fill={BODY_DARK} opacity={0.55} r={2.4} />
        <Circle cx={58} cy={23} fill={BODY_DARK} opacity={0.55} r={2} />
        <Circle cx={66} cy={31} fill={BODY_DARK} opacity={0.55} r={1.7} />
        <Circle cx={33} cy={33} fill={BODY_DARK} opacity={0.55} r={1.5} />
        {/* eyes */}
        <Eye body={BODY} cx={32} cy={38} dark={BODY_DARK} mood={mood} side="left" />
        <Eye body={BODY} cx={68} cy={38} dark={BODY_DARK} mood={mood} side="right" />
        {/* cheeks and nostrils */}
        <Ellipse cx={25} cy={53} fill={CHEEK} opacity={0.7} rx={4.5} ry={2.8} />
        <Ellipse cx={75} cy={53} fill={CHEEK} opacity={0.7} rx={4.5} ry={2.8} />
        <Circle cx={46} cy={48} fill={INK} opacity={0.6} r={1} />
        <Circle cx={54} cy={48} fill={INK} opacity={0.6} r={1} />
        <Mouth mood={mood} />
      </Svg>
    </Animated.View>
  )
}

function Foot({ body: BODY, dark: BODY_DARK, x, y }: { body: string; dark: string; x: number; y: number }) {
  return (
    <G>
      <Ellipse cx={x} cy={y - 3} fill={BODY} rx={6} ry={5} />
      <Circle cx={x - 5} cy={y + 1} fill={BODY_DARK} r={2.6} />
      <Circle cx={x} cy={y + 2.5} fill={BODY_DARK} r={2.6} />
      <Circle cx={x + 5} cy={y + 1} fill={BODY_DARK} r={2.6} />
    </G>
  )
}

function Eye({
  body: BODY,
  cx,
  cy,
  dark: BODY_DARK,
  mood,
  side,
}: {
  body: string
  cx: number
  cy: number
  dark: string
  mood: GeckoMood
  side: 'left' | 'right'
}) {
  if (mood === 'wink' && side === 'right') {
    return (
      <G>
        <Circle cx={cx} cy={cy} fill={BODY} r={12} />
        <Path
          d={`M${cx - 7} ${cy + 1} Q${cx} ${cy - 6} ${cx + 7} ${cy + 1}`}
          fill="none"
          stroke={INK}
          strokeLinecap="round"
          strokeWidth={2.6}
        />
      </G>
    )
  }
  const pupilRx = mood === 'alert' ? 3.6 : 2.4
  const pupilRy = mood === 'alert' ? 5.5 : 7.5
  const lookX = mood === 'think' ? 2.5 : 0
  const lookY = mood === 'think' ? -2 : 0
  return (
    <G>
      <Circle cx={cx} cy={cy} fill={BODY} r={12.5} />
      <Circle cx={cx} cy={cy} fill={EYE} r={9.5} stroke={BODY_DARK} strokeWidth={1.2} />
      <Ellipse cx={cx + lookX} cy={cy + lookY} fill={INK} rx={pupilRx} ry={pupilRy} />
      <Circle cx={cx + 3 + lookX / 2} cy={cy - 4} fill="#FFFFFF" r={2.2} />
    </G>
  )
}

function Mouth({ mood }: { mood: GeckoMood }) {
  if (mood === 'alert') return <Ellipse cx={50} cy={58} fill={INK} rx={3.2} ry={3.8} />
  if (mood === 'think') {
    return <Path d="M42 58 Q50 60 58 55" fill="none" stroke={INK} strokeLinecap="round" strokeWidth={2.4} />
  }
  return <Path d="M37 54 Q50 65 63 54" fill="none" stroke={INK} strokeLinecap="round" strokeWidth={2.6} />
}
