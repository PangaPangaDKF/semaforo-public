// No network: a fake fetch stands in for CoinGecko (review 2026-12-06 fixes).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { crearCliente, crearCache, crearPresupuesto, LOTE_MINTS, tendenciasDe } from './precios.mjs';

const resp = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });

test('one failed batch keeps the prices of the other batch; all batches failing throws', async () => {
  const mints = Array.from({ length: LOTE_MINTS + 2 }, (_, i) => `M${i}`);
  const fetchImpl = async (url) => (url.includes('M0,') ? resp(500, {}) : resp(200, { data: { attributes: { token_prices: { [`M${LOTE_MINTS}`]: '2.5' } } } }));
  const cg = crearCliente({ env: {}, fetchImpl, esperaMs: 0 });
  const p = await cg.precioMintUsd(mints);
  assert.equal(p[`M${LOTE_MINTS}`], 2.5);
  assert.equal(p.M0, null);
  const caido = crearCliente({ env: {}, fetchImpl: async () => resp(500, {}), esperaMs: 0 });
  await assert.rejects(caido.precioMintUsd(['A']), /500/);
});

test('the cache key carries the plan: a public answer is not reused for the pro plan', async () => {
  const cache = crearCache();
  let llamadas = 0;
  const fetchImpl = async () => { llamadas++; return resp(200, { data: { attributes: { token_prices: { A: '1' } } } }); };
  await crearCliente({ env: {}, fetchImpl, cache }).precioMintUsd(['A']);
  await crearCliente({ env: {}, fetchImpl, cache }).precioMintUsd(['A']);
  assert.equal(llamadas, 1, 'same plan: cached');
  await crearCliente({ env: { COINGECKO_DEMO_KEY: 'x'.repeat(4) }, fetchImpl, cache }).precioMintUsd(['A']);
  assert.equal(llamadas, 2, 'other plan: asks again');
});

test('the cache TTL depends on the kind of data (contract principle 4)', async () => {
  const { TTL, ttlDeClave } = await import('./precios.mjs');
  assert.equal(ttlDeClave('pro https://x/onchain/networks/solana/tokens/M/info'), TTL.info);
  assert.equal(ttlDeClave('pro https://x/onchain/networks/solana/tokens/M/pools?page=1'), TTL.mercado);
  assert.equal(ttlDeClave('pro https://x/onchain/networks/solana/tokens/M/trades'), TTL.mercado);
  assert.equal(ttlDeClave('pro https://x/coins/jup/market_chart?vs_currency=usd'), TTL.historia);
  assert.equal(ttlDeClave('pro https://x/onchain/networks/solana/wallets/D/trades'), TTL.dev);
  assert.equal(ttlDeClave('pro https://x/onchain/wallets/D/balances?networks=solana'), TTL.cartera);
});

