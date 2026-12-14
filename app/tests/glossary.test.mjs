// Tap-to-Learn glossary (owner 2026-12-14): one source for the lesson sheet and the Gecko assistant.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { accionesDe, buscarRespuesta, entradaPorId, KB, sugerenciasPara } from '../src/features/assistant/gecko-kb.mjs'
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
  'token_2022',
  'feature_book_lessons',
  'feature_research',
  'feature_watch',
  'feature_follow_wallet',
  'feature_my_rules',
  'feature_prepare_sale',
  'solana',
  'sol_gas',
  'wallet_seed',
  'mint_address',
  'dao_governance',
  'hacked_wallet',
  'gecko_chameleon',
  'how_gecko_learn_works',
  'dex_vs_cex',
  'wrapped_token',
  'staking',
  'concentrated_liquidity',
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
      // Closed list of sources: Coingecko learn pages, and Solana's official docs for what Coingecko does not teach.
      if (g.url)
        assert.match(
          g.url,
          /^https:\/\/((www|support)\.coingecko\.com|solana\.com\/docs)\//,
          `${g.id} links outside the allowed sources`,
        )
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
  it('feature lessons and Token-2022 answer typed questions (EN and ES)', () => {
    const casos = [
      ['what is token-2022', 'token_2022'],
      ['que es un delegado permanente', 'token_2022'],
      ['what is a transfer fee', 'token_2022'],
      ['research this token', 'feature_research'],
      ['que hace investigar', 'feature_research'],
      ['follow wallet', 'feature_follow_wallet'],
      ['seguir cartera', 'feature_follow_wallet'],
      ['what is prepare sale', 'feature_prepare_sale'],
      ['preparar venta', 'feature_prepare_sale'],
      ['what is the book icon', 'feature_book_lessons'],
    ]
    for (const [q, id] of casos) assert.equal(buscarRespuesta(q)?.leccion, id, q)
  })

  it('feature lessons ask «How does … work?», never «What is Watch?» (QA 2 2026-12-14)', () => {
    for (const g of GLOSARIO.filter((x) => x.id.startsWith('feature_'))) {
      assert.ok(g.ask?.en && g.ask?.es, `${g.id} needs ask`)
      assert.match(g.ask.en, /^How (does|do) /, g.id)
      assert.match(g.ask.es, /^¿Cómo funcionan? /, g.id)
      assert.deepEqual(entradaPorId(`g-${g.id}`).q, g.ask)
    }
  })

  it('beginner questions about Solana reach their lesson (EN and ES)', () => {
    const casos = [
      ['what is solana', 'solana'],
      ['que es solana', 'solana'],
      ['what is sol', 'solana'],
      ['what is gas', 'sol_gas'],
      ['que es el gas', 'sol_gas'],
      ['what is a seed phrase', 'wallet_seed'],
      ['que es una frase semilla', 'wallet_seed'],
      ['what is a mint address', 'mint_address'],
      ['what is a dao', 'dao_governance'],
      ['que paso con bonk dao', 'dao_governance'],
      ['was ansem hacked', 'hacked_wallet'],
    ]
    for (const [q, id] of casos) assert.equal(buscarRespuesta(q)?.leccion, id, q)
  })

  it('real incidents are told as reported, with the source, never as proven guilt', () => {
    assert.match(leccion('dao_governance').why.en, /reported by Coindesk/)
    assert.match(leccion('dao_governance').why.es, /según Coindesk/)
    assert.match(leccion('hacked_wallet').why.en, /He reported a hack.*some on-chain analysts doubt it/)
    assert.match(leccion('hacked_wallet').why.es, /reportó un hackeo.*algunos analistas on-chain lo dudan/)
  })

  it('identity: the chameleon and «how Gecko Learn works» answer typed questions, EN and ES', () => {
    const casos = [
      ['Why does the Gecko change colour?', 'gecko_chameleon'],
      ['¿Por qué cambia de color el Gecko?', 'gecko_chameleon'],
      ['what do the colours mean', 'gecko_chameleon'],
      ['que significan los colores', 'gecko_chameleon'],
      ['How does Gecko Learn work?', 'how_gecko_learn_works'],
      ['¿Cómo funciona Gecko Learn?', 'how_gecko_learn_works'],
      ['what is gecko learn', 'how_gecko_learn_works'],
    ]
    for (const [q, id] of casos) assert.equal(buscarRespuesta(q)?.leccion, id, q)
    assert.deepEqual(sugerenciasPara('/').slice(0, 2), ['g-how_gecko_learn_works', 'g-gecko_chameleon'])
  })

  it('identity lessons stay honest: green is not a promise, grey never green, no AI, read-only', () => {
    const c = leccion('gecko_chameleon')
    assert.match(c.redFlag.en, /never painted green.*not a promise/)
    assert.match(c.redFlag.es, /nunca se pinta verde.*no promete/)
    const h = leccion('how_gecko_learn_works')
    assert.match(h.how.en, /no AI, no hidden score.*read-only/)
    assert.match(h.how.es, /sin IA, sin puntaje oculto.*solo lectura/)
    assert.match(h.summary.en, /Coingecko/)
  })

  it('every suggested question exists, on every screen', () => {
    for (const ruta of ['/', '/proyecto/x', '/rules', '/watch', '/carteras', '/cartera/x', '/vender/x', '/settings'])
      for (const id of sugerenciasPara(ruta)) assert.ok(entradaPorId(id), `${ruta}: missing ${id}`)
  })

  it('every topic the server research recommends exists in the Gecko base', async () => {
    const { TEMA_DE_AREA, TEMAS_FIJOS } = await import('../../web/core/investigar.mjs')
    for (const id of [...Object.values(TEMA_DE_AREA), ...TEMAS_FIJOS, 'g-token_2022', 'g-solana', 'g-sol_gas'])
      assert.ok(entradaPorId(id), `missing KB topic ${id}`)
  })

  it('interconnected lessons: 2-3 related chips each, all real, never itself, no repeats (Gemini 2026-12-14)', () => {
    for (const g of GLOSARIO) {
      assert.ok(Array.isArray(g.related) && g.related.length >= 2 && g.related.length <= 3, `${g.id} related`)
      assert.equal(new Set(g.related).size, g.related.length, `${g.id} repeats a related lesson`)
      for (const r of g.related) {
        assert.ok(leccion(r), `${g.id} -> missing ${r}`)
        assert.notEqual(r, g.id, `${g.id} points to itself`)
      }
    }
    // Every lesson is reachable from at least one other lesson (no dead ends in the web of lessons).
    const alcanzadas = new Set(GLOSARIO.flatMap((g) => g.related))
    for (const g of GLOSARIO) assert.ok(alcanzadas.has(g.id), `${g.id} is never offered as a related lesson`)
    assert.deepEqual(leccion('liquidity_pool').related, ['slippage', 'dex_vs_cex', 'wrapped_token'])
  })

  it('new beginner lessons (DEX vs CEX, wSOL, staking, CLMM) answer typed questions, EN and ES', () => {
    const casos = [
      ['what is a cex', 'dex_vs_cex'],
      ['dex vs cex', 'dex_vs_cex'],
      ['what is kyc', 'dex_vs_cex'],
      ['what is wsol', 'wrapped_token'],
      ['que es wsol', 'wrapped_token'],
      ['que es un token envuelto', 'wrapped_token'],
      ['what is staking', 'staking'],
      ['que es el staking', 'staking'],
      ['what is liquid staking', 'staking'],
      ['what is a validator', 'staking'],
      ['what is concentrated liquidity', 'concentrated_liquidity'],
      ['what is a clmm', 'concentrated_liquidity'],
      // the older lessons keep their questions
      ['what is a dex', 'dex'],
      ['what is sol', 'solana'],
    ]
    for (const [q, id] of casos) assert.equal(buscarRespuesta(q)?.leccion, id, q)
    assert.equal(entradaPorId('g-dex_vs_cex').q.en, 'What is the difference between a DEX and a CEX?')
  })

  it('guides of the new lessons point to the verified pages (web search 2026-12-14)', () => {
    assert.equal(leccion('liquidity_pool').url, 'https://www.coingecko.com/learn/liquidity-pools-crypto-defi')
    assert.equal(leccion('dex_vs_cex').url, 'https://www.coingecko.com/learn/cexs-dexs-which-one-is-right')
    assert.equal(leccion('wrapped_token').url, 'https://solana.com/docs/tokens/basics/sync-native')
    assert.equal(
      leccion('staking').url,
      'https://www.coingecko.com/learn/solana-liquid-staking-top-liquid-staking-sol-platforms',
    )
    assert.equal(
      leccion('concentrated_liquidity').url,
      'https://www.coingecko.com/learn/what-is-concentrated-liquidity',
    )
  })
})
