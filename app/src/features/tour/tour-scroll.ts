import { createContext } from 'react'

/** The page scroller a <TourTarget> sits in, so the gecko can bring a piece below the fold into view. */
export interface TourScroller {
  scrollBy(dy: number): void
}

export const TourScrollContext = createContext<TourScroller | null>(null)
