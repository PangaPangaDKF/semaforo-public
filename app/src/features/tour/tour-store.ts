import { atom } from 'nanostores'

import { hasSeenTour, setTourSeen } from '@/features/semaforo/data-access/semaforo-store'
import type { GeckoMood } from '@/features/tour/gecko-mascot'

export interface TourRect {
  x: number
  y: number
  width: number
  height: number
}

export type TourStepId = 'search' | 'verdict' | 'measure' | 'profile' | 'follow' | 'alert' | 'rules' | 'sell'

/** A real, stable token for the demo steps (Jupiter); the tour only looks, it never buys, follows or signs. */
export const TOUR_DEMO_MINT = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN'

/**
 * The natural path (owner 2026-12-12, Gemini review; 2026-12-13 + «What does it measure?» and My rules): search a
 * token -> read its verdict -> learn what a bar measures -> switch profile -> watch it / follow its wallets -> check
 * alerts -> your 8 rules -> sell. `route` is the screen the step lives on: the overlay
 * opens it and waits for the <TourTarget id> to appear (the token page loads its data first).
 */
export const TOUR_STEPS: readonly { id: TourStepId; target: string; mood: GeckoMood; route: string }[] = [
  { id: 'search', mood: 'happy', route: '/', target: 'search' },
  { id: 'verdict', mood: 'think', route: `/proyecto/${TOUR_DEMO_MINT}`, target: 'project-health' },
  { id: 'measure', mood: 'wink', route: `/proyecto/${TOUR_DEMO_MINT}`, target: 'project-measure' },
  { id: 'profile', mood: 'think', route: `/proyecto/${TOUR_DEMO_MINT}`, target: 'project-profile' },
  { id: 'follow', mood: 'happy', route: `/proyecto/${TOUR_DEMO_MINT}`, target: 'project-follow' },
  { id: 'alert', mood: 'alert', route: '/watch', target: 'watch-check-now' },
  { id: 'rules', mood: 'think', route: '/rules', target: 'rules-first' },
  { id: 'sell', mood: 'wink', route: `/vender/${TOUR_DEMO_MINT}?symbol=JUP`, target: 'sell-quote-area' },
]

export const $tour = atom<{ active: boolean; index: number }>({ active: false, index: 0 })

const targets = new Map<string, () => Promise<TourRect | null>>()

/** Bumps each time a target appears, so the overlay measures again as soon as a new screen has drawn it. */
export const $targetsVersion = atom(0)

export function registerTourTarget(id: string, measure: () => Promise<TourRect | null>): () => void {
  targets.set(id, measure)
  $targetsVersion.set($targetsVersion.get() + 1)
  return () => {
    if (targets.get(id) === measure) targets.delete(id)
  }
}

export async function measureTourTarget(id: string): Promise<TourRect | null> {
  const measure = targets.get(id)
  return measure ? measure() : null
}

export function startTour() {
  $tour.set({ active: true, index: 0 })
}

/** Finishing or skipping both count as «seen» (only Settings brings it back). */
export function stopTour() {
  setTourSeen(true)
  $tour.set({ active: false, index: 0 })
}

export function nextTourStep() {
  const { index } = $tour.get()
  if (index >= TOUR_STEPS.length - 1) stopTour()
  else $tour.set({ active: true, index: index + 1 })
}

export function prevTourStep() {
  const { index } = $tour.get()
  if (index > 0) $tour.set({ active: true, index: index - 1 })
}

export function shouldAutoStartTour(): boolean {
  return !hasSeenTour() && !$tour.get().active
}

export function replayTour() {
  setTourSeen(false)
  startTour()
}
