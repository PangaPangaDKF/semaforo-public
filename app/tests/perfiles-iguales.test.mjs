import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { PERFILES } from '../../web/core/semaforo.mjs'
import { PROFILE_NUMBER_KEYS, PROFILE_PRESETS } from '../src/features/semaforo/util/semaforo-core.mjs'

describe('PROFILE_PRESETS matches server PERFILES source of truth', () => {
  it('defines the exact same preset IDs and 8 threshold keys as web/core/semaforo.mjs', () => {
    assert.equal(PROFILE_NUMBER_KEYS.length, 8)
    assert.deepEqual(Object.keys(PROFILE_PRESETS).sort(), Object.keys(PERFILES).sort())

    for (const [profileId, serverProfile] of Object.entries(PERFILES)) {
      const expectedEight = Object.fromEntries(PROFILE_NUMBER_KEYS.map((key) => [key, serverProfile[key]]))
      const appEight = { ...PROFILE_PRESETS[profileId] }
      assert.deepEqual(appEight, expectedEight, `profile "${profileId}" numbers must match web/core/semaforo.mjs`)
    }
  })
})
