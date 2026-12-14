// L-209 (emulator, APK v28, 2026-12-14): the tour bubble of step 8 stayed at opacity 0 for minutes — Android's log
// said «Skipping invisible child» at its exact bounds — because its Reanimated `entering` animation never finished.
// Its «Got it» and «Skip tour» buttons live inside it, so the user was trapped under the dark layer. The bubble must
// be visible the moment it is laid out: no entering/exiting layout animation on it (the Modal already fades in).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

const src = readFileSync(new URL('../src/features/tour/tour-overlay.tsx', import.meta.url), 'utf8')

describe('tour bubble (L-209)', () => {
  it('has no layout animation that could leave it invisible', () => {
    assert.doesNotMatch(src, /\bentering=\{/)
    assert.doesNotMatch(src, /\bexiting=\{/)
  })
  it('still holds the buttons that end the tour', () => {
    assert.match(src, /onPress=\{stopTour\}/)
    assert.match(src, /onPress=\{onPrimary\}/)
  })
})
