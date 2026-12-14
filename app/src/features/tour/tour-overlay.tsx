import { useStore } from '@nanostores/react'
import { usePathname, useRouter, type Href } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Modal, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path, Rect } from 'react-native-svg'
import { useCSSVariable } from 'uniwind'

import { GeckoMascot, type GeckoPoseName } from '@/features/tour/gecko-mascot'
import { hayMasTexto, posicionBurbuja } from '@/features/tour/tour-layout'
import {
  $targetsVersion,
  $tour,
  measureTourTarget,
  nextTourStep,
  prevTourStep,
  stopTour,
  TOUR_STEPS,
  type TourRect,
} from '@/features/tour/tour-store'
import { useI18n } from '@/i18n'

/** The brand pose for each tour step (brand guide 2026-12-14): the guide changes pose with the feature it shows. */
const POSE_DEL_PASO: Record<string, GeckoPoseName | undefined> = {
  alert: 'watcher',
  follow: 'watcher',
  measure: 'professor',
  profile: 'professor',
  rules: 'signer',
  search: 'researcher',
  sell: 'signer',
}

const PAD = 6
const RADIUS = 14
const TYPE_MS = 16
const CARD_GAP = 14
/** First guess of the bubble height; the real one is measured (big phone fonts make it taller: owner photo 12-12). */
const CARD_GUESS = 320
/** How long a step waits for its target (the token page loads Coingecko data first); then the card shows centred. */
const WAIT_TARGET_MS = 2500
/** Smallest bubble that still shows the title, two lines of text and the buttons. */
const MIN_SQUEEZE = 190

/** Dark layer with a rounded hole: one path, even-odd fill (no mask, works the same on Android and iOS). */
function holePath(w: number, h: number, r: TourRect | null): string {
  const outer = `M0 0H${w}V${h}H0Z`
  if (!r) return outer
  const x = Math.max(0, r.x - PAD)
  const y = Math.max(0, r.y - PAD)
  const rw = Math.min(w - x, r.width + PAD * 2)
  const rh = r.height + PAD * 2
  const k = Math.min(RADIUS, rw / 2, rh / 2)
  return (
    `${outer} M${x + k} ${y}H${x + rw - k}A${k} ${k} 0 0 1 ${x + rw} ${y + k}V${y + rh - k}` +
    `A${k} ${k} 0 0 1 ${x + rw - k} ${y + rh}H${x + k}A${k} ${k} 0 0 1 ${x} ${y + rh - k}V${y + k}` +
    `A${k} ${k} 0 0 1 ${x + k} ${y}Z`
  )
}

/**
 * The gecko guided tour (owner 2026-12-12, reference: only.meme's coach marks): it dims the app, lights the
 * piece it talks about, and speaks in a typed bubble. Touches outside the bubble do nothing (no accidental
 * close); Android Back goes one step back. Finishing or skipping marks it as seen; Settings replays it.
 */
