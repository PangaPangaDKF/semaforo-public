// Crypto dictionary (owner 2026-12-15): the lessons of the learning path as an A–Z list with a search box.
// One source of content (glossary-data.mjs); this file only checks the order, the two groups and the search.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  buscarTerminos,
  esDeLaApp,
  leccionesDeLaApp,
  normalizar,
  porLetra,
  terminosCripto,
} from '../src/features/glossary/diccionario.mjs'
import { EXTRA } from '../src/features/glossary/diccionario-extra.mjs'
import { GLOSARIO, leccion } from '../src/features/glossary/glossary-data.mjs'
import { progresoRuta } from '../src/features/glossary/ruta.mjs'

const LANGS = ['en', 'es']
const TOTAL = GLOSARIO.length + EXTRA.length
const ADVICE = /\b(buy now|sell now|you should (buy|sell)|guaranteed|garantizad[oa]|compra ya|vende ya|to the moon)\b/i

describe('crypto dictionary', () => {
  it('every lesson and short term is in exactly one group: crypto terms or lessons about the app', () => {
    for (const lang of LANGS) {
      const cripto = terminosCripto(lang).map((g) => g.id)
      const app = leccionesDeLaApp(lang).map((g) => g.id)
      assert.equal(cripto.length + app.length, TOTAL)
      assert.equal(new Set([...cripto, ...app]).size, TOTAL)
      assert.ok(cripto.every((id) => !esDeLaApp(id)))
      assert.ok(app.every((id) => esDeLaApp(id)))
    }
    assert.ok(terminosCripto('en').some((g) => g.id === 'rugpull'))
    assert.ok(leccionesDeLaApp('en').some((g) => g.id === 'feature_watch'))
    assert.ok(leccionesDeLaApp('en').some((g) => g.id === 'gecko_chameleon'))
    assert.ok(leccionesDeLaApp('en').every((g) => g.tipo === 'leccion'))
  })

  it('short terms: complete in both languages, translated, unique, and never a lesson', () => {
    assert.ok(EXTRA.length >= 30, 'the dictionary adds at least 30 terms beyond the lessons')
    const ids = EXTRA.map((x) => x.id)
    assert.equal(new Set(ids).size, ids.length)
    for (const x of EXTRA) {
      assert.match(x.id, /^x_[a-z0-9_]+$/, `${x.id} id`)
      assert.equal(leccion(x.id), null, `${x.id} collides with a lesson`)
      for (const l of LANGS) {
        assert.ok(x.term[l]?.trim().length > 0, `${x.id}.term.${l} is empty`)
        assert.ok(x.def[l]?.trim().length >= 40, `${x.id}.def.${l} is too short to define anything`)
        assert.ok(x.def[l].length <= 260, `${x.id}.def.${l} is too long for a list row`)
        assert.doesNotMatch(x.def[l], ADVICE, `${x.id}.def.${l} reads as advice`)
      }
      assert.notEqual(x.def.en, x.def.es, `${x.id}.def is not translated`)
      assert.ok(Array.isArray(x.kw) && x.kw.length > 0, `${x.id} has no keywords`)
      assert.ok(x.ver === null || leccion(x.ver), `${x.id}.ver points to a missing lesson: ${x.ver}`)
    }
    // No two rows of the dictionary share a name in the same language.
    for (const l of LANGS) {
      const nombres = [...terminosCripto(l), ...leccionesDeLaApp(l)].map((g) => normalizar(g.term[l]))
      assert.equal(new Set(nombres).size, nombres.length, `duplicate term name in ${l}`)
    }
  })

  it('the short terms do not change the learning path: it still counts only the lessons', () => {
    assert.equal(progresoRuta([]).total, GLOSARIO.length)
    assert.equal(
      terminosCripto('en').filter((g) => g.tipo === 'leccion').length,
      GLOSARIO.filter((g) => !esDeLaApp(g.id)).length,
    )
    assert.equal(terminosCripto('en').filter((g) => g.tipo === 'corto').length, EXTRA.length)
  })

  it('crypto terms are in alphabetical order in each language, accents ignored', () => {
    for (const lang of LANGS) {
      const claves = terminosCripto(lang).map((g) => normalizar(g.term[lang]))
      assert.deepEqual(claves, [...claves].sort())
    }
    const es = terminosCripto('es').map((g) => g.id)
    // «Máximo histórico» sorts as «maximo»: after «Mainnet», before «Mayores».
    assert.ok(es.indexOf('devnet') < es.indexOf('ath'))
    assert.ok(es.indexOf('ath') < es.indexOf('top_holders'))
  })

  it('groups by first letter, letters in order, nothing lost', () => {
    for (const lang of LANGS) {
      const lista = terminosCripto(lang)
      const grupos = porLetra(lista, lang)
      const letras = grupos.map((g) => g.letra)
      assert.deepEqual(letras, [...letras].sort())
      assert.equal(new Set(letras).size, letras.length)
      assert.equal(
        grupos.reduce((n, g) => n + g.items.length, 0),
        lista.length,
      )
      for (const g of grupos) {
        assert.match(g.letra, /^[A-Z#]$/)
        for (const e of g.items) assert.equal(normalizar(e.term[lang])[0].toUpperCase(), g.letra)
      }
    }
  })

  it('normalizar ignores case, accents and extra spaces', () => {
    assert.equal(normalizar('  Camaleón   VERDE '), 'camaleon verde')
    assert.equal(normalizar('Dueños'), 'duenos')
    assert.equal(normalizar(null), '')
  })

  it('an empty search returns every lesson; nonsense returns none', () => {
    for (const lang of LANGS) {
      assert.equal(buscarTerminos(lang, '').length, TOTAL)
      assert.equal(buscarTerminos(lang, '   ').length, TOTAL)
      assert.deepEqual(buscarTerminos(lang, 'zzqqxx'), [])
    }
  })

  it('finds a term by its name, by the other language and by a keyword', () => {
    assert.equal(buscarTerminos('en', 'rug')[0].id, 'rugpull')
    assert.equal(buscarTerminos('es', 'RUG PULL')[0].id, 'rugpull')
    // A Spanish reader types the Spanish word for a term (keyword «estafa»).
    assert.ok(buscarTerminos('es', 'estafa').some((g) => g.id === 'rugpull'))
    // Accents are optional: «camaleon» finds «El Gecko camaleón».
    assert.ok(buscarTerminos('es', 'camaleon').some((g) => g.id === 'gecko_chameleon'))
    // The English name works while the app is in Spanish.
    assert.ok(buscarTerminos('es', 'whales').some((g) => g.id === 'top_holders'))
    // Short terms are found the same way.
    assert.equal(buscarTerminos('en', 'honeypot')[0].id, 'x_honeypot')
    assert.equal(buscarTerminos('es', 'fomo')[0].id, 'x_fomo')
    assert.ok(buscarTerminos('es', 'capitalizacion').some((g) => g.id === 'x_market_cap'))
    assert.ok(buscarTerminos('es', 'pump.fun').some((g) => g.id === 'x_launchpad'))
  })

  it('a match in the name comes before a match only in the text', () => {
    for (const lang of LANGS) {
      const q = lang === 'es' ? 'liquidez' : 'liquidity'
      const r = buscarTerminos(lang, q)
      const enNombre = r.filter((g) => normalizar(g.term[lang]).includes(q))
      assert.ok(enNombre.length >= 2, 'liquidity and concentrated liquidity are both named')
      assert.deepEqual(
        r.slice(0, enNombre.length).map((g) => g.id),
        enNombre.map((g) => g.id),
      )
    }
  })
})
