// Liquidity pools, credibility and slippage (contract v9, Gemini «Solana Token Professor» 2026-12-14). Pure.
// PROVEN live 2026-12-14 (/onchain/search/pools?query=ansem): an «ANSEM / USDC» pool claimed $318,994,167 of reserve with
// 2 unique traders and a reserve larger than the token's whole value. Ranking by raw reserve would put that first, so
// every number here uses CREDIBLE liquidity: a pool counts only with real traders and a reserve under the token's value.

export const MIN_OPERADORES = 10;
export const VENTA_EJEMPLO_USD = 500;
export const SLIPPAGE = { alto: 10_000, moderado: 50_000 };
// PROVEN live 2026-12-14 (SOL pools): «USOV / SOL» claimed $120,289,224 one day after it was created, with 117 traders
// (2 buyers, 116 sellers) — over $1M per trader — and passed both rules above, so it was 71% of SOL's «credible»
// liquidity. Real pools of that size are old or busy (Orca SOL/USDC: $14M, 6,703 traders, ~$2,100 each). A YOUNG pool
// with a big pot and too few traders for it is not counted. Checked on 9 tokens: it removes USOV/SOL, CC/SOL,
// MONERO/USDC ($802M, 5 days) and YTK/USDT ($193M, 7 days) and no pool of JUP, BONK, WIF, ANSEM, POPCAT or HAWKTUAH.
export const POOL_JOVEN = { dias: 30, minUsd: 1_000_000, maxUsdPorOperador: 50_000 };

const num = (v) => {
  const n = typeof v === 'string' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
};

/** Why a pool's reserve cannot be trusted, or null. Unknown traders never make it suspicious on their own. */
/**
 * GeckoTerminal has no creation date before 2026-05-01 for old pools: it reports 2026-05-01T00:00:0xZ (PROVEN
 * 2026-12-14 on the public API: SOL's Orca SOL/USDC and Raydium pools, live since 2021-2022). A date inside that first
 * minute means «at least this old»: shown as «over N days», never as the pool's real age.
 */
export const PISO_FECHA_POOLS = Date.parse('2026-05-01T00:00:00Z');
export const esFechaPiso = (ms) => Number.isFinite(ms) && ms >= PISO_FECHA_POOLS && ms < PISO_FECHA_POOLS + 60_000;

export function motivoSospecha(p, ahora = Date.now()) {
  const res = num(p?.liquidezUsd);
  if (res == null || res <= 0) return null;
  const valor = num(p?.capUsd);
  if (valor != null && valor > 0 && res > valor) return 'mayor-que-valor';
  const op = num(p?.operadores24h);
  if (op != null && op < MIN_OPERADORES && res >= SLIPPAGE.moderado) return 'pocos-operadores';
  const creado = typeof p?.creado === 'string' ? Date.parse(p.creado) : NaN;
  const dias = Number.isFinite(creado) ? (ahora - creado) / 86_400_000 : null;
  const porOperador = op != null && op > 0 ? res / op : null;
  if (dias != null && dias < POOL_JOVEN.dias && res >= POOL_JOVEN.minUsd && porOperador != null && porOperador > POOL_JOVEN.maxUsdPorOperador)
    return 'joven-sin-operadores';
  return null;
}

/** Credible reserve of one pool (0 when suspicious). */
export const liquidezCreible = (p) => (motivoSospecha(p) ? 0 : Math.max(0, num(p?.liquidezUsd) ?? 0));

/** Price impact (%) of selling `usd` into a simple 50/50 pool holding `reserva` in total. Concentrated pools differ. */
export function impactoEstimado(reserva, usd = VENTA_EJEMPLO_USD) {
  const r = num(reserva);
  if (r == null || r <= 0) return null;
  const lado = r / 2;
  return Math.round((usd / (lado + usd)) * 1000) / 10;
}

/** Slippage tier from the best credible pool: rojo < $10k, amarillo < $50k, verde above; gris = no credible pool. */
export function nivelSlippage(reserva) {
  const r = num(reserva);
  if (r == null || r <= 0) return 'gris';
  if (r < SLIPPAGE.alto) return 'rojo';
  if (r < SLIPPAGE.moderado) return 'amarillo';
  return 'verde';
}

