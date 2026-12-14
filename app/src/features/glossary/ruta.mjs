/**
 * The learning path (owner 2026-12-14: «Gecko Learn should be a complete teacher of a token for a new user and say
 * which knowledge each feature needs»). Pure data + helpers, tested in tests/ruta.test.mjs.
 *
 * Three levels, in teaching order. A user with zero Solana knowledge starts at level 1; each feature lesson names
 * the lessons to read first (`REQUISITOS`), always from its own level or a lower one, so the path has no gaps.
 */

/** @typedef {1 | 2 | 3} Nivel */

/** Lesson ids per level, in the order a beginner should read them. Every glossary lesson is in exactly one level. */
export const RUTA = [
  {
    nivel: 1,
    ids: [
      'solana',
      'sol_gas',
      'wallet_seed',
      'mint_address',
      'memecoin',
      'dex',
      'dex_vs_cex',
      'gecko_chameleon',
      'how_gecko_learn_works',
      'feature_book_lessons',
    ],
  },
  {
    nivel: 2,
    ids: [
      'liquidity_pool',
      'liquidity',
      'slippage',
      'top_holders',
      'creator_wallet',
      'market_age',
      'sell_pressure',
      'mint_freeze',
      'rugpull',
      'ath',
      'gt_score',
      'wrapped_token',
      'feature_research',
      'feature_watch',
      'feature_my_rules',
    ],
  },
  {
    nivel: 3,
    ids: [
      'token_2022',
      'concentrated_liquidity',
      'dao_governance',
      'hacked_wallet',
      'staking',
      'onchain_memo',
      'devnet',
      'feature_follow_wallet',
      'feature_prepare_sale',
    ],
  },
]

/** What to read before each feature lesson (the knowledge that feature assumes). */
export const REQUISITOS = {
  feature_book_lessons: ['gecko_chameleon', 'how_gecko_learn_works'],
  feature_research: ['mint_address', 'memecoin', 'gecko_chameleon'],
  feature_watch: ['gecko_chameleon', 'liquidity', 'sell_pressure'],
  feature_my_rules: ['gecko_chameleon', 'top_holders', 'liquidity', 'market_age', 'creator_wallet'],
  feature_follow_wallet: ['wallet_seed', 'creator_wallet', 'top_holders', 'liquidity_pool'],
  feature_prepare_sale: ['wallet_seed', 'sol_gas', 'dex', 'slippage'],
}

const NIVEL = new Map(RUTA.flatMap((r) => r.ids.map((id) => [id, r.nivel])))

/** The level of a lesson (1 Basics, 2 Reading a token, 3 Advanced), or null for an unknown id. */
export function nivelDe(id) {
  return NIVEL.get(id) ?? null
}

/** Lessons to read before this one (empty for most lessons). */
export function requisitosDe(id) {
  return REQUISITOS[id] ?? []
}

/**
 * Progress over the path from the ids already opened (unknown ids are ignored).
 *
 * @param {readonly string[]} vistas
 * @returns {{ total: number, leidas: number, porNivel: { nivel: Nivel, total: number, leidas: number, completo: boolean }[], siguiente: string | null }}
 */
export function progresoRuta(vistas) {
  const vistasSet = new Set(vistas)
  const porNivel = RUTA.map((r) => {
    const leidas = r.ids.filter((id) => vistasSet.has(id)).length
    return { completo: leidas === r.ids.length, leidas, nivel: r.nivel, total: r.ids.length }
  })
  const total = porNivel.reduce((s, n) => s + n.total, 0)
  const leidas = porNivel.reduce((s, n) => s + n.leidas, 0)
  const siguiente = RUTA.flatMap((r) => r.ids).find((id) => !vistasSet.has(id)) ?? null
  return { leidas, porNivel, siguiente, total }
}
