// The pure helpers behind the W14 fixes: avatar initials that never clip, the neutral state of a
// watched wallet (the server stores a trade hash or null, never a colour) and the English default.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  estadoCarteraVigilada,
  formatCantidad,
  formatImpacto,
  inicialesToken,
  conteoAreas,
  listaNatural,
  rellenoConteo,
  motivoVeredicto,
  apilarFila,
  nivelImpacto,
  parteCompras,
  resolverPreferenciaIdioma,
  usdCompacto,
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

describe('sale quote numbers (owner photo 2026-12-14: the quote ran off the card)', () => {
  it('the estimated output keeps at most 4 decimals', () => {
    assert.equal(formatCantidad(2.026515), '2.0265')
    assert.equal(formatCantidad('2.026515'), '2.0265')
    assert.equal(formatCantidad(1234.5), '1,234.5')
    assert.equal(formatCantidad(null), '—')
    assert.equal(formatCantidad('abc'), '—')
  })
  it('the price impact keeps 2 decimals and never prints 14', () => {
    assert.equal(formatImpacto(0.29617938756226), '0.30%')
    assert.equal(formatImpacto('0.29617938756226'), '0.30%')
    assert.equal(formatImpacto(0.004), '<0.01%')
    assert.equal(formatImpacto(0), '0.00%')
    assert.equal(formatImpacto(-3.456), '3.46%')
    assert.equal(formatImpacto(undefined), '—')
  })
  it('impact warning tiers: >= 5 red, >= 2 yellow, else none', () => {
    assert.equal(nivelImpacto(0.3), null)
    assert.equal(nivelImpacto(2), 'amarillo')
    assert.equal(nivelImpacto('4.99'), 'amarillo')
    assert.equal(nivelImpacto(5), 'rojo')
    assert.equal(nivelImpacto(null), null)
  })
})

describe('dense search rows', () => {
  it('compact dollars, and unknown stays hidden (never $0)', () => {
    assert.equal(usdCompacto(324_000), '$324K')
    assert.equal(usdCompacto(1_234_567), '$1.2M')
    assert.equal(usdCompacto(3.4e9), '$3.4B')
    assert.equal(usdCompacto(512), '$512')
    assert.equal(usdCompacto(null), null)
  })
  it('buy share of the 24 h trades', () => {
    assert.equal(parteCompras(1302, 1310), 1302 / 2612)
    assert.equal(parteCompras(0, 0), null)
    assert.equal(parteCompras(null, 3), null)
  })
})

describe('«X of 6 checks OK» instead of /100 (Gemini clarity pass 2026-12-14)', () => {
  const A = (...colores) => colores.map((color, i) => ({ color, titulo: `A${i}` }))
  it('counts each colour; unknown colours are no data, never OK', () => {
    assert.deepEqual(conteoAreas(A('verde', 'verde', 'verde', 'verde', 'amarillo', 'rojo')), {
      gris: 0,
      ojo: 1,
      ok: 4,
      salir: 1,
      total: 6,
    })
    assert.deepEqual(conteoAreas(A('verde', 'verde', 'verde', 'verde', 'verde', 'verde')).ok, 6)
    assert.deepEqual(conteoAreas(A('rojo', 'rojo', 'gris', 'gris', 'amarillo', 'rojo')).ok, 0)
    assert.deepEqual(conteoAreas(A('gris', null, 'raro', 'verde')), { gris: 3, ojo: 0, ok: 1, salir: 0, total: 4 })
    assert.deepEqual(conteoAreas(null), { gris: 0, ojo: 0, ok: 0, salir: 0, total: 0 })
  })
  it('explains why: rug first, then red areas, GT cap, yellow areas, grey; nothing for green', () => {
    assert.equal(motivoVeredicto({ areas: A('verde'), global: 'verde' }), null)
    assert.deepEqual(motivoVeredicto({ areas: A('rojo', 'verde'), global: 'rojo', rugRojo: true }).tipo, 'rug')
    assert.deepEqual(motivoVeredicto({ areas: A('rojo', 'amarillo', 'rojo', 'rojo'), global: 'rojo' }), {
      n: 3,
      nombres: ['A0', 'A2', 'A3'],
      tipo: 'rojo',
    })
    assert.deepEqual(motivoVeredicto({ areas: A('verde', 'verde'), global: 'amarillo', gtBajo: true }), {
      n: 0,
      nombres: [],
      tipo: 'gt',
    })
    assert.deepEqual(
      motivoVeredicto({ areas: A('amarillo', 'verde'), global: 'amarillo', gtBajo: true }).tipo,
      'amarillo',
    )
    assert.deepEqual(motivoVeredicto({ areas: A('gris', 'gris'), global: 'gris' }).tipo, 'gris')
    assert.deepEqual(motivoVeredicto({}).tipo, 'gris')
  })
})

describe('token history rows never cut a label in half (Gemini 2026-12-14)', () => {
  it('a wide value goes under its label; short pairs stay on one line', () => {
    assert.equal(apilarFila('Holders since Oct 2024', '723,460 → 3,929,129'), true)
    assert.equal(apilarFila('Dueños desde oct 2024', '723,460 → 3,929,129'), true)
    assert.equal(apilarFila('From its all-time high', '-87.3%'), false)
    assert.equal(apilarFila('Last trade', '12 days ago'), false)
    assert.equal(apilarFila('Desde su máximo histórico', '-99.9%'), false)
    assert.equal(apilarFila(null, undefined), false)
  })
})

describe('verdict reason names every area (emulator review 2026-12-14)', () => {
  const A = (...cs) => cs.map((color, i) => ({ color, titulo: `A${i}` }))
  it('a yellow verdict names all its yellow areas, not only two', () => {
    const m = motivoVeredicto({ areas: A('amarillo', 'verde', 'amarillo', 'amarillo', 'amarillo'), global: 'amarillo' })
    assert.deepEqual(m, { n: 4, nombres: ['A0', 'A2', 'A3', 'A4'], tipo: 'amarillo' })
  })
  it('a green verdict with grey checks says which ones had no data (SOL: developer and holders)', () => {
    assert.deepEqual(motivoVeredicto({ areas: A('verde', 'gris', 'gris', 'verde'), global: 'verde' }), {
      n: 2,
      nombres: ['A1', 'A2'],
      tipo: 'verdeGris',
    })
    assert.equal(motivoVeredicto({ areas: A('verde', 'verde'), global: 'verde' }), null)
  })
})

describe('listaNatural', () => {
  it('joins names the way a person says them, in both languages', () => {
    assert.equal(listaNatural([], 'es'), '')
    assert.equal(listaNatural(['A'], 'es'), 'A')
    assert.equal(listaNatural(['El creador', 'Quién lo tiene'], 'es'), 'El creador y Quién lo tiene')
    assert.equal(listaNatural(['A', 'B', 'C'], 'en'), 'A, B and C')
  })
})

describe('rellenoConteo (v29 review: the bar must agree with «X/6 OK»)', () => {
  it('fills by the share of OK checks, more OK never fills less', () => {
    assert.equal(rellenoConteo({ ok: 5, total: 6 }), 83)
    assert.equal(rellenoConteo({ ok: 3, total: 6 }), 50)
    assert.ok(rellenoConteo({ ok: 5, total: 6 }) > rellenoConteo({ ok: 4, total: 6 }))
    assert.equal(rellenoConteo({ ok: 0, total: 0 }), null)
  })
})
