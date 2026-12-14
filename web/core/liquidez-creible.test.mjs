// Regression (Gemini + owner 2026-12-14): the verdict, the rug-pull warning and the pools card use the SAME credible
// liquidity rule (web/core/pools.mjs). PROVEN live: an «ANSEM / USDC» pool claimed $318,994,167 with 2 traders.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { informeProyecto } from './semaforo.mjs';
import { alertaRug, historiaDetalle } from './historia.mjs';
import { investigacion } from './investigar.mjs';

const AHORA = Date.parse('2026-12-14T12:00:00Z');
const M = 'Mint1111111111111111111111111111111111111111';
const info = { mint_authority: 'no', freeze_authority: 'no', gt_score: 70, developer_address: 'Dev1', developer_holding_percentage: 0, holders: { count: 5000, distribution_percentage: { top_10: '30' } } };
const trades = [{ kind: 'buy', volume_in_usd: '60' }, { kind: 'sell', volume_in_usd: '40' }];
const FALSO = { liquidezUsd: 318_994_167, capUsd: 317_225_971, operadores24h: 2, creado: '2026-07-09T00:00:00Z' };
const REAL_FINO = { liquidezUsd: 5_000, capUsd: 40_000, operadores24h: 60, creado: '2026-06-16T00:00:00Z' };

const mercado = (pools, lang = 'en') => informeProyecto({ mint: M, info, pools, trades, tradesDev: [], ahora: AHORA, lang }).areas.find((a) => a.id === 'mercado');

test('a fake $318M pool next to a $5,000 real one: «Market» is judged on the $5,000 (red), and says it ignored one', () => {
  const m = mercado([FALSO, REAL_FINO]);
  assert.equal(m.color, 'rojo');
  assert.ok(m.razones.some((r) => /ignored: 1 pool/.test(r)), m.razones.join(' | '));
  assert.ok(m.puntos <= 39);
});

test('only fake pools: «Market» is yellow and unverifiable, never green', () => {
  for (const lang of ['en', 'es']) {
    const m = mercado([FALSO], lang);
    assert.equal(m.color, 'amarillo');
    assert.ok(m.puntos >= 40 && m.puntos <= 69);
    assert.match(m.razones.join(' '), lang === 'en' ? /could not be verified/ : /No se pudo verificar/);
  }
});

test('real pools only: nothing changes (no «ignored» reason)', () => {
  const m = mercado([{ liquidezUsd: 500_000, creado: '2026-01-01T00:00:00Z' }]);
  assert.equal(m.color, 'verde');
  assert.ok(!m.razones.some((r) => /ignored/.test(r)));
});

test('the fake pool cannot hide a rug: history uses the credible $5,000 and the warning keeps its liquidity signal', () => {
  const d = historiaDetalle({ pools: [FALSO, REAL_FINO], ahora: AHORA });
  assert.equal(d.liquidezUsd, 5_000);
  const a = alertaRug(d, 'en');
  assert.ok(a && a.senales.some((s) => s.id === 'liquidez'));
  assert.equal(historiaDetalle({ pools: [FALSO], ahora: AHORA }).liquidezUsd, null, 'only fake pools = unknown, never deep');
});

test('research: a provider source spelled «CoinGecko» is shown as «Coingecko»', () => {
  const r = investigacion({ mint: M, coin: { name: 'X', symbol: 'xx' }, guias: [{ title: 'What Is X? A CoinGecko guide', url: 'https://www.coingecko.com/learn/x', source_name: 'CoinGecko', posted_at: '2025-01-01T00:00:00Z', type: 'guide' }], lang: 'en' });
  assert.equal(r.guias[0].fuente, 'Coingecko');
  assert.doesNotMatch(JSON.stringify(r), /CoinGecko/);
});
