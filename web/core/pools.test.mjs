import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { impactoEstimado, motivoSospecha, nivelSlippage, nombreDex, poolsDetalle, rankingDeBusqueda } from './pools.mjs';

const AHORA = Date.parse('2026-12-14T12:00:00Z');
const REAL = '9cRCn9rGT8V2imeM2BaKs13yhMEais3ruM3rPvTGpump';
const FALSO = 'GvmPaRxZRRZob11111111111111111111111111111';
const CLON = '8B3UJbbPWfg2D11111111111111111111111111111';
// Numbers copied from the live /onchain/search/pools?query=ansem answer of 2026-12-14.
const pool = (base, dex, res, vol, mc, fdv, buys, sells, traders, creado) => ({
  attributes: { reserve_in_usd: String(res), volume_usd: { h24: String(vol) }, market_cap_usd: mc, fdv_usd: String(fdv), base_token_price_usd: '0.0176', price_change_percentage: { h24: '-3.2' }, pool_created_at: creado, transactions: { h24: { buys, sells, unique_traders: traders } } },
  relationships: { base_token: { data: { id: `solana_${base}` } }, dex: { data: { id: dex } } },
});
const POOLS = [
  pool(FALSO, 'raydium-clmm', 318994167, 68936, null, 317225971, 5, 5, 2, '2026-07-09T00:00:00Z'),
  pool(CLON, 'pumpswap', 5432, 81, 4191, 4191, 102, 56, 60, '2026-07-07T00:00:00Z'),
  pool(REAL, 'pumpswap', 680694, 128263, '17660246', 17660035, 1302, 1310, 567, '2026-06-16T00:00:00Z'),
  pool(REAL, 'meteora', 105688, 57715, '17660171', 17659959, 772, 875, 597, '2026-06-28T00:00:00Z'),
];
const INCLUIDOS = [
  { id: `solana_${REAL}`, type: 'token', attributes: { name: 'The Black Bull', symbol: 'ANSEM', image_url: 'https://coin-images.coingecko.com/coins/images/1/large/a.jpeg', coingecko_coin_id: 'the-black-bull' } },
  { id: `solana_${FALSO}`, type: 'token', attributes: { name: 'ANSEM', symbol: 'ANSEM', image_url: 'missing.png' } },
  { id: 'meteora', type: 'dex', attributes: { name: 'Meteora' } },
];