const DEX = { raydium: 'Raydium', 'raydium-clmm': 'Raydium CLMM', 'raydium-cp': 'Raydium CPMM', 'raydium-launchlab': 'Raydium LaunchLab', meteora: 'Meteora DLMM', 'meteora-damm-v2': 'Meteora DAMM v2', meteora_damm: 'Meteora DAMM', orca: 'Orca', pumpswap: 'PumpSwap', 'pump-fun': 'Pump.fun', zerofi: 'ZeroFi', fluxbeam: 'FluxBeam', lifinity: 'Lifinity' };
/** Human DEX name: the included dex name when Coingecko sends it, else a known id, else the id itself. */
export function nombreDex(id, incluido = null) {
  if (typeof incluido === 'string' && incluido.trim()) return incluido.trim();
  if (typeof id !== 'string' || !id) return null;
  return DEX[id] ?? id;
}

const T = {
  en: {
    alto: (m, pct) => `Thin pool (${m}): selling even $${VENTA_EJEMPLO_USD} could move the price about ${pct}% against you.`,
    moderado: (m, pct) => `Small pool (${m}): a $${VENTA_EJEMPLO_USD} sale could move the price about ${pct}%. Bigger sales cost more.`,
    bajo: (m, pct) => `Lower slippage (${m} pool): a $${VENTA_EJEMPLO_USD} sale moves the price ${Number(pct) < 0.1 ? 'less than 0.1%' : `about ${pct}%`}. Bigger sales move it more.`,
    gris: 'No pool with real traders was found: the price you see may not be the price you get.',
    concentrada: (pct) => `${pct}% of its credible liquidity sits in a single pool: if it empties, selling gets hard.`,
    repartida: (n) => `Liquidity is spread over ${n} pools: a sale can be routed through several.`,
    sospecha: { 'mayor-que-valor': 'Claims more money than the whole token is worth: not counted.', 'pocos-operadores': `Big pot but fewer than ${MIN_OPERADORES} traders today: not counted.`, 'joven-sin-operadores': 'Created under 30 days ago with over $50,000 per trader today: its price may come from an unproven token, not counted.' },
  },
  es: {
    alto: (m, pct) => `Pool delgado (${m}): vender apenas $${VENTA_EJEMPLO_USD} podría mover el precio cerca de ${pct}% en tu contra.`,
    moderado: (m, pct) => `Pool pequeño (${m}): una venta de $${VENTA_EJEMPLO_USD} podría mover el precio cerca de ${pct}%. Ventas más grandes cuestan más.`,
    bajo: (m, pct) => `Menos slippage (pool de ${m}): una venta de $${VENTA_EJEMPLO_USD} mueve el precio ${Number(pct) < 0.1 ? 'menos de 0.1%' : `cerca de ${pct}%`}. Ventas más grandes lo mueven más.`,
    gris: 'No hay ningún pool con operadores reales: el precio que ves puede no ser el que recibes.',
    concentrada: (pct) => `El ${pct}% de su liquidez creíble está en un solo pool: si se vacía, vender se vuelve difícil.`,
    repartida: (n) => `La liquidez está repartida en ${n} pools: una venta puede pasar por varios.`,
    sospecha: { 'mayor-que-valor': 'Dice tener más dinero que lo que vale todo el token: no se cuenta.', 'pocos-operadores': `Mucho dinero pero menos de ${MIN_OPERADORES} operadores hoy: no se cuenta.`, 'joven-sin-operadores': 'Creado hace menos de 30 días y con más de $50,000 por operador hoy: su precio puede venir de un token sin historial, no se cuenta.' },
  },
};

const usdCorto = (v) => {
  const n = num(v);
  if (n == null) return '—';
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `$${Math.round(n / 1e3)}K`;
  return `$${Math.round(n)}`;
};