test('L-147: the hard-coded mints are the real ones (each verified live through CoinGecko tokens/multi on 2026-12-07)', async () => {
  const { MINTS } = await import('./precios.mjs');
  // The real Solana USDT mint (CoinGecko coingecko_coin_id «tether»). A suffix typed from memory («…McCtLpv7Rk3H») matched
  // nothing, so USDT showed RED for its issuer's freeze authority.
  assert.equal(MINTS.USDT, 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB');
  assert.equal(MINTS.USDC, 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
});

test('the shared cache is capped (LRU): many distinct keys never grow it past the cap', async () => {
  const cache = crearCache({ max: 3 });
  const cg = crearCliente({ env: {}, fetchImpl: async () => resp(200, { data: { attributes: { token_prices: {} } } }), cache });
  for (let i = 0; i < 20; i++) await cg.precioMintUsd([`M${i}`]);
  assert.ok(cache.tamano() <= 3, `size ${cache.tamano()}`);
});

test('the global upstream budget: when CG_MAX_POR_MIN calls are spent, the next one is a 429 limite', async () => {
  let llamadas = 0;
  const fetchImpl = async () => { llamadas++; return resp(200, { data: { attributes: { token_prices: {} } } }); };
  const presupuesto = crearPresupuesto({ max: 2, ahora: () => 0 });
  const cg = crearCliente({ env: {}, fetchImpl, cache: crearCache(), presupuesto });
  await cg.precioMintUsd(['A']);
  await cg.precioMintUsd(['B']);
  await assert.rejects(cg.precioMintUsd(['C']), (e) => e.codigo === 'limite' && e.status === 429);
  assert.equal(llamadas, 2, 'the spent budget stops the call before it reaches CoinGecko');
});

test('a CoinGecko 4xx/5xx whose body carries the key produces an error WITHOUT the key', async () => {
  const clave = `cg_${randomBytes(8).toString('hex')}`;
  const fetchImpl = async () => ({ ok: false, status: 500, json: async () => ({ error: `invalid key ${clave}` }) });
  const cg = crearCliente({ env: { COINGECKO_PRO_KEY: clave }, fetchImpl, esperaMs: 0, cache: crearCache() });
  await assert.rejects(cg.buscar('x'), (e) => !String(e.message).includes(clave) && !String(e.stack).includes(clave));
});

test('an upstream call that never answers is a 502 proveedor after the timeout, not a hang', async () => {
  const t0 = Date.now();
  const cg = crearCliente({ env: {}, fetchImpl: () => new Promise(() => {}), esperaMs: 0, tiempoMs: 50, cache: crearCache() });
  await assert.rejects(cg.buscar('x'), (e) => e.codigo === 'proveedor' && e.status === 502 && /in time/.test(e.message));
  assert.ok(Date.now() - t0 < 2000, 'the timeout fires fast');
});

test('the timeout aborts the signal passed to the real fetch', async () => {
  let visto = null;
  const fetchImpl = (_url, init) => new Promise((_, rechazar) => {
    visto = init.signal;
    init.signal.addEventListener('abort', () => rechazar(new Error('aborted')));
  });
  const cg = crearCliente({ env: {}, fetchImpl, esperaMs: 0, tiempoMs: 30, cache: crearCache() });
  await assert.rejects(cg.buscar('x'), (e) => e.codigo === 'proveedor');
  assert.equal(visto.aborted, true);
});

test('COINGECKO_API_KEY is a synonym of COINGECKO_PRO_KEY; PRO wins when both are set', async () => {
  const { config } = await import('./precios.mjs');
  const KIT = 'COINGECKO_API_KEY';
  const PRO = 'COINGECKO_PRO_KEY';
  const kit = `k_${randomBytes(8).toString('hex')}`;
  const pro = `k_${randomBytes(8).toString('hex')}`;
  assert.equal(config({ [KIT]: kit }).plan, 'pro');
  assert.equal(config({ [KIT]: kit }).headers['x-cg-pro-api-key'], kit);
  assert.equal(config({ [PRO]: pro, [KIT]: kit }).headers['x-cg-pro-api-key'], pro);
});

test('the onchain token page of an unlisted mint goes through the shared cache', async () => {
  let llamadas = 0;
  const fetchImpl = async () => { llamadas++; return resp(200, { data: { attributes: { name: 'X', image_url: 'i', price_usd: '1' } } }); };
  const cache = crearCache();
  const a = await crearCliente({ env: {}, fetchImpl, cache }).tokenOnchain('M');
  const b = await crearCliente({ env: {}, fetchImpl, cache }).tokenOnchain('M');
  assert.equal(a.name, 'X');
  assert.equal(b.image_url, 'i');
  assert.equal(llamadas, 1, 'one upstream call serves both');
});

// ---- v5: the same calls carry the extra fields; the trending parser is tolerant ----
test('v5 poolsMint asks for GT community data in the SAME call and keeps reports and 24 h traders', async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    return resp(200, { data: [
      { attributes: { name: 'A / SOL', reserve_in_usd: '1000', pool_created_at: '2026-01-01T00:00:00Z', community_sus_report: 3, transactions: { h24: { buyers: 12, sellers: 7 } } } },
      { attributes: { name: 'B / SOL', reserve_in_usd: '2000', pool_created_at: '2026-01-02T00:00:00Z', community_sus_report: 0, transactions: { h24: { buyers: 4, sellers: 9 } } } },
    ] });
  };
  const ps = await crearCliente({ env: {}, fetchImpl, cache: crearCache() }).poolsMint('M');
  assert.equal(urls.length, 1, 'one call');
  assert.match(urls[0], /include_gt_community_data=true/);
  assert.deepEqual(ps[0], { nombre: 'A / SOL', liquidezUsd: 1000, creado: '2026-01-01T00:00:00Z', reportes: 3, compradores24h: 12, vendedores24h: 7, direccion: null, dexId: null, dexNombre: null, volumen24hUsd: null, compras24h: null, ventas24h: null, operadores24h: null, capUsd: null });
  assert.equal(ps[1].reportes, 0);
});

test('v5 top_holders asks for pnl details in the SAME call: total_sell_count > 0 -> true, 0 -> false, null -> null', async () => {
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    return resp(200, { data: { attributes: { holders: [
      { address: 'A', percentage: '10', value: '100', total_sell_count: 3 },
      { address: 'B', percentage: '9', value: '90', total_sell_count: 0 },
      { address: 'C', percentage: '8', value: '80', total_sell_count: null },
      { address: 'D', percentage: '7', value: '70' },
    ] } } });
  };
  const m = await crearCliente({ env: {}, fetchImpl, cache: crearCache() }).mayoresDuenos('M');
  assert.equal(urls.length, 1, 'one call');
  assert.match(urls[0], /include_pnl_details=true/);
  assert.deepEqual(m.map((h) => h.vendiendo), [true, false, null, null]);
});