describe('pools: credibility, slippage and search ranking', () => {
  it('a reserve bigger than the token value, or a big pot with almost no traders, is not credible', () => {
    assert.equal(motivoSospecha({ liquidezUsd: 318994167, capUsd: 317225971, operadores24h: 2 }), 'mayor-que-valor');
    assert.equal(motivoSospecha({ liquidezUsd: 900000, capUsd: null, operadores24h: 3 }), 'pocos-operadores');
    assert.equal(motivoSospecha({ liquidezUsd: 900000, capUsd: null, operadores24h: null }), null, 'unknown traders alone are not a suspicion');
    assert.equal(motivoSospecha({ liquidezUsd: 5432, capUsd: 4191, operadores24h: 60 }), 'mayor-que-valor');
  });

  it('slippage tiers and the $500 estimate; no data is grey, never green', () => {
    assert.equal(nivelSlippage(null), 'gris');
    assert.equal(nivelSlippage(0), 'gris');
    assert.equal(nivelSlippage(9_999), 'rojo');
    assert.equal(nivelSlippage(14_389), 'amarillo');
    assert.equal(nivelSlippage(50_000), 'verde');
    assert.equal(impactoEstimado(14_389), 6.5);
    assert.equal(impactoEstimado(1_381_083), 0.1);
    assert.equal(impactoEstimado(null), null);
  });

  it('search: one row per mint, the real coin first, the fake-reserve pool last, its icon kept', () => {
    const r = rankingDeBusqueda(POOLS, INCLUIDOS, { ahora: AHORA });
    assert.deepEqual(r.map((x) => x.mint), [REAL, CLON, FALSO]);
    assert.equal(r[0].nombre, 'The Black Bull');
    assert.equal(r[0].imagen, 'https://coin-images.coingecko.com/coins/images/1/large/a.jpeg');
    assert.equal(r[0].id, 'the-black-bull');
    assert.equal(r[0].liquidezUsd, 786382);
    assert.equal(r[0].compras24h, 2074);
    assert.equal(r[0].pools, 2);
    assert.equal(r[0].edadDias, 181);
    assert.equal(r[0].dex, 'PumpSwap');
    assert.equal(r[2].liquidezUsd, null, 'the $318M claim is not counted: unknown, never $0');
    assert.equal(r[1].liquidezUsd, null, 'a clone claiming more than its value is not counted either');
    assert.equal(r[2].imagen, null, 'a non-https icon is dropped (the app shows its fallback)');
  });

  it('pools card: top pools by credible liquidity with shares, tier, note and concentration', () => {
    const filas = [
      { nombre: 'JUP / SOL', dexId: 'meteora', dexNombre: 'Meteora', liquidezUsd: 1381083, volumen24hUsd: 591210, compras24h: 10, ventas24h: 12, operadores24h: 400, capUsd: 600e6, creado: '2024-01-31T00:00:00Z', direccion: 'C8Gr' },
      { nombre: 'JUP / SOL', dexId: 'orca', liquidezUsd: 412885, volumen24hUsd: 481028, operadores24h: 300, capUsd: 600e6, creado: '2024-02-01T00:00:00Z' },
      { nombre: 'JUP / USDC', dexId: 'raydium-clmm', liquidezUsd: 9e9, volumen24hUsd: 5, operadores24h: 2, capUsd: 600e6 },
    ];
    const d = poolsDetalle(filas, { ahora: AHORA, lang: 'en' });
    assert.deepEqual(d.lista.map((p) => p.dex), ['Meteora', 'Orca', 'Raydium CLMM']);
    assert.deepEqual(d.lista.map((p) => p.partePct), [77, 23, 0]);
    assert.equal(d.lista[2].sospecha, 'mayor-que-valor');
    assert.equal(d.sospechosos, 1);
    assert.equal(d.slippage.nivel, 'verde');
    assert.match(d.slippage.nota, /Lower slippage \(\$1\.4M pool\)/);
    assert.match(d.reparto, /spread over 2 pools/);
    assert.equal(d.lista[0].edadDias, 1048);
  });

  it('a thin single pool is red with the plain-words warning; an empty list is grey; unknown is null', () => {
    const d = poolsDetalle([{ nombre: 'CAT / SOL', dexId: 'pumpswap', liquidezUsd: 8000, operadores24h: 40, capUsd: 50000 }], { lang: 'es' });
    assert.equal(d.slippage.nivel, 'rojo');
    assert.match(d.slippage.nota, /Pool delgado \(\$8K\).*11\.1%/);
    assert.match(d.reparto, /UN solo pool/);
    assert.equal(poolsDetalle([], {}).slippage.nivel, 'gris');
    assert.equal(poolsDetalle(null), null);
  });

  it('dex names: the included name wins, known ids are spelled, unknown ids stay', () => {
    assert.equal(nombreDex('meteora', 'Meteora'), 'Meteora');
    assert.equal(nombreDex('pumpswap'), 'PumpSwap');
    assert.equal(nombreDex('nuevo-dex'), 'nuevo-dex');
    assert.equal(nombreDex(null), null);
  });
});

it('stress matrix: HTML-escaped token names are decoded («Trump Media &amp; Technology»)', async () => {
  const { decodificarHtml } = await import('./pools.mjs');
  assert.equal(decodificarHtml('Trump Media &amp; Technology Group Corp.'), 'Trump Media & Technology Group Corp.');
  assert.equal(decodificarHtml('Bob&#39;s &lt;cat&gt; &quot;X&quot;'), 'Bob\'s <cat> "X"');
  assert.equal(decodificarHtml('plain'), 'plain');
  assert.equal(decodificarHtml(null), null);
});
