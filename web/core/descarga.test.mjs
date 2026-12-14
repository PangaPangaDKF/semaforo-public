import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { descargaDeUnaCartera } from './descarga.mjs';
import { informeProyecto, PERFILES } from './semaforo.mjs';

const AHORA = Date.parse('2026-12-14T12:00:00Z');
const hace = (min) => new Date(AHORA - min * 60_000).toISOString();
const venta = (quien, usd, min = 5, extra = {}) => ({ kind: 'sell', tx_from_address: quien, volume_in_usd: String(usd), block_timestamp: hace(min), is_anomalous: false, ...extra });
const compra = (quien, usd, min = 5) => ({ kind: 'buy', tx_from_address: quien, volume_in_usd: String(usd), block_timestamp: hace(min), is_anomalous: false });
const A = 'Dump1111111111111111111111111111111111111111';
// Many small sellers and buyers: ordinary trading.
const normal = Array.from({ length: 60 }, (_, i) => (i % 2 ? venta(`S${i}`, 400) : compra(`B${i}`, 450)));

describe('L: one wallet dumping in the last hour', () => {
  it('ordinary trading: no flag', () => {
    assert.equal(descargaDeUnaCartera(normal, { liquidezUsd: 200_000, ahora: AHORA }), null);
  });

  it('yellow: one wallet sold >= 15% of the best pool', () => {
    const r = descargaDeUnaCartera([...normal, venta(A, 20_000, 10), venta(A, 12_000, 20)], { liquidezUsd: 200_000, ahora: AHORA });
    assert.deepEqual([r.nivel, r.cartera, r.usd, Math.round(r.pctPool), r.ventas], ['amarillo', A, 32_000, 16, 2]);
  });

  it('red: one wallet sold >= 30% of the best pool', () => {
    const r = descargaDeUnaCartera([...normal, venta(A, 35_000, 3), venta(A, 30_000, 40)], { liquidezUsd: 200_000, ahora: AHORA });
    assert.equal(r.nivel, 'rojo');
    assert.equal(Math.round(r.pctPool), 33);
  });

  it('yellow by volume: >= 40% of the hour\'s sells with >= $10,000 and >= 1% of the pool', () => {
    const r = descargaDeUnaCartera([...normal, venta(A, 15_000)], { liquidezUsd: 1_000_000, ahora: AHORA });
    assert.equal(r.nivel, 'amarillo');
    assert.ok(r.pctVentas >= 40);
  });

  it('USDC case (stress matrix): 10,699 USD against a 10 billion USD pool is noise, even at 53% of the sells', () => {
    assert.equal(descargaDeUnaCartera([...normal, venta(A, 10_699)], { liquidezUsd: 9_986_517_388, ahora: AHORA }), null);
    assert.equal(descargaDeUnaCartera([...normal, venta(A, 15_000)], { liquidezUsd: 50_000_000, ahora: AHORA }), null);
  });

  it('tiny-volume noise under $10,000: no false positive, even at 90% of a thin pool', () => {
    assert.equal(descargaDeUnaCartera([venta(A, 9_000), compra('B', 100)], { liquidezUsd: 10_000, ahora: AHORA }), null);
  });

  it('ignores sells older than 60 min, anomalous trades and buys; unknown pool uses only the volume rule', () => {
    assert.equal(descargaDeUnaCartera([...normal, venta(A, 90_000, 61)], { liquidezUsd: 200_000, ahora: AHORA }), null);
    assert.equal(descargaDeUnaCartera([...normal, venta(A, 90_000, 5, { is_anomalous: true })], { liquidezUsd: 200_000, ahora: AHORA }), null);
    assert.equal(descargaDeUnaCartera([...normal, compra(A, 90_000)], { liquidezUsd: 200_000, ahora: AHORA }), null);
    const sinPool = descargaDeUnaCartera([...normal, venta(A, 90_000)], { liquidezUsd: null, ahora: AHORA });
    assert.deepEqual([sinPool.nivel, sinPool.pctPool], ['amarillo', null]);
    assert.equal(descargaDeUnaCartera(null), null);
  });
});

describe('L in the verdict: «Activity» names the wallet, and red reaches the global colour', () => {
  const info = { mint_authority: 'no', freeze_authority: 'no', gt_score: 80, developer_address: null, holders: { count: 5000, distribution_percentage: { top_10: '10' } } };
  const pools = [{ liquidezUsd: 200_000, creado: '2025-01-01T00:00:00Z' }];
  const actividad = (r) => r.areas.find((a) => a.id === 'actividad');

  it('red dump: Activity red with the reason first (EN and ES), global red', () => {
    const trades = [...normal, venta(A, 70_000, 2)];
    const en = informeProyecto({ mint: 'M', info, pools, trades, perfil: PERFILES.normal, ahora: AHORA, lang: 'en' });
    assert.equal(actividad(en).color, 'rojo');
    assert.match(actividad(en).razones[0], /^One wallet \(Dump…1111\) sold 70,000 USD in the last hour: 35% of the best pool$/);
    assert.equal(en.global, 'rojo');
    const es = informeProyecto({ mint: 'M', info, pools, trades, perfil: PERFILES.normal, ahora: AHORA, lang: 'es' });
    assert.match(actividad(es).razones[0], /^Una billetera \(Dump…1111\) vendió 70\.000 USD en la última hora: 35% del mejor pool$/);
  });

  it('ordinary trading keeps Activity as before', () => {
    const r = informeProyecto({ mint: 'M', info, pools, trades: normal, perfil: PERFILES.normal, ahora: AHORA, lang: 'en' });
    assert.doesNotMatch(actividad(r).razones.join(' '), /One wallet/);
  });

  it('K: «What it cannot see» names DAO governance (Token rules) and the ~300-trade window (Activity), EN and ES', () => {
    for (const lang of ['en', 'es']) {
      const r = informeProyecto({ mint: 'M', info, pools, trades: normal, perfil: PERFILES.normal, ahora: AHORA, lang });
      assert.match(r.areas.find((a) => a.id === 'reglas').queMide.noVe, lang === 'en' ? /DAO governance votes.*governance attack/ : /gobernanza de una DAO.*ataque de gobernanza/);
      assert.match(actividad(r).queMide.noVe, /~300/);
    }
  });
});
