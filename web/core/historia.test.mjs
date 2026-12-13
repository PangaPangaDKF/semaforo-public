import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { alertaRug, historiaDetalle, redesDe } from './historia.mjs';

const AHORA = Date.parse('2026-12-12T00:00:00Z');

describe('historiaDetalle', () => {
  it('reads the drop from ATH, holders change, best pool and days without trades', () => {
    const d = historiaDetalle({
      coin: { market_data: { ath_change_percentage: { usd: -97.2 }, ath_date: { usd: '2024-03-01T00:00:00Z' }, atl_date: { usd: '2026-11-30T00:00:00Z' } } },
      pools: [{ liquidezUsd: 500 }, { liquidezUsd: 120 }],
      dueños: [['2025-01-01', 10_000], ['2026-12-01', 3_000]],
      creador: { ventas: 2 },
      ultimaOperacion: '2026-12-01T00:00:00Z',
      ahora: AHORA,
    });
    assert.equal(d.caidaDesdeMaximoPct, -97.2);
    assert.equal(d.maximoFecha, '2024-03-01');
    assert.equal(d.liquidezUsd, 500);
    assert.equal(d.duenosCambioPct, -70);
    assert.equal(d.diasSinOperar, 11);
    assert.equal(d.creadorVentas, 2);
  });

  it('keeps unknown as null (no pools array or an empty one = null: a new token may not be indexed yet)', () => {
    assert.equal(historiaDetalle({}).liquidezUsd, null);
    assert.equal(historiaDetalle({ pools: [] }).liquidezUsd, null);
    assert.equal(historiaDetalle({}).caidaDesdeMaximoPct, null);
  });
});

describe('alertaRug', () => {
  it('red for a drained, dead token (two strong signals)', () => {
    const a = alertaRug({ caidaDesdeMaximoPct: -98, liquidezUsd: 300, diasSinOperar: 30 }, 'en');
    assert.equal(a.nivel, 'rojo');
    assert.ok(a.senales.length >= 2);
  });

  it('red for a collapse of 98% or more on its own (LIBRA -99.8%, HAWK -99.5% live 2026-12-12)', () => {
    assert.equal(alertaRug({ caidaDesdeMaximoPct: -99.5, liquidezUsd: 40_987, diasSinOperar: 0 }).nivel, 'rojo');
  });

  it('red when the pools are drained on their own (cannot sell)', () => {
    assert.equal(alertaRug({ caidaDesdeMaximoPct: -20, liquidezUsd: 400 }).nivel, 'rojo');
  });

  it('a 98%+ drop with deep pools (>= $50,000) is not decisive: an old coin still trading stays yellow', () => {
    assert.equal(alertaRug({ caidaDesdeMaximoPct: -99, liquidezUsd: 3_000_000, diasSinOperar: 0 }).nivel, 'amarillo');
  });

  it('a 95% drop and a creator who sold is red (creator selling is a strong signal)', () => {
    assert.equal(alertaRug({ caidaDesdeMaximoPct: -96, liquidezUsd: 3_000_000, creadorVentas: 2 }).nivel, 'rojo');
  });

  it('no banner for a big living coin whose only sign is an old fall (BONK -96.8%, deep pools, trades today)', () => {
    assert.equal(alertaRug({ caidaDesdeMaximoPct: -96.8, liquidezUsd: 181_568, diasSinOperar: 0 }), null);
  });

  it('a 98%+ fall keeps its yellow banner even with deep pools and trades (LIBRA -99.8%, $20M pools)', () => {
    assert.equal(alertaRug({ caidaDesdeMaximoPct: -99.8, liquidezUsd: 20_000_000, diasSinOperar: 0 }).nivel, 'amarillo');
  });

  it('an old fall with deep pools but no recent trade still warns (activity unknown is not «alive»)', () => {
    assert.equal(alertaRug({ caidaDesdeMaximoPct: -96.8, liquidezUsd: 181_568 }).nivel, 'amarillo');
  });

  it('empty pools are unknown, not a $0 rug', () => {
    assert.equal(alertaRug(historiaDetalle({ pools: [] })).nivel, 'gris');
  });

  it('a 95% drop alone stays yellow (old coins fall that far without a rug)', () => {
    assert.equal(alertaRug({ caidaDesdeMaximoPct: -96, liquidezUsd: 3_000_000 }).nivel, 'amarillo');
  });

  it('yellow for one weak signal', () => {
    assert.equal(alertaRug({ caidaDesdeMaximoPct: -91, liquidezUsd: 5_000_000 }).nivel, 'amarillo');
  });

  it('no banner for a healthy token: never a green warning', () => {
    assert.equal(alertaRug({ caidaDesdeMaximoPct: -40, liquidezUsd: 2_000_000, diasSinOperar: 0, creadorVentas: 0 }), null);
  });

  it('grey when there is neither price nor pool history', () => {
    assert.equal(alertaRug({}).nivel, 'gris');
  });

  it('speaks Spanish when asked', () => {
    assert.match(alertaRug({ liquidezUsd: 10 }, 'es').senales[0].texto, /pools/);
    assert.match(alertaRug({ liquidezUsd: 10 }, 'es').titulo, /estafa/);
  });
});

describe('redesDe', () => {
  it('merges both CoinGecko sources, one per kind, https only', () => {
    const r = redesDe({
      info: { websites: ['https://jup.ag'], twitter_handle: 'JupiterExchange', telegram_handle: null, discord_url: 'https://discord.gg/jup' },
      ficha: { links: { homepage: ['https://jup.ag', ''], twitter_screen_name: 'JupiterExchange', telegram_channel_identifier: 'jupiter_exchange', chat_url: ['https://discord.gg/jup'] } },
    });
    assert.deepEqual(r.map((x) => x.tipo), ['web', 'x', 'telegram', 'discord']);
    assert.equal(r.find((x) => x.tipo === 'x').url, 'https://x.com/JupiterExchange');
  });

  it('drops unsafe or fake links and handles', () => {
    const r = redesDe({
      info: { websites: ['javascript:alert(1)', 'http://plain.example', 'https://bad host.com', 'data:text/html,x'], twitter_handle: 'not a handle!', discord_url: 'ftp://x.y' },
      ficha: { links: { telegram_channel_identifier: 'a b' } },
    });
    assert.deepEqual(r, []);
  });

  it('returns [] when CoinGecko has no links', () => {
    assert.deepEqual(redesDe({}), []);
  });
});
