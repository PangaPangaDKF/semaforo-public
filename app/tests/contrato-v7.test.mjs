import assert from 'node:assert/strict'
import fs from 'node:fs'
import { describe, it } from 'node:test'

import { PRESUPUESTO_REINTENTO_MS } from '../../web/core/precios.mjs'

const leer = (ruta) => fs.readFileSync(new URL(ruta, import.meta.url), 'utf8')
const api = leer('../src/features/semaforo/data-access/api.ts')
const textos = { en: leer('../src/i18n/en.ts'), es: leer('../src/i18n/es.ts') }

// Contract v7 (2026-12-11): the server no longer has any session route, so the app has no 401 «sin_sesion» path.
describe('contract v7: no dead session error in the app', () => {
  it('api.ts and both languages carry no sin_sesion code', () => {
    assert.doesNotMatch(api, /sin_sesion/)
    for (const [lang, t] of Object.entries(textos)) assert.doesNotMatch(t, /sin_sesion/, lang)
  })
})

// The provider-error text must say the real wait: the server's retry budget, which stays under the app timeout.
describe('provider error text matches the server retry budget', () => {
  it('the app timeout is above the server budget, and both languages state the budget in seconds', () => {
    const timeout = Number(/timeoutMs \?\? ([\d_]+)/.exec(api)?.[1]?.replaceAll('_', ''))
    assert.ok(Number.isFinite(timeout), 'api.ts has a default timeout')
    assert.ok(PRESUPUESTO_REINTENTO_MS + 5_000 <= timeout, 'at least 5 s of margin')
    const segundos = PRESUPUESTO_REINTENTO_MS / 1000
    for (const [lang, t] of Object.entries(textos)) {
      const cuerpo = /providerBody:\s*'([^']*)'/.exec(t)?.[1] ?? ''
      const numeros = [...cuerpo.matchAll(/(\d+)\s*(seconds|segundos)/g)].map((m) => Number(m[1]))
      assert.deepEqual(numeros, [segundos], `${lang} providerBody states ${segundos} seconds`)
    }
  })
})