test('v5 tendencias: base token of each pool, deduplicated by mint, capped, with the 24 h change', () => {
  const pool = (mint, h24) => ({ attributes: { price_change_percentage: { h24 } }, relationships: { base_token: { data: { id: `solana_${mint}`, type: 'token' } } } });
  const token = (mint, name) => ({ id: `solana_${mint}`, type: 'token', attributes: { address: mint, name, symbol: name, image_url: `img-${name}` } });
  const data = [pool('AAA', '5.5'), pool('AAA', '9.9'), ...Array.from({ length: 9 }, (_, i) => pool(`M${i}`, String(i)))];
  const included = [token('AAA', 'A'), ...Array.from({ length: 9 }, (_, i) => token(`M${i}`, `N${i}`))];
  const r = tendenciasDe({ data, included });
  assert.equal(r.length, 8);
  assert.equal(new Set(r.map((x) => x.mint)).size, r.length);
  assert.deepEqual(r[0], { nombre: 'A', simbolo: 'A', mint: 'AAA', imagen: 'img-A', cambio24h: 5.5 });
  assert.equal(tendenciasDe({ data, included }, 2).length, 2);
  // A response without included[] still gives the mint, never a crash (the exact included shape is SUSPECTED).
  assert.deepEqual(tendenciasDe({ data: [pool('BBB', null)] }), [{ nombre: null, simbolo: null, mint: 'BBB', imagen: null, cambio24h: null }]);
  assert.deepEqual(tendenciasDe(null), []);
});

test('v5 attribution is the verbatim guide phrase', async () => {
  const { ATRIBUCION } = await import('./precios.mjs');
  assert.equal(ATRIBUCION, 'Powered by Coingecko API');
});

// B1.3 (2026-12-11): one CoinGecko call, retry included, must end well inside the app's 20 s timeout
// (app/src/features/semaforo/data-access/api.ts). The old retry could wait 8 s + 20 s + 8 s.
test('a 429 retry: the whole call (both attempts and the wait) ends inside PRESUPUESTO_REINTENTO_MS, well under 20 s', async () => {
  const { PRESUPUESTO_REINTENTO_MS } = await import('./precios.mjs');
  assert.ok(PRESUPUESTO_REINTENTO_MS <= 15_000, 'the budget leaves at least 5 s of the app timeout');
  let llamadas = 0;
  const cg = crearCliente({ env: {}, fetchImpl: async () => { llamadas++; return resp(429, {}); }, cache: crearCache() });
  const t0 = Date.now();
  await assert.rejects(cg.buscar('x'), /rate limit/);
  const ms = Date.now() - t0;
  assert.equal(llamadas, 2, 'one retry after the first 429');
  assert.ok(ms < PRESUPUESTO_REINTENTO_MS, `the call took ${ms} ms`);
});

test('a 429 retry never starts when it cannot fit in the budget (slow first answer, fake clock)', async () => {
  const { PRESUPUESTO_REINTENTO_MS } = await import('./precios.mjs');
  let reloj = 0;
  const dormidos = [];
  let llamadas = 0;
  // Each upstream answer takes 7.5 s of fake time and is a 429.
  const fetchImpl = async () => { llamadas++; reloj += 7_500; return resp(429, {}); };
  const cg = crearCliente({ env: {}, fetchImpl, cache: crearCache(), ahora: () => reloj, dormir: async (ms) => { dormidos.push(ms); reloj += ms; } });
  await assert.rejects(cg.buscar('x'), /rate limit/);
  assert.equal(llamadas, 1, 'no second attempt: it would not fit');
  assert.deepEqual(dormidos, []);
  assert.ok(reloj <= PRESUPUESTO_REINTENTO_MS, `fake time spent: ${reloj} ms`);
});

test('a 429 retry that fits: the second attempt gets only what is left of the budget', async () => {
  const { PRESUPUESTO_REINTENTO_MS, ESPERA_429_MS } = await import('./precios.mjs');
  let reloj = 0;
  let llamadas = 0;
  const fetchImpl = async () => { llamadas++; reloj += 1_000; return llamadas === 1 ? resp(429, {}) : resp(200, { coins: [] }); };
  const cg = crearCliente({ env: {}, fetchImpl, cache: crearCache(), ahora: () => reloj, dormir: async (ms) => { reloj += ms; } });
  assert.deepEqual(await cg.buscar('x'), { coins: [] });
  assert.equal(llamadas, 2);
  assert.equal(reloj, 2_000 + ESPERA_429_MS);
  assert.ok(reloj <= PRESUPUESTO_REINTENTO_MS);
});
