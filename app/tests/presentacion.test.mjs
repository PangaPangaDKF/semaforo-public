// The pure helpers behind the W14 fixes: avatar initials that never clip, the neutral state of a
// watched wallet (the server stores a trade hash or null, never a colour) and the English default.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  estadoCarteraVigilada,
  inicialesToken,
  resolverPreferenciaIdioma,
} from '../src/features/semaforo/util/presentacion.mjs'

describe('inicialesToken', () => {
  it('uses one letter for 1-3 character symbols and two otherwise', () => {
    assert.equal(inicialesToken('JUP'), 'J')
    assert.equal(inicialesToken('BONK'), 'BO')
    assert.equal(inicialesToken('S'), 'S')
    assert.equal(inicialesToken('SOL'), 'S')
    assert.equal(inicialesToken('USDC'), 'US')
  })

  it('falls back to the name and then to ?', () => {
    assert.equal(inicialesToken('', 'Jupiter'), 'JU')
    assert.equal(inicialesToken(null, 'Bonk'), 'BO')
    assert.equal(inicialesToken('', ''), '?')
    assert.equal(inicialesToken(undefined, undefined), '?')
    assert.equal(inicialesToken('   '), '?')
  })

  it('is uppercase and keeps only letters and digits, so it never clips', () => {
    assert.equal(inicialesToken(' jup '), 'J')
    assert.equal(inicialesToken('$BONK'), 'BO')
    assert.equal(inicialesToken('🐕'), '?')
    assert.equal(inicialesToken('12'), '1')
  })
})

describe('estadoCarteraVigilada', () => {
  const hash = '5KtPn3nQ8kRZ1aBcDeFgHiJkLmNoPqRsTuVwXyZ1234567890abc'

  it('a hash means a trade was seen', () => {
    assert.equal(estadoCarteraVigilada(hash), 'vio_operacion')
  })

  it('null, undefined or empty means no recent trades', () => {
    assert.equal(estadoCarteraVigilada(null), 'sin_operaciones')
    assert.equal(estadoCarteraVigilada(undefined), 'sin_operaciones')
    assert.equal(estadoCarteraVigilada(''), 'sin_operaciones')
    assert.equal(estadoCarteraVigilada('   '), 'sin_operaciones')
  })

  it('never turns a colour into a trade', () => {
    for (const color of ['green', 'yellow', 'red', 'grey', 'verde', 'amarillo', 'rojo', 'gris']) {
      assert.equal(estadoCarteraVigilada(color), 'sin_operaciones')
    }
  })

  it('only returns the two neutral states, never a colour', () => {
    for (const value of [hash, null, 'red', 42, {}]) {
      assert.ok(['vio_operacion', 'sin_operaciones'].includes(estadoCarteraVigilada(value)))
    }
  })
})

describe('resolverPreferenciaIdioma', () => {
  it('defaults to English when nothing (or an unknown value) was saved', () => {
    assert.equal(resolverPreferenciaIdioma(undefined), 'en')
    assert.equal(resolverPreferenciaIdioma(null), 'en')
    assert.equal(resolverPreferenciaIdioma(''), 'en')
    assert.equal(resolverPreferenciaIdioma('fr'), 'en')
  })

  it('an old saved "auto" no longer follows a Spanish phone: it becomes English', () => {
    assert.equal(resolverPreferenciaIdioma('auto'), 'en')
  })

  it('respects an explicit choice', () => {
    assert.equal(resolverPreferenciaIdioma('en'), 'en')
    assert.equal(resolverPreferenciaIdioma('es'), 'es')
  })
})
