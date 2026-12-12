import { atom } from 'nanostores'

import { hasSeenTour, setTourSeen } from '@/features/semaforo/data-access/semaforo-store'
import type { GeckoMood } from '@/features/tour/gecko-mascot'

export interface TourRect {
  x: number
  y: number
  width: number
  height: number
}

export type TourStepId = 'search' | 'trending' | 'watch' | 'rules' | 'carteras' | 'settings'

/** Steps in order: the target is a <TourTarget id> on screen (the four tabs are always visible). */
export const TOUR_STEPS: readonly { id: TourStepId; target: string; mood: GeckoMood }[] = [
  { id: 'search', mood: 'happy', target: 'search' },
  { id: 'trending', mood: 'think', target: 'trending' },
  { id: 'watch', mood: 'alert', target: 'tab-watch' },
  { id: 'rules', mood: 'think', target: 'tab-rules' },
  { id: 'carteras', mood: 'happy', target: 'tab-carteras' },
  { id: 'settings', mood: 'wink', target: 'tab-settings' },
]

export const $tour = atom<{ active: boolean; index: number }>({ active: false, index: 0 })

const targets = new Map<string, () => Promise<TourRect | null>>()

export function registerTourTarget(id: string, measure: () => Promise<TourRect | null>): () => void {
  targets.set(id, measure)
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
