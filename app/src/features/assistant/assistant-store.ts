import { atom } from 'nanostores'

import type { GeckoTokenContext } from '@/features/assistant/gecko-kb'

/** Whether the Gecko assistant sheet is open. */
export const $assistantOpen = atom(false)

/**
 * The token page the user is looking at (set by the project screen from the SERVER's report, cleared when it
 * closes), so the Gecko can explain that verdict in plain words. null on every other screen.
 */
export const $assistantToken = atom<GeckoTokenContext | null>(null)

/** True while the sheet shows the research agent for the open token (contract v9). Reset when the sheet closes. */
export const $assistantResearch = atom(false)

export function openAssistant() {
  $assistantOpen.set(true)
}

/** Opens the sheet and starts researching the token page the user is on. */
export function openResearch() {
  $assistantResearch.set(true)
  $assistantOpen.set(true)
}

export function startResearch() {
  $assistantResearch.set(true)
}

export function closeAssistant() {
  $assistantOpen.set(false)
  $assistantResearch.set(false)
}

export function setAssistantToken(ctx: GeckoTokenContext | null) {
  $assistantToken.set(ctx)
}

/** Clears the token only if it is still this page's (another page may already have written its own). */
export function clearAssistantToken(mint: string) {
  if ($assistantToken.get()?.mint === mint) $assistantToken.set(null)
}
