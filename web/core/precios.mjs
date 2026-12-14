// web/core/precios.mjs - the server-side Coingecko caller (the small proxy the track asks for: «Keep your API key out of
// the APK ... Call Coingecko through a small proxy or backend you control»).
// The key is read ONLY from the environment of this server (COINGECKO_PRO_KEY, or the hackathon kit's COINGECKO_API_KEY
// as a synonym, or COINGECKO_DEMO_KEY); with none, the public keyless API is used (low rate limit; fine for these demos).
// Nothing here ever ships in the app.
//
// Facts this file relies on (2026-12-06/07):
// - PROVEN live: GeckoTerminal /networks/solana/tokens/<mint>/info returns mint_authority, freeze_authority, gt_score and the
//   holders' top-10 share; /tokens/<mint>/pools returns each pool's reserve_in_usd and pool_created_at.
// - TRACED (docs.coingecko.com): pro base https://pro-api.coingecko.com/api/v3 + header x-cg-pro-api-key; demo base
//   https://api.coingecko.com/api/v3 + header x-cg-demo-api-key; onchain prices are in USD only.

import fs from 'node:fs';
import path from 'node:path';
import { limite } from '../lib/errores.mjs';
import { conTimeout } from '../lib/tiempo.mjs';

export const LOTE_MINTS = 30;
// Contract v5: the verbatim guide phrase; the app never shows «Data: Coingecko API».
export const ATRIBUCION = 'Powered by Coingecko API';
export const ATRIBUCION_URL = 'https://www.coingecko.com/en/api';

