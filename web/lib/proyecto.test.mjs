import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buscarProyectos, informeCompleto, investigarToken, estadoDeProyecto, carteraDe, resolverPerfil, esMint, tendenciasDeMercado, ATRIBUCION_DATOS, ATRIBUCION_ONCHAIN, ATRIBUCION_URL } from './proyecto.mjs';
import { PERFILES } from '../core/semaforo.mjs';
import { crearCliente, crearCache, ttlDeClave, TTL } from '../core/precios.mjs';

const MINT = 'Mint1111111111111111111111111111111111111111';
const DEV = 'Dev11111111111111111111111111111111111111111';
const OTRO = 'Otro1111111111111111111111111111111111111111';

function clienteFalso(o = {}) {
  return {
    async monedaPorContrato(mint) { return o.ficha ?? { id: 'coin-x', name: 'X', symbol: 'XX', image: { small: 'img' }, platforms: { solana: mint }, market_cap_rank: 5, market_data: { current_price: { usd: 1.5 }, price_change_percentage_24h: 3 } }; },
    async infoMint() { return o.info ?? { mint_authority: 'no', freeze_authority: 'no', gt_score: 80, developer_address: DEV, developer_holding_percentage: 2, holders: { count: 10, distribution_percentage: { top_10: '10' } } }; },
    async poolsMint() { return o.pools ?? [{ liquidezUsd: 500_000, creado: '2026-01-01T00:00:00Z' }]; },
    async tradesToken() { return o.trades ?? []; },
    async tradesCartera() { return o.tradesDev ?? []; },
    async moneda() { return o.coin ?? { market_data: {} }; },
    async duenosHistoria() { return o.duenos ?? null; },
    async volumenHaceUnAno() { return o.vol ?? null; },
    async buscar() { return o.busqueda ?? { coins: [] }; },
    async carteraSaldos() { return o.saldos ?? { total_value_usd: 10, balances: [] }; },
    async mayoresDuenos() { return o.mayores ?? []; },
  };
}

test('a pasted mint resolves directly; a name only keeps Solana tokens', async () => {
  const directo = await buscarProyectos({ q: MINT, cliente: clienteFalso() });
  assert.equal(directo.length, 1);
  assert.equal(directo[0].mint, MINT);
  assert.equal(directo[0].rank, 5);

  const porNombre = clienteFalso({
    busqueda: { coins: [{ id: 'a', name: 'A', symbol: 'A', large: 'ia', market_cap_rank: 1 }, { id: 'b', name: 'B', symbol: 'B', thumb: 'tb', market_cap_rank: 2 }] },
  });
  porNombre.moneda = async (id) => (id === 'a' ? { platforms: { solana: OTRO } } : { platforms: {} });
  const r = await buscarProyectos({ q: 'token', cliente: porNombre });
  assert.equal(r.length, 1);
  assert.equal(r[0].id, 'a');
  assert.equal(r[0].mint, OTRO);
});