export function TourOverlay() {
  const tour = useStore($tour)
  const { t } = useI18n()
  const win = useWindowDimensions()
  // The Modal is edge to edge (translucent bars): its real size can exceed the window on phones with a 3-button bar,
  // so the dimming layer and the bubble use the measured root size once known (Gemini review).
  const [box, setBox] = useState<{ h: number; w: number } | null>(null)
  const H = box?.h ?? win.height
  const W = box?.w ?? win.width
  const [accent] = useCSSVariable(['--color-dato-fuerte']) as (string | undefined)[]
  const [measure, setMeasure] = useState<{ key: string; rect: TourRect | null } | null>(null)
  const insets = useSafeAreaInsets()
  // Natural height of THIS step's bubble (only grows): when the bubble is squeezed to fit, its smaller measured height
  // must not be taken as natural, or it would grow back over the lit piece and loop.
  const [cardSize, setCardSize] = useState<{ h: number; step: number }>({ h: CARD_GUESS, step: -1 })
  // Sizes of the bubble's text box, per step (a new step starts unscrolled).
  const [scrollBox, setScrollBox] = useState({ content: 0, step: -1, view: 0, y: 0 })
  const updateScroll = (part: Partial<{ content: number; view: number; y: number }>) =>
    setScrollBox((b) => ({ ...(b.step === tour.index ? b : { content: 0, view: 0, y: 0 }), ...part, step: tour.index }))

  const step = TOUR_STEPS[tour.index]
  const cardHeight = cardSize.step === tour.index ? cardSize.h : CARD_GUESS
  const copy = t.tour.steps[step.id]
  const isFirst = tour.index === 0
  const isLast = tour.index === TOUR_STEPS.length - 1
  const measureKey = `${tour.index}:${W}x${H}`
  const measured = tour.active && measure?.key === measureKey
  const rect = measured ? (measure?.rect ?? null) : null

  const router = useRouter()
  const pathname = usePathname()
  const targetsVersion = useStore($targetsVersion)
  const stepPath = step.route.split('?')[0]
  const navigatedFor = useRef<{ index: number; tries: number } | null>(null)
  const movedRef = useRef(false)
  // The step that already has its spotlight: another target mounting later must not re-measure or re-scroll it.
  const measuredKeyRef = useRef<string | null>(null)

  // One clean stack per step: back to the tabs, then (next frame, so the two actions never race) open the step's
  // screen. No duplicated screens on Back/Next.
  function goTo(route: string) {
    if (router.canDismiss()) {
      router.dismissAll()
      requestAnimationFrame(() => router.navigate(route as Href))
    } else {
      router.navigate(route as Href)
    }
  }

  useEffect(() => {
    if (!tour.active) {
      navigatedFor.current = null
      measuredKeyRef.current = null
      return
    }
    if (pathname !== stepPath) {
      // First try at once; one retry 900 ms later if the screen still is not the step's (a lost tab switch).
      const prev = navigatedFor.current
      if (prev?.index !== tour.index) {
        navigatedFor.current = { index: tour.index, tries: 1 }
        movedRef.current = true
        goTo(step.route)
      }
    } else if (measuredKeyRef.current === measureKey) {
      return
    }
    let alive = true
    const retry = setTimeout(() => {
      const prev = navigatedFor.current
      if (alive && pathname !== stepPath && prev?.index === tour.index && prev.tries < 2) {
        navigatedFor.current = { index: tour.index, tries: prev.tries + 1 }
        goTo(step.route)
      }
    }, 900)
    // Small wait so a screen change, a tab switch or a keyboard closing has settled before measuring.
    const timer = setTimeout(() => {
      if (pathname !== stepPath) return
      void measureTourTarget(step.target).then((r) => {
        if (alive && r) {
          measuredKeyRef.current = measureKey
          setMeasure({ key: measureKey, rect: r })
        }
      })
    }, 140)
    // A screen that is still settling (fonts, a late row, the header) can move or grow the piece after the first
    // measure: step 6 lit only part of the «Check now» card (owner photo 2026-12-14). Measure once more and keep it.
    const settle = setTimeout(() => {
      if (pathname !== stepPath) return
      void measureTourTarget(step.target).then((r) => {
        if (!alive || !r) return
        setMeasure((m) => {
          const old = m?.key === measureKey ? m.rect : null
          const moved =
            !old ||
            Math.abs(old.y - r.y) > 2 ||
            Math.abs(old.height - r.height) > 2 ||
            Math.abs(old.width - r.width) > 2
          return moved ? { key: measureKey, rect: r } : m
        })
        measuredKeyRef.current = measureKey
      })
    }, 650)
    // Never block the user: if the target does not appear in time, the card shows centred.
    const giveUp = setTimeout(() => {
      if (alive) setMeasure((m) => (m?.key === measureKey ? m : { key: measureKey, rect: null }))
    }, WAIT_TARGET_MS)
    return () => {
      alive = false
      clearTimeout(timer)
      clearTimeout(settle)
      clearTimeout(giveUp)
      clearTimeout(retry)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour.active, tour.index, step.target, measureKey, targetsVersion, pathname, stepPath])

  // Finishing or skipping after the tour opened other screens: back to Search, never left on the demo sell screen.
  useEffect(() => {
    if (!tour.active && movedRef.current) {
      movedRef.current = false
      goTo('/')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour.active])

  // Typewriter: the text appears letter by letter; a tap (or Next) shows it all at once.
  const full = copy.body
  const typedKey = `${tour.index}:${full}`
  const [typed, setTyped] = useState<{ key: string; shown: number }>({ key: '', shown: 0 })
  const shown = typed.key === typedKey ? typed.shown : 0
  const typing = shown < full.length
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!measured) return
    timerRef.current = setInterval(() => {
      setTyped((prev) => {
        const next = Math.min((prev.key === typedKey ? prev.shown : 0) + 2, full.length)
        if (next >= full.length && timerRef.current) clearInterval(timerRef.current)
        return { key: typedKey, shown: next }
      })
    }, TYPE_MS)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [measured, typedKey, full.length])

  function finishTyping() {
    if (timerRef.current) clearInterval(timerRef.current)
    setTyped({ key: typedKey, shown: full.length })
  }

  function onPrimary() {
    if (typing) {
      finishTyping()
      return
    }
    nextTourStep()
  }

  if (!tour.active) return null

  const safeTop = Math.max(insets.top, 16) + 12
  const safeBottom = Math.max(insets.bottom, 16) + 12
  const pos = posicionBurbuja({
    cardHeight,
    gap: CARD_GAP,
    H,
    minSqueeze: MIN_SQUEEZE,
    pad: PAD,
    rect,
    safeBottom,
    safeTop,
  })
  const { squeeze } = pos
  // A piece taller than the screen allows: only its top part is lit, the bubble sits right under it.
  const lit = rect && pos.litHeight !== undefined ? { ...rect, height: pos.litHeight } : rect
  const cardPos = pos.top !== undefined ? { top: pos.top } : { bottom: pos.bottom }

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent
      onRequestClose={() => (isFirst ? undefined : prevTourStep())}
      statusBarTranslucent
      transparent
      visible
    >
      <View
        onLayout={(e) => {
          const { height, width } = e.nativeEvent.layout
          if (height > 0 && (Math.abs(height - H) > 1 || Math.abs(width - W) > 1)) setBox({ h: height, w: width })
        }}
        style={{ flex: 1 }}
      >
        <Svg height={H} pointerEvents="none" style={{ left: 0, position: 'absolute', top: 0 }} width={W}>
          <Path d={holePath(W, H, lit)} fill="rgba(5, 12, 9, 0.76)" fillRule="evenodd" />
          {measured && lit ? (
            <Rect
              fill="none"
              height={lit.height + PAD * 2}
              rx={RADIUS}
              stroke={accent ?? '#4bcc00'}
              strokeOpacity={0.9}
              strokeWidth={2}
              width={Math.min(W - Math.max(0, lit.x - PAD), lit.width + PAD * 2)}
              x={Math.max(0, lit.x - PAD)}
              y={Math.max(0, lit.y - PAD)}
            />
          ) : null}
        </Svg>

        {measured ? (
          // No `entering` animation (L-209): on the emulator, step 8's bubble stayed at opacity 0 for minutes, so its
          // «Got it» and «Skip tour» buttons were invisible and the user was trapped under the dark layer. The Modal
          // already fades in; the bubble must be visible the moment it is laid out.
          <View
            key={tour.index}
            onLayout={(e) => {
              const h = Math.ceil(e.nativeEvent.layout.height)
              const stepNow = tour.index
              setCardSize((prev) =>
                prev.step !== stepNow
                  ? { h, step: stepNow }
                  : !squeeze && Math.abs(h - prev.h) > 2
                    ? { h, step: stepNow }
                    : prev,
              )
            }}
            style={[{ left: 14, maxHeight: pos.maxHeight, position: 'absolute', right: 14 }, cardPos]}
          >
            <Pressable
              accessibilityRole="summary"
              className="gap-2 rounded-3xl border border-dato-borde bg-tarjeta-solida p-3.5"
              onPress={typing ? finishTyping : undefined}
              style={{ elevation: 8, flexShrink: 1, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 16 }}
            >
              {/* Gecko beside the step and title only; text and buttons use the full width (small phones, big fonts). */}
              <View className="flex-row items-start gap-3">
                <GeckoMascot
                  mood={step.mood}
                  pose={POSE_DEL_PASO[step.id]}
                  size={squeeze ? 40 : 54}
                  tone={POSE_DEL_PASO[step.id] ? undefined : 'ok'}
                />
                <View className="min-w-0 flex-1 gap-1">
                  <View className="flex-row items-center justify-between gap-2">
                    <Text className="font-texto-fuerte text-[10.5px] text-tinta-suave" numberOfLines={1}>
                      {t.tour.stepOf
                        .replace('{n}', String(tour.index + 1))
                        .replace('{total}', String(TOUR_STEPS.length))}
                    </Text>
                    <View className="flex-row items-center gap-1">
                      {TOUR_STEPS.map((s, i) => (
                        <View
                          className={
                            i === tour.index
                              ? 'h-1.5 w-4 rounded-full bg-dato-fuerte'
                              : 'h-1.5 w-1.5 rounded-full bg-linea'
                          }
                          key={s.id}
                        />
                      ))}
                    </View>
                  </View>
                  {squeeze ? null : <Text className="font-texto-semi text-[10.5px] text-dato">{t.tour.guideName}</Text>}
                  <Text className="font-titulo text-[17px] leading-6 text-tinta">{copy.title}</Text>
                </View>
              </View>
              <ScrollView
                bounces={false}
                onContentSizeChange={(_w, h) => updateScroll({ content: h })}
                onLayout={(e) => updateScroll({ view: e.nativeEvent.layout.height })}
                onScroll={(e) => {
                  const y = e.nativeEvent.contentOffset.y
                  if (Math.abs(scrollBox.y - y) > 4) updateScroll({ y })
                }}
                persistentScrollbar
                scrollEventThrottle={64}
                style={{ flexGrow: 0, flexShrink: 1 }}
              >
                {/* The full text sits invisible underneath so the bubble keeps its size while typing. */}
                <View>
                  <Text className="font-texto text-[13.5px] leading-5 opacity-0">{full}</Text>
                  <Text className="absolute top-0 left-0 font-texto text-[13.5px] leading-5 text-tinta-media">
                    {full.slice(0, shown)}
                  </Text>
                </View>
              </ScrollView>
              {/* The text did not fit (small phone, big font): say so, the cut was read as a bug (owner photos 5-6). */}
              {scrollBox.step === tour.index && hayMasTexto(scrollBox) ? (
                <Text className="font-texto-semi text-[11.5px] text-dato" numberOfLines={1}>
                  {t.tour.scrollMore}
                </Text>
              ) : null}
              <View className="mt-0.5 flex-row items-center justify-between gap-2">
                <Pressable
                  accessibilityRole="button"
                  className="min-h-10 justify-center"
                  hitSlop={6}
                  onPress={stopTour}
                >
                  <Text className="font-texto-semi text-xs text-tinta-suave">{t.tour.skip}</Text>
                </Pressable>
                <View className="flex-row items-center gap-2">
                  {!isFirst ? (
                    <Pressable
                      accessibilityRole="button"
                      className="min-h-10 justify-center rounded-xl border border-linea-fuerte px-3"
                      onPress={prevTourStep}
                    >
                      <Text className="font-texto-semi text-[13px] text-tinta">{t.tour.back}</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    className="min-h-10 justify-center rounded-xl bg-dato-fuerte px-3.5"
                    onPress={onPrimary}
                  >
                    <Text className="font-texto-fuerte text-[13px] text-dato-tinta">
                      {typing ? t.tour.showAll : isLast ? t.tour.done : t.tour.next}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          </View>
        ) : null}
      </View>
    </Modal>
  )
}
