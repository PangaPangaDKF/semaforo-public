import { atom } from 'nanostores'

import type { GeckoTokenContext } from '@/features/assistant/gecko-kb'

/** Whether the Gecko assistant sheet is open. */
export const $assistantOpen = atom(false)

/**
 * The token page the user is looking at (set by the project screen from the SERVER's report, cleared when it
 * closes), so the Gecko can explain that verdict in plain words. null on every other screen.
 */
export const $assistantToken = atom<GeckoTokenContext | null>(null)

export function openAssistant() {
  $assistantOpen.set(true)
}

export function closeAssistant() {
  $assistantOpen.set(false)
}

export function setAssistantToken(ctx: GeckoTokenContext | null) {
  $assistantToken.set(ctx)
}