test('a broken optional piece greys instead of crashing the report', async () => {
  const roto = clienteFalso();
  roto.infoMint = async () => { throw new Error('down'); };
  roto.tradesCartera = async () => { throw new Error('needs Analyst'); };
  const r = await informeCompleto({ cliente: roto, mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(r.mint, MINT);
  assert.equal(r.atribucion, ATRIBUCION_DATOS);
  assert.equal(r.atribucionUrl, ATRIBUCION_URL);
  assert.equal(r.creador.direccion, null);
  assert.equal(r.creador.ventas, null);
  assert.ok(r.informe.global);
});

test('the full report carries the ficha, the creator and the story', async () => {
  const cliente = clienteFalso({
    info: { mint_authority: 'no', freeze_authority: 'no', gt_score: 80, developer_address: DEV, developer_holding_percentage: 2, holders: { count: 10, distribution_percentage: { top_10: '10' } } },
    coin: { market_data: { current_price: { usd: 1.5 }, price_change_percentage_24h: 3, ath_date: { usd: '2025-01-01T00:00:00Z' }, ath_change_percentage: { usd: -10 } } },
    tradesDev: [{ from_token_address: OTRO, to_token_address: MINT, volume_in_usd: '5' }],
  });
  const r = await informeCompleto({ cliente, mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(r.nombre, 'X');
  assert.equal(r.simbolo, 'XX');
  assert.equal(r.precioUsd, 1.5);
  assert.equal(r.cambio24h, 3);
  assert.equal(r.creador.direccion, DEV);
  assert.equal(r.creador.pct, 2);
  assert.equal(r.creador.ventas, 0);
  assert.match(r.historia, /2025-01-01/);
  assert.equal(r.informe.perfil, 'Normal');
});

test('resolverPerfil accepts the three names and a validated custom object', () => {
  assert.equal(resolverPerfil('prudente'), PERFILES.prudente);
  assert.equal(resolverPerfil(undefined), PERFILES.normal);
  const custom = resolverPerfil({ top10Rojo: 80, top10Amarillo: 50, liquidezRoja: 10_000, liquidezAmarilla: 100_000, edadMinDias: 7, devMaxPct: 15, gtMin: 40, ventaMaxPct: 70 });
  assert.equal(custom.nombreEn, 'Custom');
  assert.throws(() => resolverPerfil('inventado'), (e) => e.codigo === 'entrada');
  assert.throws(() => resolverPerfil({ top10Rojo: 101 }), (e) => e.codigo === 'entrada' && e.status === 400);
});

test('prototype names are not profiles; NaN or a string in a custom profile is a 400', () => {
  for (const nombre of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
    assert.throws(() => resolverPerfil(nombre), (e) => e.codigo === 'entrada' && e.status === 400);
  }
  const base = { top10Rojo: 80, top10Amarillo: 50, liquidezRoja: 10_000, liquidezAmarilla: 100_000, edadMinDias: 7, devMaxPct: 15, gtMin: 40, ventaMaxPct: 70 };
  assert.throws(() => resolverPerfil({ ...base, top10Rojo: NaN }), (e) => e.codigo === 'entrada' && e.status === 400);
  assert.throws(() => resolverPerfil({ ...base, gtMin: '40' }), (e) => e.codigo === 'entrada' && e.status === 400);
});

test('estadoDeProyecto returns the color and carteraDe shapes the latest trades', async () => {
  const estado = await estadoDeProyecto({ cliente: clienteFalso(), mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(estado.global, 'verde');

  const saldos = { total_value_usd: 42, balances: [{ address: MINT, symbol: 'XX', balance: '7', value_usd: 42 }] };
  const trades = [{ kind: 'sell', from_token_address: MINT, to_token_address: OTRO, volume_in_usd: '12', block_timestamp: '2026-12-07T01:00:00Z', tx_hash: 'H1' }];
  const c = await carteraDe({ cliente: clienteFalso({ saldos, tradesDev: trades }), dir: DEV });
  assert.equal(c.totalUsd, 42);
  assert.equal(c.filas[0].simbolo, 'XX');
  assert.equal(c.ultimas[0].tipo, 'venta');
  assert.equal(c.ultimas[0].simbolo, 'XX');
  assert.equal(c.atribucion, ATRIBUCION_DATOS);
  assert.equal(c.atribucionUrl, ATRIBUCION_URL);

  await assert.rejects(carteraDe({ cliente: (() => { const c = clienteFalso(); c.carteraSaldos = async () => null; return c; })(), dir: DEV }), /balances/);
  assert.equal(esMint(MINT), true);
  assert.equal(esMint('no es una mint'), false);
});

test('a token not listed on Coingecko: name, symbol, image and price come from the onchain token page', async () => {
  const resp = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });
  const llamadas = [];
  const fetchImpl = async (url) => {
    llamadas.push(url);
    if (url.includes('/coins/solana/contract/')) return resp(404, {});
    if (url.endsWith(`/networks/solana/tokens/${MINT}`)) return resp(200, { data: { attributes: { name: 'PumpCat', symbol: 'PCAT', image_url: 'https://img.example/pcat.png', price_usd: '0.001' } } });
    if (url.includes(`/tokens/${MINT}/info`)) return resp(404, {});
    if (url.includes(`/tokens/${MINT}/pools`)) return resp(200, { data: [] });
    if (url.includes(`/tokens/${MINT}/trades`)) return resp(200, { data: [] });
    return resp(404, {});
  };
  const cliente = crearCliente({ env: {}, fetchImpl, cache: crearCache() });
  const r = await informeCompleto({ cliente, mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(r.nombre, 'PumpCat');
  assert.equal(r.simbolo, 'PCAT');
  assert.ok(r.imagen, 'image is not empty');
  assert.equal(r.precioUsd, 0.001);
  assert.ok(llamadas.some((u) => u.endsWith(`/networks/solana/tokens/${MINT}`)), 'asked the onchain token page after the 404');
  const antes = llamadas.filter((u) => u.endsWith(`/networks/solana/tokens/${MINT}`)).length;
  await informeCompleto({ cliente, mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(llamadas.filter((u) => u.endsWith(`/networks/solana/tokens/${MINT}`)).length, antes, 'the shared cache serves the second report');
});

// ---- v4 project wallets ----
const resp = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });

function fetchBase(url) {
  if (url.includes('/coins/solana/contract/')) return resp(200, { id: 'coin-x', name: 'X', symbol: 'XX', image: { small: 'img' }, market_data: { current_price: { usd: 1.5 } } });
  if (url.includes('/tokens/') && url.includes('/info')) return resp(200, { data: { attributes: { mint_authority: 'no', freeze_authority: 'no', gt_score: 80, developer_address: DEV, developer_holding_percentage: 2, holders: { count: 10, distribution_percentage: { top_10: '10' } } } } });
  if (url.includes('/tokens/') && url.includes('/pools')) return resp(200, { data: [] });
  if (url.includes('/tokens/') && url.includes('/trades')) return resp(200, { data: [] });
  if (url.includes(`/wallets/${DEV}/trades`)) return resp(200, { data: [] });
  if (url.includes('/holders_chart')) return resp(200, { data: { attributes: { token_holders_list: [] } } });
  if (url.includes('/coins/coin-x/market_chart')) return resp(200, { total_volumes: [] });
  if (url.includes('/coins/coin-x')) return resp(200, { market_data: {} });
  return resp(404, {});
}

const fetchProyecto = (topHolders) => async (url, init) =>
  url.includes('top_holders') ? topHolders(url, init) : fetchBase(url);

test('carteras: the creator is reused and the 5 biggest holders are mapped (extra holders are cut)', async () => {
  const mayores = Array.from({ length: 7 }, (_, i) => ({ direccion: `Dir${i}`, pct: 20 - i, valorUsd: 1000 - i, etiqueta: i === 1 ? 'Whale' : null }));
  const r = await informeCompleto({ cliente: clienteFalso({ mayores }), mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.deepEqual(r.carteras.creador, r.creador);
  assert.equal(r.carteras.creador.direccion, DEV);
  assert.equal(r.carteras.creador.pct, 2);
  assert.equal(r.carteras.mayores.length, 5);
  assert.deepEqual(r.carteras.mayores[1], { direccion: 'Dir1', pct: 19, valorUsd: 999, etiqueta: 'Whale', tipo: 'etiquetada', queEs: 'Coingecko label: Whale.' });
  assert.match(r.carteras.nota, /pools or exchanges/);
  assert.doesNotMatch(r.carteras.nota, /could not read/);

  const es = await informeCompleto({ cliente: clienteFalso({ mayores }), mint: MINT, lang: 'es', ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.match(es.carteras.nota, /reservas de liquidez/);
});

test('carteras with the real client: top_holders is read, mapped and served from the shared cache', async () => {
  const llamadas = [];
  const fetchImpl = fetchProyecto(() => resp(200, { data: { attributes: { holders: [
    { rank: 1, address: DEV, label: null, amount: '1700', percentage: '24.78', value: '362100000' },
    { rank: 2, address: OTRO, label: 'Exchange', amount: '1683', percentage: 24.52, value: 358400000 },
  ] } } }));
  const cliente = crearCliente({ env: {}, fetchImpl: async (url, init) => { llamadas.push(url); return fetchImpl(url, init); }, cache: crearCache() });
  const r = await informeCompleto({ cliente, mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.deepEqual(r.carteras.mayores, [
    { direccion: DEV, pct: 24.78, valorUsd: 362100000, etiqueta: null, vendiendo: null, tipo: 'creador', queEs: 'The creator of the token.' },
    { direccion: OTRO, pct: 24.52, valorUsd: 358400000, etiqueta: 'Exchange', vendiendo: null, tipo: 'etiquetada', queEs: 'Coingecko label: Exchange.' },
  ]);
  assert.match(r.carteras.nota, /does not mark them/);
  assert.doesNotMatch(r.carteras.nota, /could not read/);
  const antes = llamadas.filter((u) => u.includes('top_holders')).length;
  assert.equal(antes, 1);
  assert.ok(llamadas.some((u) => u.includes('top_holders?holders=10')), 'v6 asks for 10 in the same call');
  await informeCompleto({ cliente, mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(llamadas.filter((u) => u.includes('top_holders')).length, antes, 'the shared cache serves the second report');
});

test('top_holders is cached 1 h per mint (the info TTL)', () => {
  assert.equal(ttlDeClave('pro https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/X/top_holders?holders=10'), TTL.info);
});

test('carteras: a 4xx or 5xx from top_holders never breaks the report: mayores [] and the note says it', async () => {
  for (const status of [400, 500]) {
    const cliente = crearCliente({ env: {}, fetchImpl: fetchProyecto(() => resp(status, {})), cache: crearCache() });
    const r = await informeCompleto({ cliente, mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
    assert.deepEqual(r.carteras.mayores, []);
    assert.match(r.carteras.nota, /could not read the biggest holders/);
    assert.ok(r.informe.global, 'the report is still there');
  }
});

test('carteras: a top_holders that never answers times out (8 s by default) and reads as no data, not a hang', async () => {
  const fetchImpl = fetchProyecto((url, init = {}) => new Promise((_, rechazar) => {
    init.signal?.addEventListener('abort', () => rechazar(new Error('aborted')));
  }));
  const cliente = crearCliente({ env: {}, fetchImpl, cache: crearCache(), tiempoMs: 30 });
  const r = await informeCompleto({ cliente, mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.deepEqual(r.carteras.mayores, []);
  assert.match(r.carteras.nota, /could not read the biggest holders/);
});

// ---- v5 ----
test('v5 acceptance: top_holders with null pnl fields gives vendiendo null (never false) in carteras.mayores', async () => {
  const fetchImpl = fetchProyecto(() => resp(200, { data: { attributes: { holders: [
    { rank: 1, address: DEV, label: null, percentage: '20', value: '100', total_sell_count: null },
    { rank: 2, address: OTRO, label: null, percentage: '10', value: '50', total_sell_count: 2 },
  ] } } }));
  const cliente = crearCliente({ env: {}, fetchImpl, cache: crearCache() });
  const r = await informeCompleto({ cliente, mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(r.carteras.mayores[0].vendiendo, null);
  assert.equal(r.carteras.mayores[1].vendiendo, true);
});

test('v5 attribution: the verbatim string everywhere; onchain routes add the GeckoTerminal sibling', async () => {
  assert.equal(ATRIBUCION_DATOS, 'Powered by Coingecko API');
  assert.equal(ATRIBUCION_ONCHAIN, 'On-chain data provided by GeckoTerminal');
  const proyecto = await informeCompleto({ cliente: clienteFalso(), mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(typeof proyecto.atribucion, 'string');
  assert.equal(proyecto.atribucion, 'Powered by Coingecko API');
  assert.equal(proyecto.atribucionOnchain, 'On-chain data provided by GeckoTerminal');
  const cartera = await carteraDe({ cliente: clienteFalso(), dir: DEV });
  assert.equal(typeof cartera.atribucion, 'string');
  assert.equal(cartera.atribucionOnchain, 'On-chain data provided by GeckoTerminal');
});

test('v5 tendencias: the response carries the list and both attribution strings', async () => {
  const cliente = { async tendencias(limite) { return Array.from({ length: limite }, (_, i) => ({ nombre: `N${i}`, simbolo: `S${i}`, mint: `M${i}`, imagen: null, cambio24h: i })); } };
  const r = await tendenciasDeMercado({ cliente });
  assert.equal(r.resultados.length, 8);
  assert.equal(typeof r.atribucion, 'string');
  assert.equal(r.atribucion, 'Powered by Coingecko API');
  assert.equal(r.atribucionOnchain, 'On-chain data provided by GeckoTerminal');
  assert.equal(r.atribucionUrl, ATRIBUCION_URL);
});

test('v5 the project report carries the second opinion and the what-it-measures block', async () => {
  const r = await informeCompleto({ cliente: clienteFalso(), mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(r.informe.segundaOpinion.fuente, 'GT Score (GeckoTerminal)');
  assert.equal(r.informe.segundaOpinion.puntos, 80);
  for (const a of r.informe.areas) assert.ok(a.queMide?.texto && Array.isArray(a.queMide.fuentes));
});

// ---- v6 ----
test('v6 mayoresDuenos is asked for 10 in one call; the screen still shows 5, each with tipo and queEs', async () => {
  let pedido = null;
  const cliente = clienteFalso();
  cliente.mayoresDuenos = async (mint, holders) => {
    pedido = { mint, holders };
    return Array.from({ length: 10 }, (_, i) => ({ direccion: i === 1 ? DEV : `Dir${i}`, pct: 10 - i, valorUsd: 50, etiqueta: i === 0 ? 'lp' : i === 2 ? 'Exchange' : null, vendiendo: null }));
  };
  const r = await informeCompleto({ cliente, mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.deepEqual(pedido, { mint: MINT, holders: 10 });
  assert.equal(r.carteras.mayores.length, 5);
  assert.deepEqual(r.carteras.mayores.map((h) => h.tipo), ['lp', 'creador', 'etiquetada', 'desconocida', 'desconocida']);
  assert.match(r.carteras.mayores[0].queEs, /Liquidity reserve/);
  assert.match(r.carteras.mayores[1].queEs, /creator/);
  assert.match(r.carteras.mayores[2].queEs, /Exchange/);
  assert.match(r.carteras.mayores[3].queEs, /No label/);
  // The 10 holders sum 55; without the LP of 10% the top 10 sum 45.
  const duenos = r.informe.areas.find((a) => a.id === 'duenos');
  assert.ok(duenos.razones.some((x) => /the top 10 hold 45\.0%/.test(x)), JSON.stringify(duenos.razones));
});

test('v6 cartera queEs: no trades with value is sin-operaciones, trades is con-operaciones, a failed trades call is null', async () => {
  const saldos = { total_value_usd: 42, balances: [] };
  const sin = await carteraDe({ cliente: clienteFalso({ saldos, tradesDev: [] }), dir: DEV });
  assert.equal(sin.queEs.tipo, 'sin-operaciones');
  assert.match(sin.queEs.texto, /vault, treasury, exchange or reserve/);
  const con = await carteraDe({ cliente: clienteFalso({ saldos, tradesDev: [{ kind: 'buy', to_token_address: MINT, volume_in_usd: '1' }] }), dir: DEV });
  assert.equal(con.queEs.tipo, 'con-operaciones');
  const rota = clienteFalso({ saldos });
  rota.tradesCartera = async () => { throw new Error('down'); };
  const sinDato = await carteraDe({ cliente: rota, dir: DEV });
  assert.equal(sinDato.queEs.tipo, null);
  assert.deepEqual(sinDato.ultimas, []);
  const es = await carteraDe({ cliente: clienteFalso({ saldos, tradesDev: [] }), dir: DEV, lang: 'es' });
  assert.match(es.queEs.texto, /bóveda, tesorería, exchange o reserva/);
});

test('v6 acceptance: a 429 on the token info reads as no-se-pudo-preguntar, never «CoinGecko does not know this token»', async () => {
  const fetchImpl = async (url) => {
    if (url.includes('/tokens/') && url.includes('/info')) return resp(429, {});
    return fetchBase(url);
  };
  const cliente = crearCliente({ env: {}, fetchImpl, cache: crearCache(), esperaMs: 0 });
  const r = await informeCompleto({ cliente, mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.ok(r.informe.areas.length > 0);
  assert.ok(r.informe.areas.every((a) => a.porQueFalta?.causa === 'no-se-pudo-preguntar'), JSON.stringify(r.informe.areas));
  assert.doesNotMatch(JSON.stringify(r), /does not know this token|no conoce este token/i);
});

test('v6 memecoin through the full report: BONK-like categories are a memecoin, JUP is not', async () => {
  const bonk = await informeCompleto({ cliente: clienteFalso({ coin: { categories: ['Meme', 'Solana Meme'], market_data: {} } }), mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(bonk.informe.memecoin.es, true);
  assert.ok(bonk.informe.memecoin.senales.includes('categoria-meme'));
  const jup = await informeCompleto({ cliente: clienteFalso({ coin: { categories: ['Exchange-based Tokens'], market_data: {} } }), mint: MINT, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(jup.informe.memecoin.es, false);
});

test('the alert colour is the token page colour (a stale token is red in both, not green in alerts)', async () => {
  const ahora = Date.parse('2026-12-07T12:00:00Z');
  const trades = [{ kind: 'buy', from_token_address: OTRO, to_token_address: MINT, volume_in_usd: '5', block_timestamp: '2026-11-01T00:00:00Z', tx_hash: 'H0' }];
  const pagina = await informeCompleto({ cliente: clienteFalso({ trades }), mint: MINT, ahora });
  const alerta = await estadoDeProyecto({ cliente: clienteFalso({ trades }), mint: MINT, ahora });
  assert.equal(pagina.informe.global, 'rojo');
  assert.equal(alerta.global, pagina.informe.global);
});

test('a red rug-pull warning caps the verdict at red on the page AND in alerts (Gemini review D, 2026-12-12)', async () => {
  const ahora = Date.parse('2026-12-07T12:00:00Z');
  const o = { coin: { market_data: { ath_change_percentage: { usd: -99.5 } } }, pools: [{ liquidezUsd: 30_000, creado: '2025-01-01T00:00:00Z' }] };
  const r = await informeCompleto({ cliente: clienteFalso(o), mint: MINT, ahora });
  assert.equal(r.alertaRug.nivel, 'rojo');
  assert.equal(r.informe.global, 'rojo');
  assert.ok(r.informe.salud == null || r.informe.salud <= 39);
  assert.match(r.informe.resumen, /rugged|abandoned/);
  assert.equal((await estadoDeProyecto({ cliente: clienteFalso(o), mint: MINT, ahora })).global, 'rojo');
});

test('contract v9: the research agent reads news and guides with the coin id and reports every step', async () => {
  const pedidas = [];
  const cliente = clienteFalso({ coin: { name: 'X', symbol: 'xx', description: { en: 'X is a test coin. It exists.' }, links: { twitter_screen_name: 'xcoin' }, market_data: {} } });
  cliente.plan = 'pro';
  cliente.noticias = async (id, tipo) => { pedidas.push([id, tipo]); return tipo === 'news' ? [{ title: 'XX rallies', url: 'https://n.example/1', source_name: 'N', posted_at: '2026-12-13T00:00:00Z', type: 'news' }] : []; };
  const r = await investigarToken({ cliente, mint: MINT, lang: 'en', ahora: Date.parse('2026-12-14T12:00:00Z') });
  assert.deepEqual(pedidas.sort(), [['coin-x', 'guides'], ['coin-x', 'news']]);
  assert.equal(r.mint, MINT);
  assert.equal(r.atribucion, ATRIBUCION_DATOS);
  assert.ok(['verde', 'amarillo', 'rojo', 'gris'].includes(r.global));
  assert.equal(r.historia.descripcion, 'X is a test coin. It exists.');
  assert.equal(r.noticias[0].sobreEste, true);
  assert.equal(r.x[0].url, 'https://x.com/xcoin');
  assert.deepEqual(r.pasos.map((p) => p.estado), ['ok', 'ok', 'vacio', 'ok', 'ok']);
});

test('contract v9: without the Analyst key the news steps say «fallo», never «nothing found»', async () => {
  const cliente = clienteFalso({ coin: { name: 'X', symbol: 'xx', market_data: {} } });
  cliente.plan = 'publica';
  const r = await investigarToken({ cliente, mint: MINT, lang: 'en' });
  assert.deepEqual(r.pasos.filter((p) => p.estado === 'fallo').map((p) => p.id), ['noticias', 'guias']);
  await assert.rejects(investigarToken({ cliente, mint: 'nope', lang: 'en' }), /invalid mint/);
});

test('SOL (wSOL mint) is judged as the native coin: wSOL holders and «creator» grey with the reason, story from «solana»', async () => {
  const WSOL = 'So11111111111111111111111111111111111111112';
  const pedidas = [];
  const c = clienteFalso({
    ficha: { id: 'wrapped-solana', name: 'Wrapped SOL', symbol: 'wsol', image: { small: 'wimg' }, platforms: { solana: WSOL }, market_data: {} },
    // The live shape of 2026-12-14: top 10 hold 61% (programs and pools) -> «Who holds it» yellow before this fix.
    info: { mint_authority: 'no', freeze_authority: 'no', gt_score: 90, developer_address: null, holders: { count: 3_000_000, distribution_percentage: { top_10: '61' } } },
    pools: [{ liquidezUsd: 50_000_000, creado: '2023-01-01T00:00:00Z' }],
  });
  c.moneda = async (id) => { pedidas.push(id); return { id, image: { small: 'solimg' }, market_data: {} }; };
  const r = await informeCompleto({ cliente: c, mint: WSOL, lang: 'en', ahora: Date.parse('2026-12-14T12:00:00Z') });
  assert.deepEqual(pedidas, ['solana'], 'coin page of SOL, not wrapped-solana');
  assert.deepEqual([r.nombre, r.simbolo, r.nativo, r.imagen], ['Solana', 'SOL', true, 'solimg']);
  const area = (id) => r.informe.areas.find((a) => a.id === id);
  assert.equal(area('duenos').color, 'gris');
  assert.match(area('duenos').razones[0], /WRAPPED SOL/);
  assert.equal(area('duenos').puntos, null);
  assert.equal(area('creador').color, 'gris');
  assert.match(area('creador').razones[0], /native coin of the Solana network/);
  assert.notEqual(r.informe.global, 'amarillo', 'no longer yellow only because of wSOL holders');
  assert.equal(r.informe.nativo, true);
  assert.match(r.informe.resumen, /^SOL is the native coin of Solana: it pays the fee \(gas\)/);

  // Any other mint keeps the normal rules (the same 61% is yellow).
  const otro = await informeCompleto({ cliente: clienteFalso({ info: { mint_authority: 'no', freeze_authority: 'no', gt_score: 90, developer_address: DEV, developer_holding_percentage: 1, holders: { count: 10, distribution_percentage: { top_10: '61' } } } }), mint: MINT, lang: 'en' });
  assert.notEqual(otro.informe.areas.find((a) => a.id === 'duenos').color, 'gris');
  assert.equal(otro.nativo, false);
  assert.equal(otro.informe.nativo, undefined);
});

test('searching «sol», «solana» or «$SOL» puts Solana first, once, never «Wrapped SOL»', async () => {
  const WSOL = 'So11111111111111111111111111111111111111112';
  const c = clienteFalso({ busqueda: { coins: [] } });
  c.moneda = async (id) => (id === 'solana' ? { id, image: { small: 'solimg' }, market_cap_rank: 7 } : { platforms: {} });
  c.buscarPools = async () => ({ pools: [], incluidos: [] });
  for (const q of ['sol', 'Solana', '$SOL', 'wsol']) {
    const r = await buscarProyectos({ q, cliente: c });
    assert.deepEqual([r[0].nombre, r[0].simbolo, r[0].mint, r[0].imagen, r[0].rank, r[0].nativo], ['Solana', 'SOL', WSOL, 'solimg', 7, true], q);
    assert.equal(r.filter((x) => x.mint === WSOL).length, 1, q);
  }
  const pegado = await buscarProyectos({ q: WSOL, cliente: c });
  assert.equal(pegado[0].nombre, 'Solana');
  const otra = await buscarProyectos({ q: 'solar', cliente: c });
  assert.equal(otra.some((x) => x.mint === WSOL), false);
});

test('stress matrix: USDC is not red; its issuer power is yellow with Circle named; any other mint keeps red', async () => {
  const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
  // Live shape 2026-12-14: freeze and mint authority set, 9.7M owners, top 10 at 42%.
  const info = { mint_authority: 'yes', freeze_authority: 'yes', gt_score: 79, developer_address: null, holders: { count: 9_690_823, distribution_percentage: { top_10: '42' } } };
  const pools = [{ liquidezUsd: 50_000_000, creado: '2021-01-01T00:00:00Z' }];
  const c = clienteFalso({ info, pools, ficha: { id: 'usd-coin', name: 'USDC', symbol: 'usdc', platforms: { solana: USDC }, market_data: {} } });
  for (const lang of ['en', 'es']) {
    const r = await informeCompleto({ cliente: c, mint: USDC, lang, ahora: Date.parse('2026-12-14T12:00:00Z') });
    const reglas = r.informe.areas.find((a) => a.id === 'reglas');
    assert.equal(reglas.color, 'amarillo', lang);
    assert.match(reglas.razones[0], lang === 'en' ? /regulated stablecoin: its issuer \(Circle\) can freeze/ : /stablecoin regulada: su emisor \(Circle\) puede congelar/);
    assert.notEqual(r.informe.global, 'rojo', lang);
  }
  const otro = await informeCompleto({ cliente: clienteFalso({ info, pools }), mint: MINT, lang: 'en' });
  assert.equal(otro.informe.areas.find((a) => a.id === 'reglas').color, 'rojo');
});
