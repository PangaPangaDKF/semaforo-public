import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import {
  ACCIONES,
  KB,
  accionesDe,
  buscarRespuesta,
  entradaPorId,
  resumenToken,
  rutasPermitidas,
  sugerenciasPara,
} from '../src/features/assistant/gecko-kb.mjs'
import { handle } from '../scripts/gecko-mcp.mjs'

/** Every feature of the app must have at least one answer (owner 2026-12-13: «all and every feature»). */
const FEATURES = [
  'app',
  'search',
  'verdict',
  'areas',
  'history',
  'rules',
  'watch',
  'wallets',
  'alerts',
  'sell',
  'wallet',
  'settings',
  'tour',
]
const TAB_ROUTES = new Set(['/', '/watch', '/rules', '/carteras', '/settings'])

describe('Gecko Q&A base', () => {
  it('every entry has a unique id, both languages, keywords and at least one action', () => {
    const ids = new Set()
    for (const e of KB) {
      assert.ok(!ids.has(e.id), `duplicate id ${e.id}`)
      ids.add(e.id)
      for (const l of ['en', 'es']) {
        assert.ok(e.q[l]?.trim(), `${e.id} has no ${l} question`)
        assert.ok(e.a[l]?.trim(), `${e.id} has no ${l} answer`)
      }
      assert.ok(e.kw.length > 0, `${e.id} has no keywords`)
      assert.ok(e.acciones.length > 0, `${e.id} has no action`)
      for (const a of e.acciones) assert.ok(ACCIONES[a], `${e.id} uses unknown action ${a}`)
    }
  })

  it('covers every feature of the app', () => {
    const covered = new Set(KB.map((e) => e.feature))
    for (const f of FEATURES) assert.ok(covered.has(f), `no answer for feature ${f}`)
  })

  it('answers are short: at most 4 sentences', () => {
    for (const e of KB) {
      for (const l of ['en', 'es']) {
        const sentences = e.a[l].split(/(?<=[.!?])\s+(?=[A-Z¿¡ÁÉÍÓÚ«])/).length
        assert.ok(sentences <= 4, `${e.id} ${l} has ${sentences} sentences`)
      }
    }
  })

  it('spells Coingecko exactly and never gives buy/sell advice', () => {
    const advice = /\b(you should (buy|sell)|buy now|sell now|compra ya|vende ya|deberías (comprar|vender))\b/i
    for (const e of KB) {
      for (const l of ['en', 'es']) {
        const txt = `${e.q[l]} ${e.a[l]}`
        assert.ok(!/CoinGecko/.test(txt), `${e.id} ${l} spells CoinGecko`)
        assert.ok(!advice.test(txt), `${e.id} ${l} gives advice`)
      }
    }
  })

  it('actions only open whitelisted screens (the tabs or the example token)', () => {
    for (const route of rutasPermitidas()) {
      assert.ok(
        TAB_ROUTES.has(route) || /^\/proyecto\/[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(route),
        `route not allowed: ${route}`,
      )
    }
    for (const e of KB) {
      for (const a of accionesDe(e, 'en')) {
        assert.ok(a.label, `${e.id} action without label`)
        assert.ok(
          a.route
            ? rutasPermitidas().has(a.route)
            : a.action === 'replay_tour' || (a.action === 'open_lesson' && typeof a.leccion === 'string'),
          `${e.id} action is not allowed`,
        )
      }
    }
  })

  it('finds the right answer for typical questions in both languages', () => {
    const cases = [
      ['What is a liquidity pool?', 'liquidez'],
      ['que es un pool de liquidez', 'liquidez'],
      ['why is this token yellow', 'por-que-color'],
      ['¿Cómo sigo al creador?', 'seguir-creador'],
      ['how do I follow a wallet', 'seguir-cartera'],
      ['Should I buy it?', 'consejo'],
      ['what is the GT score', 'gt-score'],
      ['como funcionan los avisos', 'avisos'],
      ['rug pull', 'rugpull'],
      ['how does selling work', 'vender'],
      ['do I need to connect my wallet', 'billetera'],
      ['replay the tour', 'recorrido'],
    ]
    for (const [q, id] of cases) assert.equal(buscarRespuesta(q)?.id, id, q)
  })

  it('returns null for unrelated text instead of guessing', () => {
    assert.equal(buscarRespuesta('hola'), null)
    assert.equal(buscarRespuesta(''), null)
  })

  it('every suggested question exists, on every screen', () => {
    for (const r of [
      '/',
      '/watch',
      '/rules',
      '/carteras',
      '/settings',
      '/proyecto/x',
      '/cartera/x',
      '/vender/x',
      '/other',
    ]) {
      for (const id of sugerenciasPara(r)) assert.ok(entradaPorId(id), `${r} suggests unknown ${id}`)
    }
  })

  it('summarises a token from the server report only, never green on missing data', () => {
    assert.equal(resumenToken(null, 'en').tono, 'gris')
    assert.equal(resumenToken({ global: 'gris' }, 'en').tono, 'gris')
    const red = resumenToken(
      { areas: [{ color: 'rojo', titulo: 'Market' }], global: 'rojo', nombre: 'X', rugRojo: true, salud: 32 },
      'en',
    )
    assert.equal(red.tono, 'salir')
    assert.match(red.texto, /X is red \(0 of 1 checks OK\).*Market red.*rug-pull/)
    assert.doesNotMatch(red.texto, /\/100/)
    assert.match(
      resumenToken({ global: 'amarillo', nombre: 'Y', salud: 60 }, 'es').texto,
      /^Y está en amarillo con tus reglas/,
    )
  })
})

describe('Gecko MCP server', () => {
  it('initializes, lists 3 read-only tools and answers a question', () => {
    assert.equal(
      handle({ id: 1, jsonrpc: '2.0', method: 'initialize', params: {} }).result.serverInfo.name,
      'gecko-learn',
    )
    const tools = handle({ id: 2, jsonrpc: '2.0', method: 'tools/list' }).result.tools
    assert.deepEqual(tools.map((t) => t.name).sort(), ['gecko_answer', 'gecko_ask', 'gecko_topics'])
    assert.ok(tools.every((t) => t.annotations.readOnlyHint === true))
    const r = handle({
      id: 3,
      jsonrpc: '2.0',
      method: 'tools/call',
      params: { arguments: { lang: 'es', question: '¿Qué es el GT Score?' }, name: 'gecko_ask' },
    })
    const body = JSON.parse(r.result.content[0].text)
    assert.equal(body.id, 'gt-score')
    assert.match(body.answer, /GeckoTerminal/)
  })

  it('rejects bad arguments and unknown tools, and ignores notifications', () => {
    assert.equal(
      handle({ id: 4, jsonrpc: '2.0', method: 'tools/call', params: { arguments: {}, name: 'gecko_ask' } }).error.code,
      -32602,
    )
    assert.equal(handle({ id: 5, jsonrpc: '2.0', method: 'tools/call', params: { name: 'nope' } }).error.code, -32602)
    assert.equal(handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), null)
    const topics = JSON.parse(
      handle({ id: 6, jsonrpc: '2.0', method: 'tools/call', params: { arguments: {}, name: 'gecko_topics' } }).result
        .content[0].text,
    ).topics
    assert.equal(topics.length, KB.length)
  })
})