/**
 * The pools card of /api/proyecto: top 5 pools by credible liquidity, each one's share, a slippage tier with its
 * plain-words note, and a concentration note. `pools` = the client's poolsMint() rows. null when the list is unknown.
 */
export function poolsDetalle(pools, { ahora = Date.now(), lang = 'en' } = {}) {
  if (!Array.isArray(pools)) return null;
  const t = T[lang === 'es' ? 'es' : 'en'];
  const filas = pools.map((p) => {
    const sospecha = motivoSospecha(p);
    const creado = typeof p?.creado === 'string' ? Date.parse(p.creado) : NaN;
    return {
      dex: nombreDex(p?.dexId, p?.dexNombre),
      par: typeof p?.nombre === 'string' ? p.nombre : null,
      direccion: typeof p?.direccion === 'string' ? p.direccion : null,
      reservaUsd: num(p?.liquidezUsd),
      volumen24hUsd: num(p?.volumen24hUsd),
      compras24h: num(p?.compras24h),
      ventas24h: num(p?.ventas24h),
      edadDias: Number.isFinite(creado) ? Math.max(0, Math.floor((ahora - creado) / 86_400_000)) : null,
      edadMinima: esFechaPiso(creado),
      creible: liquidezCreible(p),
      sospecha,
      sospechaTexto: sospecha ? t.sospecha[sospecha] : null,
    };
  });
  const total = filas.reduce((s, f) => s + f.creible, 0);
  const orden = [...filas].sort((a, b) => b.creible - a.creible || (b.volumen24hUsd ?? 0) - (a.volumen24hUsd ?? 0));
  const lista = orden.slice(0, 5).map(({ creible, ...f }) => ({ ...f, partePct: total > 0 ? Math.round((creible / total) * 100) : null }));
  const mejor = orden[0] && orden[0].creible > 0 ? orden[0] : null;
  const nivel = nivelSlippage(mejor?.creible ?? null);
  const pct = mejor ? impactoEstimado(mejor.creible) : null;
  const nota = nivel === 'gris' ? t.gris : nivel === 'rojo' ? t.alto(usdCorto(mejor.creible), pct) : nivel === 'amarillo' ? t.moderado(usdCorto(mejor.creible), pct) : t.bajo(usdCorto(mejor.creible), pct);
  const conLiquidez = filas.filter((f) => f.creible > 0).length;
  const partePrincipal = mejor && total > 0 ? Math.round((mejor.creible / total) * 100) : null;
  const reparto = partePrincipal == null ? null : conLiquidez > 1 && partePrincipal < 80 ? t.repartida(conLiquidez) : t.concentrada(partePrincipal);
  return {
    lista,
    totalCreibleUsd: total > 0 ? Math.round(total) : null,
    mejorUsd: mejor ? Math.round(mejor.creible) : null,
    slippage: { nivel, impactoPct: pct, ventaUsd: VENTA_EJEMPLO_USD, nota },
    reparto,
    sospechosos: filas.filter((f) => f.sospecha).length,
  };
}

/**
 * Search (contract v9): /onchain/search/pools rows grouped by base token (one row per mint), ranked by credible
 * liquidity + 24 h volume + trades, so the real coin beats its clones and fake-reserve pools. `pools` = raw JSON:API
 * `data`, `incluidos` = its `included` (tokens with image_url, dexes with names).
 */