/** A number or null: never NaN, and null/'' never become a silent 0 (a missing GT score is not «0/100»). */
const numeroONulo = (v) => {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export function config(env = process.env) {
  // The hackathon kit ships COINGECKO_API_KEY; it is the same PRO key. The PRO name wins when both are set.
  const clavePro = env.COINGECKO_PRO_KEY || env.COINGECKO_API_KEY;
  if (clavePro) return { base: 'https://pro-api.coingecko.com/api/v3', onchain: 'https://pro-api.coingecko.com/api/v3/onchain', headers: { 'x-cg-pro-api-key': clavePro }, plan: 'pro' };
  if (env.COINGECKO_DEMO_KEY) return { base: 'https://api.coingecko.com/api/v3', onchain: 'https://api.geckoterminal.com/api/v2', headers: { 'x-cg-demo-api-key': env.COINGECKO_DEMO_KEY }, plan: 'demo' };
  return { base: 'https://api.coingecko.com/api/v3', onchain: 'https://api.geckoterminal.com/api/v2', headers: {}, plan: 'publica' };
}

/** Freshness per kind of data (contract principle 4). The cache lives in the memory of ONE server process: a call
 * serves every user that this same instance answers while it stays warm, not every user of every instance. */
export const TTL = { info: 3_600_000, mercado: 600_000, historia: 86_400_000, dev: 600_000, cartera: 1_800_000 };
export function ttlDeClave(clave) {
  if (/\/info(\?|$)/.test(clave)) return TTL.info;
  // Contract v4: the project wallets (top_holders) are cached 1 h per mint, shared by every user.
  if (/top_holders/.test(clave)) return TTL.info;
  // Contract v5: the trending list is cached 10 min, shared by every user (same TTL as market data).
  if (/trending_pools/.test(clave)) return TTL.mercado;
  if (/holders_chart|market_chart/.test(clave)) return TTL.historia;
  // Contract v9: news and guides of one coin, 30 min (they change slowly and every investigation reads them).
  if (/\/news\?/.test(clave)) return TTL.cartera;
  if (/\/wallets\/[^/]+\/(balances|pnl)/.test(clave)) return TTL.cartera;
  if (/\/wallets\/[^/]+\/trades/.test(clave)) return TTL.dev;
  return TTL.mercado;
}

/** A tiny cache (the proxy answers many phones with one upstream call; idea KDW-2 from kingdom.watch). In memory only;
 * with `archivo` it also survives between runs (tests). `ttlMs` may be a number or a function of the key.
 * Capped (LRU, `max` entries): distinct URLs cannot grow it without bound. */
export function crearCache({ ttlMs = 600_000, ahora = Date.now, archivo = null, max = 10_000 } = {}) {
  let m = new Map();
  if (archivo) { try { m = new Map(Object.entries(JSON.parse(fs.readFileSync(archivo, 'utf8')))); } catch { /* first run */ } }
  const recortar = () => { while (m.size > max) m.delete(m.keys().next().value); };
  recortar();
  const guardar = () => { if (!archivo) return; fs.mkdirSync(path.dirname(archivo), { recursive: true }); fs.writeFileSync(archivo, JSON.stringify(Object.fromEntries(m))); };
  return {
    async get(clave, cargar) {
      const ttl = typeof ttlMs === 'function' ? ttlMs(clave) : ttlMs;
      const hit = m.get(clave);
      if (hit) { m.delete(clave); m.set(clave, hit); } // LRU: the most recently used goes last
      if (hit && ahora() - hit.t < ttl) return hit.v;
      const v = await cargar();
      m.delete(clave);
      m.set(clave, { t: ahora(), v });
      recortar();
      guardar();
      return v;
    },
    tamano: () => m.size,
  };
}

/** Upstream calls are capped per process and minute (env CG_MAX_POR_MIN, default 400): one request can fan out to
 * many Coingecko calls, so this budget is what stops a single caller from burning the plan. */
export function crearPresupuesto({ max = 400, ventanaMs = 60_000, ahora = Date.now } = {}) {
  let desde = -Infinity, usados = 0;
  return {
    gastar() {
      const t = ahora();
      if (t - desde >= ventanaMs) { desde = t; usados = 0; }
      if (usados >= max) return false;
      usados += 1;
      return true;
    },
  };
}

let global = null;
/** One budget for the whole process (the server has one shared client; tests pass their own). */
export function presupuestoCompartido(env = process.env) {
  if (!global) {
    const max = Number(env.CG_MAX_POR_MIN);
    global = crearPresupuesto({ max: Number.isFinite(max) && max > 0 ? max : 400 });
  }
  return global;
}

/** Contract v7: the WHOLE life of one Coingecko call (first attempt, the wait after a 429 and the retry) fits in this
 * budget, clearly under the app's 20 s request timeout (app/src/features/semaforo/data-access/api.ts). The app's
 * provider-error text states this number in seconds (app/tests/contrato-v7.test.mjs keeps them equal). */
export const PRESUPUESTO_REINTENTO_MS = 10_000;
/** The pause after a first 429 before the one retry. */
export const ESPERA_429_MS = 2_000;
/** A retry is only worth starting when it still has this much time to get an answer. */
const INTENTO_MIN_MS = 1_000;

const dormirReal = (ms) => new Promise((ok) => setTimeout(ok, ms));

export function crearCliente({ env = process.env, fetchImpl = fetch, cache = crearCache({ ttlMs: ttlDeClave }), esperaMs = ESPERA_429_MS, presupuesto = presupuestoCompartido(env), tiempoMs = 8_000, presupuestoMs = PRESUPUESTO_REINTENTO_MS, ahora = Date.now, dormir = dormirReal } = {}) {
  const c = config(env);
  // Every outbound attempt is capped at 8 s by default (contract principle 8) and by what is left of the call's budget:
  // a silent provider becomes a 502, never a hang.
  const intentar = (url, timeoutMs) => conTimeout(fetchImpl, { timeoutMs, mensaje: 'Coingecko did not answer in time.' })(url, { headers: { accept: 'application/json', ...c.headers } });
  // One retry on 429 (the public API allows few calls per minute; first live run hit it and must not read as «unknown»),
  // only when the wait plus a useful retry still fit in `presupuestoMs`.
  const pedir = async (url) => cache.get(`${c.plan} ${url}`, async () => {
    const inicio = ahora();
    const resta = () => presupuestoMs - (ahora() - inicio);
    for (let intento = 0; ; intento++) {
      if (!presupuesto.gastar()) throw limite('The Coingecko budget for this minute is spent.');
      const r = await intentar(url, Math.max(1, Math.min(tiempoMs, resta())));
      if (r.status === 429 && intento === 0 && resta() - esperaMs >= INTENTO_MIN_MS) { await dormir(esperaMs); continue; }
      if (r.status === 404) return null;
      // Never echo the upstream body: it may carry the URL with the key.
      if (!r.ok) throw new Error(r.status === 429 ? (c.plan === 'pro' ? 'Coingecko rate limit' : 'public Coingecko rate limit') : `Coingecko answered ${r.status}`);
      return r.json();
    }
  });
  return {
    plan: c.plan,
    /** Search by name or ticker (Coingecko ids, not mints). */
    async buscar(q) {
      return pedir(`${c.base}/search?query=${encodeURIComponent(q)}`);
    },
    /** The coin page of a Solana mint (id, name, symbol, image, platforms, market_data). null = unknown mint. */
    async monedaPorContrato(mint) {
      return pedir(`${c.base}/coins/solana/contract/${encodeURIComponent(mint)}`);
    },
    /** USD price of Coingecko coin ids (batched: one call for many ids). */
    async precioUsd(ids) {
      const d = await pedir(`${c.base}/simple/price?ids=${encodeURIComponent(ids.join(','))}&vs_currencies=usd`);
      return Object.fromEntries(ids.map((id) => [id, d?.[id]?.usd ?? null]));
    },
    /** USD price of Solana mints from onchain data (GeckoTerminal network id «solana»). */
    // Batches of LOTE_MINTS: 31 addresses in one call answered 400 on the public API (live, 2026-12-06).
    async precioMintUsd(mints) {
      // Review 2026-12-06: one failed batch no longer hides the prices of the others; only when every batch fails it throws.
      const p = {};
      let fallos = 0, ultimo = null;
      for (let i = 0; i < mints.length; i += LOTE_MINTS) {
        const lote = mints.slice(i, i + LOTE_MINTS);
        try {
          const d = await pedir(`${c.onchain}/simple/networks/solana/token_price/${lote.join(',')}`);
          Object.assign(p, d?.data?.attributes?.token_prices ?? {});
        } catch (e) { fallos++; ultimo = e; }
      }
      if (mints.length && fallos === Math.ceil(mints.length / LOTE_MINTS)) throw ultimo;
      return Object.fromEntries(mints.map((m) => [m, p[m] != null ? Number(p[m]) : null]));
    },
    /** null = Coingecko does not know the mint (404); a thrown error = could not ask (rate limit, network). */
    async infoMint(mint) {
      const d = await pedir(`${c.onchain}/networks/solana/tokens/${mint}/info`);
      return d?.data?.attributes ?? null;
    },
    /** The token page for a mint NOT listed on Coingecko (contract v3): name, symbol, image_url, price_usd,
     * launchpad_details (PROVEN 2026-12-07 for a fresh pump.fun mint). null = unknown mint. */
    async tokenOnchain(mint) {
      const d = await pedir(`${c.onchain}/networks/solana/tokens/${encodeURIComponent(mint)}`);
      return d?.data?.attributes ?? null;
    },
    /** Page 1 only (the top pools by GeckoTerminal's own order): enough for «is there a real market»; not a full census.
     * Contract v5: the SAME call asks for GT community data (community_sus_report) and keeps the 24 h unique traders
     * of each pool (transactions.h24.buyers/sellers), PROVEN live 2026-12-07. */
    async poolsMint(mint) {
      // Contract v9: include=dex on the SAME call names each pool's exchange (Raydium, Meteora, Orca…) for the pools card.
      const d = await pedir(`${c.onchain}/networks/solana/tokens/${mint}/pools?page=1&include_gt_community_data=true&include=dex`);
      const dexes = new Map((d?.included ?? []).filter((i) => i?.type === 'dex').map((i) => [i.id, i.attributes?.name ?? null]));
      return (d?.data ?? []).map((p) => {
        const a = p.attributes ?? {};
        const tx = a.transactions?.h24 ?? {};
        const dexId = p.relationships?.dex?.data?.id ?? null;
        return {
          nombre: a.name,
          liquidezUsd: Number(a.reserve_in_usd ?? 0),
          creado: a.pool_created_at ?? null,
          reportes: numeroONulo(a.community_sus_report),
          compradores24h: numeroONulo(tx.buyers),
          vendedores24h: numeroONulo(tx.sellers),
          direccion: typeof a.address === 'string' ? a.address : null,
          dexId,
          dexNombre: dexId ? dexes.get(dexId) ?? null : null,
          volumen24hUsd: numeroONulo(a.volume_usd?.h24),
          compras24h: numeroONulo(tx.buys),
          ventas24h: numeroONulo(tx.sells),
          operadores24h: numeroONulo(tx.unique_traders),
          capUsd: numeroONulo(a.market_cap_usd) ?? numeroONulo(a.fdv_usd),
        };
      });
    },
    /** Contract v9: pools whose name matches the query, Solana only, with their base token (name, symbol, image_url,
     * coingecko_coin_id) and dex included (PROVEN live 2026-12-14 for «ansem»: 20 pools, 28 included). */
    async buscarPools(q) {
      const d = await pedir(`${c.onchain}/search/pools?query=${encodeURIComponent(q)}&network=solana&include=base_token,dex&page=1`);
      return { pools: d?.data ?? [], incluidos: d?.included ?? [] };
    },
    /** The biggest holders of a mint (contract v4; PROVEN 2026-12-07: fields address, label (mostly null),
     * percentage, value). Contract v5: include_pnl_details=true on the SAME call; `vendiendo` is true/false from
     * total_sell_count or null when Coingecko sends no pnl data (never «no vende» when null).
     * Kept shape-tolerant: the holder objects may come under data.attributes.holders,
     * data.attributes.top_holders or data[]. */
    async mayoresDuenos(mint, holders = 5) {
      const d = await pedir(`${c.onchain}/networks/solana/tokens/${mint}/top_holders?holders=${holders}&include_pnl_details=true`);
      const crudo = d?.data?.attributes?.holders ?? d?.data?.attributes?.top_holders ?? d?.data ?? [];
      const lista = Array.isArray(crudo) ? crudo : [];
      return lista.slice(0, holders).map((h) => {
        const a = h?.attributes ?? h ?? {};
        const pct = Number(a.percentage);
        const valor = Number(a.value);
        const ventas = numeroONulo(a.total_sell_count ?? a.pnl?.total_sell_count ?? a.pnl_details?.total_sell_count);
        return {
          direccion: a.address ?? null,
          pct: a.percentage != null && Number.isFinite(pct) ? pct : null,
          valorUsd: a.value != null && Number.isFinite(valor) ? valor : null,
          etiqueta: a.label ?? null,
          vendiendo: ventas == null ? null : ventas > 0,
        };
      });
    },
    /** Wallet endpoints (Analyst+ only; PROVEN 2026-12-07 with the paid key; `networks=solana` is REQUIRED, else 400).
     * balances: total_value_usd + balances[] {address, symbol, decimals, balance, price_usd, value_usd}. */
    async carteraSaldos(dir) {
      if (c.plan !== 'pro') throw new Error('wallet balances need the Analyst key (COINGECKO_PRO_KEY)');
      const d = await pedir(`${c.base}/onchain/wallets/${dir}/balances?networks=solana`);
      return d?.data?.attributes ?? null;
    },
    async carteraPnl(dir) {
      if (c.plan !== 'pro') throw new Error('wallet PnL needs the Analyst key (COINGECKO_PRO_KEY)');
      const d = await pedir(`${c.base}/onchain/wallets/${dir}/pnl?networks=solana`);
      return d?.data?.attributes ?? null;
    },
    /** Recent trades of a token (Demo+; up to 300) and of a wallet on Solana (Analyst+). Attribute objects only. */
    async tradesToken(mint) {
      const d = await pedir(`${c.onchain}/networks/solana/tokens/${mint}/trades`);
      return (d?.data ?? []).map((t) => t.attributes);
    },
    async tradesCartera(dir) {
      if (c.plan !== 'pro') throw new Error('wallet trades need the Analyst key (COINGECKO_PRO_KEY)');
      const d = await pedir(`${c.base}/onchain/networks/solana/wallets/${dir}/trades`);
      return (d?.data ?? []).map((t) => t.attributes);
    },
    /** Project story and vitals (PROVEN 2026-12-07): coin page (ath, supply, volume), holder history, volume a year ago. */
    async moneda(id) {
      return pedir(`${c.base}/coins/${encodeURIComponent(id)}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false`);
    },
    /** Contract v9: Coingecko news (type news) or guides (type guides) tagged with one coin. Analyst plan and up
     * (PROVEN live 2026-12-14 with our key: HTTP 200 for jupiter-exchange-solana and bonk). English articles. */
    async noticias(id, tipo = 'news') {
      if (c.plan !== 'pro') throw new Error('news needs the Analyst key (COINGECKO_PRO_KEY)');
      const t = tipo === 'guides' ? 'guides' : 'news';
      const d = await pedir(`${c.base}/news?coin_id=${encodeURIComponent(id)}&type=${t}&per_page=10&language=en`);
      return Array.isArray(d) ? d : (Array.isArray(d?.data) ? d.data : []);
    },
    async duenosHistoria(mint) {
      if (c.plan !== 'pro') throw new Error('holder history needs the Analyst key (COINGECKO_PRO_KEY)');
      const d = await pedir(`${c.base}/onchain/networks/solana/tokens/${mint}/holders_chart?days=max`);
      return d?.data?.attributes?.token_holders_list ?? null;
    },
    async volumenHaceUnAno(id) {
      const d = await pedir(`${c.base}/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=365&interval=daily`);
      return d?.total_volumes?.[0]?.[1] ?? null;
    },
    /** Newest / trending Solana pools -> their base token mints (for demos that need a fresh example). */
    async tokensDe(lista = 'trending_pools') {
      const d = await pedir(`${c.onchain}/networks/solana/${lista}?include=base_token`);
      return [...new Set((d?.data ?? []).map((p) => p.relationships?.base_token?.data?.id?.replace(/^solana_/, '')).filter(Boolean))];
    },
    /** Contract v5: the home list from the trending Solana pools (cached 10 min, shared). Base token of each pool. */
    async tendencias(limite = 8) {
      const d = await pedir(`${c.onchain}/networks/solana/trending_pools?include=base_token`);
      return tendenciasDe(d, limite);
    },
    /** Daily USD closes for the last N days (sparkline of the widget idea). */
    async historiaUsd(id, dias = 7) {
      const d = await pedir(`${c.base}/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${dias}&interval=daily`);
      return (d?.prices ?? []).map(([t, v]) => ({ t, v }));
    },
  };
}

// Well-known Solana mints the demos accept by name (mainnet; price data only, never moved by these demos).
export const MINTS = {
  SOL: 'So11111111111111111111111111111111111111112',
  USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  USDT: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
  BONK: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
  JUP: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
  SKR: 'SKRbvo6Gf7GondiT3BbTfuRDPqLWei4j2Qy2NPGZhW3',
};
/** Mint decimals of the well-known tokens (the amount is rounded up to these); unknown mints default to 6 in cotizar. */
export const DECIMALES = { SOL: 9, USDC: 6, USDT: 6, BONK: 5, JUP: 6 };
export const mintDe = (t) => MINTS[String(t).toUpperCase()] ?? t;

/**
 * Tolerant parser of GET /networks/solana/trending_pools?include=base_token (contract v5): the base token of each
 * pool, deduplicated by mint, at most `limite` (8 in the route).
 * PROVEN live 2026-12-07 (public API, no key): data[].relationships.base_token.data.id = «solana_<mint>»,
 * included[] token attributes {address, name, symbol, image_url}, pool price_change_percentage.h24.
 * The exact included[] shape stays SUSPECTED for the keyed plan: a missing token still yields the mint.
 */
export function tendenciasDe(d, limite = 8) {
  const tope = Number.isFinite(limite) ? Math.min(Math.max(1, Math.floor(limite)), 8) : 8;
  const tokens = new Map();
  for (const it of Array.isArray(d?.included) ? d.included : []) {
    if (!it?.id) continue;
    const mint = String(it.id).replace(/^solana_/, '');
    if (mint && !tokens.has(mint)) tokens.set(mint, it.attributes ?? {});
  }
  const salida = [];
  const vistos = new Set();
  for (const p of Array.isArray(d?.data) ? d.data : []) {
    const id = p?.relationships?.base_token?.data?.id ?? p?.relationships?.base_token?.id;
    if (!id) continue;
    const mint = String(id).replace(/^solana_/, '');
    if (!mint || vistos.has(mint)) continue;
    vistos.add(mint);
    const a = tokens.get(mint) ?? {};
    salida.push({ nombre: a.name ?? null, simbolo: a.symbol ?? null, mint, imagen: a.image_url ?? null, cambio24h: numeroONulo(p?.attributes?.price_change_percentage?.h24) });
    if (salida.length >= tope) break;
  }
  return salida;
}

export const fmt = (n, dec = 2) => (n == null ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: dec, minimumFractionDigits: Math.min(dec, 2) }));
