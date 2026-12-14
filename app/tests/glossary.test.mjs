// Tap-to-Learn glossary (owner 2026-12-14): one source for the lesson sheet and the Gecko assistant.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { accionesDe, buscarRespuesta, entradaPorId, KB } from '../src/features/assistant/gecko-kb.mjs'
import { GLOSARIO, leccion } from '../src/features/glossary/glossary-data.mjs'

const REQUIRED = [
  'memecoin',
  'liquidity_pool',
  'slippage',
  'rugpull',
  'mint_freeze',
  'gt_score',
  'ath',
  'creator_wallet',
  'top_holders',
  'market_age',
  'sell_pressure',
  'onchain_memo',
]
const TEXT_FIELDS = ['term', 'summary', 'how', 'why', 'redFlag']
const ADVICE = /\b(buy now|sell now|you should (buy|sell)|guaranteed|garantizad[oa]|compra ya|vende ya|to the moon)\b/i

describe('Tap-to-Learn glossary', () => {
  it('has every required lesson, unique ids and a valid tone', () => {
    const ids = GLOSARIO.map((g) => g.id)
    assert.equal(new Set(ids).size, ids.length)
    for (const id of REQUIRED) assert.ok(leccion(id), `missing lesson ${id}`)
    for (const g of GLOSARIO) assert.ok(['ok', 'ojo', 'salir', 'gris'].includes(g.tone), `${g.id} tone`)
    assert.equal(leccion('nope'), null)
  })

  it('English and Spanish are both complete for every field', () => {
    for (const g of GLOSARIO) {
      for (const f of TEXT_FIELDS) {
        for (const l of ['en', 'es']) {
          assert.ok(typeof g[f]?.[l] === 'string' && g[f][l].trim().length > 0, `${g.id}.${f}.${l} is empty`)
        }
        if (f !== 'term') assert.notEqual(g[f].en, g[f].es, `${g.id}.${f} is not translated`)
      }
      assert.ok(g.kw.length > 0, `${g.id} has no keywords`)
    }
  })

  it('spells Coingecko exactly, never gives advice, links are https or null', () => {
    for (const g of GLOSARIO) {
      const txt = JSON.stringify(g)
      assert.ok(!/CoinGecko/.test(txt), `${g.id} spells CoinGecko`)
      assert.ok(!ADVICE.test(txt), `${g.id} gives advice`)
      assert.ok(g.url === null || /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\/\S+$/.test(g.url), `${g.id} url`)
      if (g.url) assert.match(g.url, /^https:\/\/(www|support)\.coingecko\.com\//, `${g.id} links outside Coingecko`)
    }
  })

  it('the Gecko answers every lesson from the same text and offers to open it', () => {
    for (const g of GLOSARIO) {
      const e = entradaPorId(`g-${g.id}`)
      assert.ok(e, `no KB entry for ${g.id}`)
      assert.ok(e.a.en.startsWith(g.summary.en), `${g.id} answer differs from the lesson`)
      assert.ok(e.a.es.startsWith(g.summary.es), `${g.id} respuesta distinta de la lección`)
      const btn = accionesDe(e, 'en')[0]
      assert.equal(btn.action, 'open_lesson')
      assert.equal(btn.leccion, g.id)
    }
    assert.equal(KB.filter((e) => e.feature === 'glossary').length, GLOSARIO.length)
  })

  it('typed questions reach the new lessons in both languages', () => {
    assert.equal(buscarRespuesta('what is slippage')?.leccion, 'slippage')
    assert.equal(buscarRespuesta('¿qué es el slippage?')?.leccion, 'slippage')
    assert.equal(buscarRespuesta('what is an ATH')?.leccion, 'ath')
    assert.equal(buscarRespuesta('mint authority')?.leccion, 'mint_freeze')
    assert.equal(buscarRespuesta('que es una ballena')?.leccion, 'top_holders')
    assert.equal(buscarRespuesta('what is devnet')?.id !== undefined, true)
  })
})

describe('research agent topics', () => {
  it('every topic the server research recommends exists in the Gecko base', async () => {
    const { TEMA_DE_AREA, TEMAS_FIJOS } = await import('../../web/core/investigar.mjs')
    for (const id of [...Object.values(TEMA_DE_AREA), ...TEMAS_FIJOS])
      assert.ok(entradaPorId(id), `missing KB topic ${id}`)
  })
})