export function rankingDeBusqueda(pools, incluidos = [], { ahora = Date.now() } = {}) {
  const tokens = new Map();
  const dexes = new Map();
  for (const i of Array.isArray(incluidos) ? incluidos : []) {
    if (i?.type === 'token') tokens.set(i.id, i.attributes ?? {});
    if (i?.type === 'dex') dexes.set(i.id, i.attributes?.name ?? null);
  }
  const porMint = new Map();
  for (const p of Array.isArray(pools) ? pools : []) {
    const a = p?.attributes ?? {};
    const baseId = p?.relationships?.base_token?.data?.id;
    if (typeof baseId !== 'string' || !baseId.startsWith('solana_')) continue;
    const mint = baseId.slice('solana_'.length);
    const tok = tokens.get(baseId) ?? {};
    const tx = a.transactions?.h24 ?? {};
    const fila = {
      liquidezUsd: num(a.reserve_in_usd),
      capUsd: num(a.market_cap_usd) ?? num(a.fdv_usd),
      operadores24h: num(tx.unique_traders) ?? (num(tx.buyers) != null && num(tx.sellers) != null ? num(tx.buyers) + num(tx.sellers) : null),
    };
    const creible = liquidezCreible(fila);
    const dexId = p?.relationships?.dex?.data?.id ?? null;
    const g = porMint.get(mint) ?? {
      mint, id: typeof tok.coingecko_coin_id === 'string' ? tok.coingecko_coin_id : null,
      nombre: decodificarHtml(tok.name) ?? null, simbolo: decodificarHtml(tok.symbol) ?? null, imagen: typeof tok.image_url === 'string' && /^https:\/\//.test(tok.image_url) ? tok.image_url : null,
      liquidezUsd: 0, volumen24hUsd: 0, compras24h: 0, ventas24h: 0, operacionesTodas: 0, pools: 0, creado: null, mejor: null, mejorCreible: -1,
    };
    g.liquidezUsd += creible;
    if (creible > 0 || !motivoSospecha(fila)) {
      g.volumen24hUsd += num(a.volume_usd?.h24) ?? 0;
      g.compras24h += num(tx.buys) ?? 0;
      g.ventas24h += num(tx.sells) ?? 0;
    }
    g.operacionesTodas += (num(tx.buys) ?? 0) + (num(tx.sells) ?? 0);
    g.pools += 1;
    const c = typeof a.pool_created_at === 'string' ? Date.parse(a.pool_created_at) : NaN;
    if (Number.isFinite(c) && (g.creado == null || c < g.creado)) g.creado = c;
    if (creible > g.mejorCreible) {
      g.mejorCreible = creible;
      g.mejor = { precioUsd: num(a.base_token_price_usd), cambio24h: num(a.price_change_percentage?.h24), capUsd: fila.capUsd, dex: nombreDex(dexId, dexes.get(dexId)) };
    }
    porMint.set(mint, g);
  }
  const puntaje = (g) => Math.log10(1 + g.liquidezUsd) + Math.log10(1 + g.volumen24hUsd) + 0.5 * Math.log10(1 + g.compras24h + g.ventas24h) + (g.id ? 1 : 0);
  return [...porMint.values()]
    .map((g) => ({ g, s: puntaje(g) }))
    .sort((x, y) => y.s - x.s || y.g.operacionesTodas - x.g.operacionesTodas)
    .map(({ g }) => ({
      id: g.id, nombre: g.nombre, simbolo: g.simbolo, mint: g.mint, imagen: g.imagen, rank: null,
      // No credible pool in what the search saw = unknown (null), never a «$0» claim about the whole token.
      liquidezUsd: g.liquidezUsd > 0 ? Math.round(g.liquidezUsd) : null, volumen24hUsd: g.liquidezUsd > 0 ? Math.round(g.volumen24hUsd) : null,
      compras24h: g.liquidezUsd > 0 ? g.compras24h : null, ventas24h: g.liquidezUsd > 0 ? g.ventas24h : null,
      precioUsd: g.mejor?.precioUsd ?? null, cambio24h: g.mejor?.cambio24h ?? null, capUsd: g.mejor?.capUsd ?? null, dex: g.mejor?.dex ?? null,
      edadDias: g.creado != null ? Math.max(0, Math.floor((ahora - g.creado) / 86_400_000)) : null,
      pools: g.pools,
    }));
}

// Token names from the onchain search arrive HTML-escaped (stress matrix 2026-12-14: «Trump Media &amp; Technology»).
const ENTIDADES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'", '&apos;': "'" };
export function decodificarHtml(v) {
  if (typeof v !== 'string') return null;
  return v.replace(/&(amp|lt|gt|quot|apos|#39|#x27);/g, (m) => ENTIDADES[m] ?? m);
}
