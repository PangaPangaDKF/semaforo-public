// Fixtures shaped like the live answers of 2026-12-07 (PROVEN shapes: developer_address, developer_holding_percentage,
// launchpad_details, dev wallet trades with from_token_address). No network.
// The Spanish expectations are the frozen seeded ones: every call passes lang:'es' explicitly (the default is 'en').
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { informeProyecto, presionVenta, ventasDelDev, PERFILES, signosVitales, MENSAJES, validarPerfil, ErrorPerfil, porQueFaltaDe, tipoDeCartera, concentracionSinLp, memecoinDe, queEsDeCartera } from './semaforo.mjs';

const AHORA = Date.parse('2026-12-07T12:00:00Z');
const M = 'Mint1111111111111111111111111111111111111111';
const info = (o = {}) => ({ mint_authority: 'no', freeze_authority: 'no', gt_score: 70, developer_address: 'Dev1', developer_holding_percentage: 0, holders: { count: 5000, distribution_percentage: { top_10: '30' } }, ...o });
const pools = [{ liquidezUsd: 500_000, creado: '2026-01-01T00:00:00Z' }];
const trades = [{ kind: 'buy', volume_in_usd: '60' }, { kind: 'sell', volume_in_usd: '40' }, { kind: 'sell', volume_in_usd: '9999', is_anomalous: true }];

test('a clean project is green in every area and the agent says OK', () => {
  const r = informeProyecto({ mint: M, info: info(), pools, trades, tradesDev: [], ahora: AHORA, lang: 'es' });
  assert.equal(r.global, 'verde', JSON.stringify(r.areas));
  assert.equal(r.accion, 'OK');
  assert.equal(r.areas.length, 5);
  assert.match(r.aviso, /los calcula Gecko Learn con TUS reglas, no Coingecko/);
  assert.match(r.aviso, /no es consejo financiero/);
});

test('the developer selling his own token is red, with how many times and how much', () => {
  const tradesDev = [{ from_token_address: M, to_token_address: 'So11', volume_in_usd: '1234', block_timestamp: '2026-12-07T01:00:00Z' }, { from_token_address: 'So11', to_token_address: M, volume_in_usd: '50' }];
  assert.deepEqual(ventasDelDev(M, tradesDev), { ventas: 1, usd: 1234, ultima: '2026-12-07T01:00:00Z' });
  const r = informeProyecto({ mint: M, info: info(), pools, trades, tradesDev, ahora: AHORA, lang: 'es' });
  assert.equal(r.global, 'rojo');
  assert.equal(r.accion, 'SALIR / NO ENTRAR');
  assert.match(r.areas.find((a) => a.id === 'creador').razones[0], /VENDIÓ 1 vez/);
  assert.match(r.resumen, /el creador/);
});

test('YOUR agent: the same token is yellow for a prudent profile and green for a risky one', () => {
  const i = info({ holders: { count: 900, distribution_percentage: { top_10: '45' } }, developer_holding_percentage: 8 });
  const p = { ...pools[0], creado: '2026-12-01T00:00:00Z' };
  assert.equal(informeProyecto({ mint: M, info: i, pools: [p], trades, tradesDev: [], perfil: PERFILES.prudente, ahora: AHORA, lang: 'es' }).global, 'amarillo');
  assert.equal(informeProyecto({ mint: M, info: i, pools: [p], trades, tradesDev: [], perfil: PERFILES.arriesgado, ahora: AHORA, lang: 'es' }).global, 'verde');
});

test('missing data is grey or yellow, never green: no info, unknown authorities, no dev trades, launchpad not graduated', () => {
  assert.equal(informeProyecto({ mint: M, info: null, lang: 'es' }).global, 'gris');
  const r = informeProyecto({ mint: M, info: info({ mint_authority: null, freeze_authority: null, launchpad_details: { completed: false, graduation_percentage: 40 } }), pools, trades, tradesDev: null, ahora: AHORA, lang: 'es' });
  assert.equal(r.areas.find((a) => a.id === 'reglas').color, 'amarillo');
  assert.equal(r.areas.find((a) => a.id === 'creador').color, 'gris');
  assert.match(r.areas.find((a) => a.id === 'mercado').razones.join(' '), /launchpad \(40%/);
  assert.notEqual(r.global, 'verde');
});

test('sell pressure ignores anomalous trades', () => {
  assert.equal(presionVenta(trades), 40);
  assert.equal(presionVenta([]), null);
});

test('signos vitales: shapes of the live SAMO answer (2026-12-07) read as a project that is fading, with its story', () => {
  const coin = { market_data: { total_volume: { usd: 8948.91 }, circulating_supply: 5736218213, total_supply: 5736218213, max_supply: null, ath_date: { usd: '2021-10-28T00:00:00Z' }, ath_change_percentage: { usd: -99.9 }, atl_date: { usd: '2026-07-28T00:00:00Z' } } };
  const v = signosVitales({ coin, dueños: [['2024-10-07T00:00:00.000Z', 94484], ['2026-12-07T00:00:00.000Z', 70237]], volHaceUnAno: 129784, ultimaOperacion: '2026-12-07T03:38:13Z', ahora: Date.parse('2026-12-07T04:00:00Z'), lang: 'es' });
  assert.equal(v.color, 'amarillo');
  assert.match(v.razones.join(' | '), /94,484 → 70,237 \(-26% desde 2024-10\)/);
  assert.match(v.razones.join(' | '), /-93% en un año/);
  assert.match(v.historia, /2021-10-28; hoy está 99\.9% por debajo/);
});
test('signos vitales: no trades for weeks is red; most supply still to come out is yellow; nothing known is grey', () => {
  const ahora = Date.parse('2026-12-07T00:00:00Z');
  assert.equal(signosVitales({ ultimaOperacion: '2026-11-01T00:00:00Z', ahora, lang: 'es' }).color, 'rojo');
  const jup = { market_data: { circulating_supply: 3319369204, max_supply: 10000000000 } };
  const v = signosVitales({ coin: jup, ahora, lang: 'es' });
  assert.equal(v.color, 'amarillo');
  assert.match(v.razones[0], /falta salir el 67%/);
  assert.equal(signosVitales({ lang: 'es' }).color, 'gris');
});

test('the vitals area counts in YOUR agent verdict: a clean token that nobody trades for weeks becomes red', () => {
  const vida = signosVitales({ ultimaOperacion: '2026-11-01T00:00:00Z', ahora: Date.parse('2026-12-07T00:00:00Z'), lang: 'es' });
  const r = informeProyecto({ mint: M, info: info(), pools, trades, tradesDev: [], vida, ahora: AHORA, lang: 'es' });
  assert.equal(r.areas.length, 6);
  assert.equal(r.global, 'rojo');
  assert.match(r.resumen, /historia y signos vitales/);
});

// English mirrors of the same cases (the default language).
test('English (default): a clean project is green and the summary is English', () => {
  const r = informeProyecto({ mint: M, info: info(), pools, trades, tradesDev: [], ahora: AHORA });
  assert.equal(r.global, 'verde');
  assert.equal(r.accion, 'OK');
  assert.match(r.resumen, /Your agent \(Normal\) says: OK according to your rules\./);
  assert.match(r.aviso, /computed by Gecko Learn with YOUR rules, not by Coingecko/);
  assert.match(r.aviso, /not financial advice/);
  assert.equal(r.areas.find((a) => a.id === 'reglas').titulo, 'Token rules');
});

test('English: the developer sold reads with en-US thousands and the English action', () => {
  const tradesDev = [{ from_token_address: M, to_token_address: 'So11', volume_in_usd: '1234', block_timestamp: '2026-12-07T01:00:00Z' }];
  const r = informeProyecto({ mint: M, info: info(), pools, trades, tradesDev, ahora: AHORA });
  assert.equal(r.global, 'rojo');
  assert.equal(r.accion, 'EXIT / DO NOT ENTER');
  assert.match(r.areas.find((a) => a.id === 'creador').razones[0], /SOLD 1 time \(1,234 USD\)/);
});

test('English: no info waits, in English', () => {
  const r = informeProyecto({ mint: M, info: null });
  assert.equal(r.global, 'gris');
  assert.equal(r.accion, 'WAIT');
  assert.equal(r.resumen, 'No token data right now; try again.');
});

test('English: signos vitales formats numbers with en-US separators and translates the story', () => {
  const coin = { market_data: { total_volume: { usd: 8948.91 }, circulating_supply: 5736218213, total_supply: 5736218213, max_supply: null, ath_date: { usd: '2021-10-28T00:00:00Z' }, ath_change_percentage: { usd: -99.9 }, atl_date: { usd: '2026-07-28T00:00:00Z' } } };
  const v = signosVitales({ coin, dueños: [['2024-10-07T00:00:00.000Z', 94484], ['2026-12-07T00:00:00.000Z', 70237]], volHaceUnAno: 129784, ultimaOperacion: '2026-12-07T03:38:13Z', ahora: Date.parse('2026-12-07T04:00:00Z') });
  assert.match(v.razones.join(' | '), /94,484 → 70,237 \(-26% since 2024-10\)/);
  assert.match(v.razones.join(' | '), /-93% in a year/);
  assert.match(v.historia, /2021-10-28; today it is 99\.9% below/);
  assert.equal(v.titulo, 'History and vitals');
});

test('both languages carry the same message keys', () => {
  assert.deepEqual(Object.keys(MENSAJES.en).sort(), Object.keys(MENSAJES.es).sort());
  assert.deepEqual(Object.keys(MENSAJES.en.titulos).sort(), Object.keys(MENSAJES.es.titulos).sort());
  assert.deepEqual(Object.keys(MENSAJES.en.acciones).sort(), Object.keys(MENSAJES.es.acciones).sort());
});

test('validarPerfil: a complete custom profile is accepted and named; bad values are a 400-class error', () => {
  const bueno = { top10Rojo: 80, top10Amarillo: 50, liquidezRoja: 10_000, liquidezAmarilla: 100_000, edadMinDias: 7, devMaxPct: 15, gtMin: 40, ventaMaxPct: 70 };
  const p = validarPerfil(bueno);
  assert.equal(p.nombreEn, 'Custom');
  assert.equal(p.top10Rojo, 80);
  assert.throws(() => validarPerfil({ ...bueno, top10Rojo: '80' }), (e) => e instanceof ErrorPerfil && e.status === 400 && e.codigo === 'entrada');
  assert.throws(() => validarPerfil({ ...bueno, edadMinDias: -1 }), ErrorPerfil);
  assert.throws(() => validarPerfil({ ...bueno, gtMin: 101 }), ErrorPerfil);
  assert.throws(() => validarPerfil([1, 2, 3]), ErrorPerfil);
  const { ventaMaxPct, ...sinUna } = bueno;
  assert.throws(() => validarPerfil(sinUna), ErrorPerfil);
});

// ---- v3 health bars: puntos 0-100 or null, band-consistent with the color; salud capped at (lowest + 30) ----
const BANDAS = { verde: [70, 100], amarillo: [40, 69], rojo: [0, 39] };
const CUSTOM = { top10Rojo: 70, top10Amarillo: 45, liquidezRoja: 20_000, liquidezAmarilla: 150_000, edadMinDias: 14, devMaxPct: 10, gtMin: 50, ventaMaxPct: 65 };

test('invariant: puntos always sits in the band of its color (every profile, threshold edges, missing data)', () => {
  const perfiles = [PERFILES.prudente, PERFILES.normal, PERFILES.arriesgado, validarPerfil(CUSTOM)];
  for (const perfil of perfiles) {
    const top10s = [0, 1, perfil.top10Amarillo - 0.01, perfil.top10Amarillo, perfil.top10Amarillo + 0.01, perfil.top10Rojo - 0.01, perfil.top10Rojo, perfil.top10Rojo + 0.01, 99.9, 100];
    const liqs = [0, 1, perfil.liquidezRoja - 1, perfil.liquidezRoja, perfil.liquidezRoja + 1, perfil.liquidezAmarilla - 1, perfil.liquidezAmarilla, perfil.liquidezAmarilla + 1, 1e9];
    for (const top10 of top10s) {
      for (const liq of liqs) {
        const vida = signosVitales({ coin: { market_data: { circulating_supply: 100, max_supply: 100, total_volume: { usd: 10 } } }, ultimaOperacion: '2026-12-07T00:00:00Z', ahora: AHORA, lang: 'es' });
        const r = informeProyecto({ mint: M, info: info({ holders: { count: 1234, distribution_percentage: { top_10: String(top10) } } }), pools: [{ liquidezUsd: liq, creado: '2026-01-01T00:00:00Z' }], trades, tradesDev: [], vida, perfil, ahora: AHORA, lang: 'es' });
        assert.equal(r.areas.length, 6);
        for (const a of r.areas) {
          if (a.color === 'gris') { assert.equal(a.puntos, null, `${a.id} is grey`); continue; }
          const [min, max] = BANDAS[a.color];
          assert.ok(Number.isInteger(a.puntos) && a.puntos >= min && a.puntos <= max, `${perfil.nombre} ${a.id}: color ${a.color} with puntos ${a.puntos} (top10 ${top10}, liq ${liq})`);
        }
      }
    }
  }
  for (const rara of [info({ holders: null }), info({ holders: { distribution_percentage: {} } })]) {
    const r = informeProyecto({ mint: M, info: rara, pools: null, trades: null, tradesDev: null, perfil: PERFILES.normal, ahora: AHORA, lang: 'es' });
    for (const a of r.areas) if (a.color === 'gris') assert.equal(a.puntos, null);
  }
});

test('monotonicity: more concentration or less liquidity never raises the points', () => {
  for (const perfil of [PERFILES.prudente, PERFILES.normal, PERFILES.arriesgado]) {
    let previo = Infinity;
    for (let top10 = 0; top10 <= 100; top10 += 0.25) {
      const a = informeProyecto({ mint: M, info: info({ holders: { count: 1, distribution_percentage: { top_10: String(top10) } } }), pools, trades, tradesDev: [], perfil, ahora: AHORA }).areas.find((x) => x.id === 'duenos');
      assert.ok(a.puntos <= previo, `duenos ${perfil.nombre}: ${top10}% gives ${a.puntos} (before ${previo})`);
      previo = a.puntos;
    }
    previo = -Infinity;
    for (let i = 0; i <= 400; i++) {
      const liq = i * 2500;
      const a = informeProyecto({ mint: M, info: info(), pools: [{ liquidezUsd: liq, creado: '2026-01-01T00:00:00Z' }], trades, tradesDev: [], perfil, ahora: AHORA }).areas.find((x) => x.id === 'mercado');
      assert.ok(a.puntos >= previo, `mercado ${perfil.nombre}: liquidity ${liq} gives ${a.puntos} (before ${previo})`);
      previo = a.puntos;
    }
  }
});

test('salud: the mean of the non-null points, capped at (lowest + 30): one red area cannot hide behind five green ones', () => {
  const vidaVerde = signosVitales({ coin: { market_data: { circulating_supply: 100, max_supply: 100, total_volume: { usd: 10 } } }, ultimaOperacion: '2026-12-07T00:00:00Z', ahora: AHORA, lang: 'es' });
  const r = informeProyecto({ mint: M, info: info({ freeze_authority: 'yes' }), pools, trades, tradesDev: [], vida: vidaVerde, ahora: AHORA, lang: 'es' });
  const colores = r.areas.map((a) => a.color);
  assert.equal(colores.filter((c) => c === 'rojo').length, 1);
  assert.equal(colores.filter((c) => c === 'verde').length, 5);
  assert.ok(r.salud < 70, `salud ${r.salud}`);
  assert.equal(r.salud, 39, 'the red band clamp binds over the (lowest + 30) cap');
  assert.equal(informeProyecto({ mint: M, info: null, lang: 'es' }).salud, null);
});

test('salud is clamped to the band of the verdict: yellow never shows a green bar, red never shows yellow', () => {
  // Five green areas (85) and one yellow (55): the mean is 79, but a yellow verdict may show at most 69.
  const vidaAmarilla = signosVitales({ coin: { market_data: { circulating_supply: 33, max_supply: 100 } }, ahora: AHORA, lang: 'es' });
  const amarillo = informeProyecto({ mint: M, info: info(), pools, trades, tradesDev: [], vida: vidaAmarilla, ahora: AHORA, lang: 'es' });
  const coloresA = amarillo.areas.map((a) => a.color);
  assert.equal(amarillo.global, 'amarillo');
  assert.equal(coloresA.filter((c) => c === 'verde').length, 5);
  assert.equal(coloresA.filter((c) => c === 'amarillo').length, 1);
  assert.ok(amarillo.salud <= 69, `salud ${amarillo.salud}`);
  assert.equal(amarillo.salud, 69);

  // Five green areas and one red (20): a red verdict may show at most 39.
  const vidaRoja = signosVitales({ ultimaOperacion: '2026-11-01T00:00:00Z', ahora: AHORA, lang: 'es' });
  const rojo = informeProyecto({ mint: M, info: info(), pools, trades, tradesDev: [], vida: vidaRoja, ahora: AHORA, lang: 'es' });
  assert.equal(rojo.global, 'rojo');
  assert.ok(rojo.salud <= 39, `salud ${rojo.salud}`);
  assert.equal(rojo.salud, 39);
});

test('detalle: one line per area with the real numbers, and «quién lo tiene» says LP reserves or exchanges may be counted', () => {
  const es = informeProyecto({ mint: M, info: info(), pools, trades, tradesDev: [], ahora: AHORA, lang: 'es' });
  const en = informeProyecto({ mint: M, info: info(), pools, trades, tradesDev: [], ahora: AHORA });
  for (const r of [es, en]) for (const a of r.areas) {
    assert.equal(typeof a.detalle, 'string', a.id);
    assert.ok(a.detalle.length > 0, a.id);
    assert.ok(!a.detalle.includes('\n'), `${a.id} is one line`);
  }
  const dEs = es.areas.find((a) => a.id === 'duenos').detalle;
  assert.match(dEs, /10 billeteras tienen el 30%/);
  assert.match(dEs, /5,000 dueños/);
  assert.match(dEs, /puede incluir reservas de liquidez o exchanges; Coingecko no las marca/);
  const dEn = en.areas.find((a) => a.id === 'duenos').detalle;
  assert.match(dEn, /10 wallets hold 30%/);
  assert.match(dEn, /5,000 owners/);
  assert.match(dEn, /may include liquidity reserves or exchanges; Coingecko does not mark them/);
  assert.match(es.areas.find((a) => a.id === 'mercado').detalle, /pool principal 500,000 USD/);
  assert.equal(es.areas.find((a) => a.id === 'actividad').detalle, '40% ventas');
  assert.match(es.areas.find((a) => a.id === 'creador').detalle, /el creador tiene 0\.0% · tu límite 15% · 0 ventas/);
  const seis = informeProyecto({ mint: M, info: info(), pools, trades, tradesDev: [], vida: signosVitales({ lang: 'es', ahora: AHORA }), ahora: AHORA, lang: 'es' });
  assert.equal(seis.areas.length, 6);
  assert.ok(seis.areas.find((a) => a.id === 'vida').detalle);
});

// ---- v5 (contract v5): second opinion, what each bar measures, community reports, pool traders ----
const poolV5 = (o = {}) => ({ liquidezUsd: 500_000, creado: '2026-01-01T00:00:00Z', reportes: null, compradores24h: null, vendedores24h: null, ...o });

test('v5 PERFILES carry the contract gtMin defaults: prudente 70, normal 50, arriesgado 30', () => {
  assert.equal(PERFILES.prudente.gtMin, 70);
  assert.equal(PERFILES.normal.gtMin, 50);
  assert.equal(PERFILES.arriesgado.gtMin, 30);
});

test('v5 segundaOpinion: the GT Score keeps its real name, its bands and its numeric details', () => {
  const con = informeProyecto({ mint: M, info: info({ gt_score: 59.42, gt_score_details: { pool: '62.857', transaction: 100, creation: 100, info: 100, holders: 68.75 } }), pools, trades, tradesDev: [], ahora: AHORA, lang: 'es' });
  assert.equal(con.segundaOpinion.fuente, 'GT Score (GeckoTerminal)');
  assert.equal(con.segundaOpinion.puntos, 59);
  assert.equal(con.segundaOpinion.banda, 'media');
  assert.deepEqual(con.segundaOpinion.detalles, { pool: 62.857, transaction: 100, creation: 100, info: 100, holders: 68.75 });
  assert.equal(con.segundaOpinion.bajoTuMinimo, false);
  const sin = informeProyecto({ mint: M, info: info({ gt_score: null }), pools, trades, tradesDev: [], ahora: AHORA, lang: 'es' });
  assert.equal(sin.segundaOpinion.puntos, null);
  assert.equal(sin.segundaOpinion.banda, null);
  assert.deepEqual(sin.segundaOpinion.detalles, { pool: null, transaction: null, creation: null, info: null, holders: null });
  assert.equal(sin.segundaOpinion.bajoTuMinimo, false);
  const bandas = (gt) => informeProyecto({ mint: M, info: info({ gt_score: gt }), pools, trades, tradesDev: [], ahora: AHORA }).segundaOpinion.banda;
  assert.equal(bandas(70), 'alta');
  assert.equal(bandas(50), 'media');
  assert.equal(bandas(49), 'baja');
});

test('v5 acceptance: gt_score 45 with every area green is a yellow verdict under the normal profile, and bajoTuMinimo', () => {
  const r = informeProyecto({ mint: M, info: info({ gt_score: 45 }), pools, trades, tradesDev: [], perfil: PERFILES.normal, ahora: AHORA, lang: 'es' });
  assert.equal(r.areas.every((a) => a.color === 'verde'), true, JSON.stringify(r.areas));
  assert.equal(r.global, 'amarillo');
  assert.equal(r.segundaOpinion.bajoTuMinimo, true);
  assert.match(r.resumen, /GT Score/);
  assert.equal(r.salud <= 69, true, `salud ${r.salud}`);
});

test('v5 acceptance: gt_score 80 does not change the color of «actividad»', () => {
  for (const trades of [[{ kind: 'buy', volume_in_usd: '60' }], null]) {
    const sin = informeProyecto({ mint: M, info: info({ gt_score: null }), pools, trades, tradesDev: [], ahora: AHORA, lang: 'es' });
    const con = informeProyecto({ mint: M, info: info({ gt_score: 80 }), pools, trades, tradesDev: [], ahora: AHORA, lang: 'es' });
    assert.equal(con.areas.find((a) => a.id === 'actividad').color, sin.areas.find((a) => a.id === 'actividad').color);
  }
  const con = informeProyecto({ mint: M, info: info({ gt_score: 80 }), pools, trades, tradesDev: [], ahora: AHORA, lang: 'es' });
  assert.doesNotMatch(JSON.stringify(con.areas), /puntaje de confianza de CoinGecko|CoinGecko trust score/i);
});

test('v5 acceptance: a pools fixture with community_sus_report 3 gives a yellow reason in «mercado» containing 3', () => {
  const r = informeProyecto({ mint: M, info: info(), pools: [poolV5({ reportes: 3 })], trades, tradesDev: [], ahora: AHORA, lang: 'es' });
  const mercado = r.areas.find((a) => a.id === 'mercado');
  assert.equal(mercado.color, 'amarillo');
  assert.ok(mercado.razones.some((x) => x.includes('3') && /reportes/.test(x)), JSON.stringify(mercado.razones));
});

test('v5 actividad: unique buyers and sellers in 24 h are one informative reason that does not change the color', () => {
  const base = { mint: M, info: info(), trades, tradesDev: [], ahora: AHORA, lang: 'es' };
  const sin = informeProyecto({ ...base, pools: [poolV5()] });
  const con = informeProyecto({ ...base, pools: [poolV5({ compradores24h: 1234, vendedores24h: 567 })] });
  const antes = sin.areas.find((x) => x.id === 'actividad');
  const ahora = con.areas.find((x) => x.id === 'actividad');
  assert.equal(ahora.color, antes.color);
  assert.ok(ahora.razones.some((x) => /1,234 compradores/.test(x) && /567 vendedores/.test(x)), JSON.stringify(ahora.razones));
});

test('v5 queMide: every area explains what it measures, its sources and what it cannot see, in both languages', () => {
  for (const lang of ['es', 'en']) {
    const r = informeProyecto({ mint: M, info: info(), pools, trades, tradesDev: [], vida: signosVitales({ lang, ahora: AHORA }), ahora: AHORA, lang });
    assert.equal(r.areas.length, 6);
    for (const a of r.areas) {
      assert.ok(a.queMide, `${lang} ${a.id} has queMide`);
      assert.ok(typeof a.queMide.texto === 'string' && a.queMide.texto.length > 0, `${lang} ${a.id} texto`);
      assert.ok(typeof a.queMide.noVe === 'string' && a.queMide.noVe.length > 0, `${lang} ${a.id} noVe`);
      assert.ok(Array.isArray(a.queMide.fuentes) && a.queMide.fuentes.length > 0, `${lang} ${a.id} fuentes`);
    }
  }
});

// ---- v6 (contract v6): why data is missing, who each wallet is, memecoins ----
test('v6 porQueFalta: a failed call is no-se-pudo-preguntar (never «does not know this token»); an answer without the field is sin-dato', () => {
  const fallo = porQueFaltaDe({ id: 'reglas', faltantes: ['info'], fallos: { info: true }, lang: 'es' });
  assert.equal(fallo.causa, 'no-se-pudo-preguntar');
  assert.match(fallo.texto, /No pude preguntarle a Coingecko ahora; vuelve a intentar/);
  assert.doesNotMatch(JSON.stringify(fallo), /no conoce este token/i);
  assert.match(fallo.significa, /desconocido, nunca seguro/);

  const sin = porQueFaltaDe({ id: 'creador', faltantes: ['creador'], fallos: {}, lang: 'es' });
  assert.equal(sin.causa, 'sin-dato');
  assert.match(sin.texto, /no identifica al creador/);
  assert.match(sin.significa, /punto a mirar/);

  assert.equal(porQueFaltaDe({ id: 'reglas', faltantes: [] }), null);
  assert.equal(porQueFaltaDe({}), null);
  const en = porQueFaltaDe({ id: 'duenos', faltantes: ['duenos'], lang: 'en' });
  assert.equal(en.causa, 'sin-dato');
  assert.match(en.significa, /unknown, never safe/);
});

test('v6 tipoDeCartera: LP is case-insensitive, the creator address is the creator, a label is quoted and nothing is invented', () => {
  assert.equal(tipoDeCartera({ direccion: 'A', etiqueta: 'lp' }, 'Dev').tipo, 'lp');
  assert.equal(tipoDeCartera({ direccion: 'A', etiqueta: 'LP' }, 'Dev').tipo, 'lp');
  assert.equal(tipoDeCartera({ direccion: 'A' }, 'Dev').tipo, 'desconocida');
  assert.equal(tipoDeCartera({ direccion: 'Dev' }, 'Dev').tipo, 'creador');
  const etiquetada = tipoDeCartera({ direccion: 'A', etiqueta: 'Binance' }, 'Dev');
  assert.equal(etiquetada.tipo, 'etiquetada');
  assert.match(etiquetada.queEs, /Binance/);
  assert.match(tipoDeCartera({ direccion: 'A' }, null, 'es').queEs, /bóveda/);
  assert.match(tipoDeCartera({ direccion: 'A', etiqueta: 'lp' }, null, 'es').queEs, /Reserva de liquidez/);
  assert.match(tipoDeCartera({ direccion: 'Dev' }, 'Dev', 'es').queEs, /El creador del token/);
});

test('v6 concentracionSinLp: the LP reserve is left out of the top-10 sum', () => {
  assert.equal(concentracionSinLp([{ pct: 50, etiqueta: 'LP' }, { pct: 20 }, { pct: 10 }]), 30);
  assert.equal(concentracionSinLp([{ pct: 12, etiqueta: 'lp' }]), null);
  assert.equal(concentracionSinLp([]), null);
  assert.equal(concentracionSinLp(Array.from({ length: 12 }, () => ({ pct: 1 }))), 10, 'only the top 10 count');
});

test('v6 memecoin: BONK-like categories are a memecoin, JUP is not, no coin and no info is null; dangers only when true', () => {
  const base = { pools, perfil: PERFILES.normal };
  const bonk = memecoinDe({ ...base, coin: { categories: ['Meme', 'Solana Meme'] }, info, creador: { direccion: 'Dev1', pct: 1, ventas: 0 }, concentracion: 20, lang: 'es' });
  assert.equal(bonk.es, true);
  assert.deepEqual(bonk.senales, ['categoria-meme']);
  assert.equal(bonk.peligros.length, 8);
  for (const p of bonk.peligros) {
    assert.ok(['verde', 'amarillo', 'rojo', 'gris'].includes(p.color), p.id);
    assert.ok(typeof p.texto === 'string' && p.texto.length > 0, p.id);
  }
  assert.match(bonk.noVe, /snipers, bundlers/);

  const jup = memecoinDe({ ...base, coin: { categories: ['Decentralized Finance (DeFi)'] }, info: { ...info, launchpad_details: undefined }, creador: { direccion: 'Dev1', pct: 1, ventas: 0 }, lang: 'es' });
  assert.equal(jup.es, false);
  assert.deepEqual(jup.peligros, []);
  assert.equal(memecoinDe({ ...base }).es, null);

  const pump = memecoinDe({ ...base, info: { ...info, gt_category_ids: ['pump-fun'], launchpad_details: { completed: false, graduation_percentage: 40 } } });
  assert.deepEqual(pump.senales, ['pump-fun', 'launchpad']);

  // A missing datum is a grey danger, never a green one.
  const gris = memecoinDe({ coin: { categories: ['Meme'] }, lang: 'es' });
  assert.equal(gris.es, true);
  assert.ok(gris.peligros.every((p) => p.color === 'gris'), JSON.stringify(gris.peligros));
});

test('v6 the LP reason in «duenos» is informative: it never changes the colour, and it is absent without LP', () => {
  const base = { mint: M, info: info(), pools, trades, tradesDev: [], ahora: AHORA, lang: 'es' };
  const sin = informeProyecto(base);
  const con = informeProyecto({ ...base, mayores: [{ direccion: 'L', pct: 12, etiqueta: 'LP' }, { direccion: 'A', pct: 18, etiqueta: null }] });
  const a = con.areas.find((x) => x.id === 'duenos');
  assert.equal(a.color, sin.areas.find((x) => x.id === 'duenos').color);
  assert.ok(a.razones.some((x) => /Sin contar la reserva de liquidez, las 10 mayores tienen 18\.0%/.test(x)), JSON.stringify(a.razones));
  assert.ok(!sin.areas.find((x) => x.id === 'duenos').razones.some((x) => /reserva de liquidez/.test(x)));
});

test('v6 memecoin never changes informe.global: a green memecoin stays green with the same areas', () => {
  const base = { mint: M, info: info(), pools, trades, tradesDev: [], ahora: AHORA, lang: 'es' };
  const sin = informeProyecto(base);
  const con = informeProyecto({ ...base, coin: { categories: ['Meme'] } });
  assert.equal(sin.global, 'verde');
  assert.equal(con.memecoin.es, true);
  assert.equal(con.global, sin.global);
  assert.deepEqual(con.areas.map((a) => [a.id, a.color, a.puntos]), sin.areas.map((a) => [a.id, a.color, a.puntos]));
  assert.equal(con.salud, sin.salud);
});

test('v6 acceptance: a complete v5 answer keeps every v5 field and adds no porQueFalta; a v6 datum adds fields but no colour', () => {
  const base = { mint: M, info: info(), pools, trades, tradesDev: [], ahora: AHORA, lang: 'es' };
  const r = informeProyecto(base);
  for (const k of ['global', 'areas', 'accion', 'resumen', 'perfil', 'aviso', 'salud', 'segundaOpinion']) assert.ok(k in r, k);
  for (const a of r.areas) {
    assert.ok(!('porQueFalta' in a), `${a.id} has no porQueFalta with full data`);
    assert.ok(a.queMide && a.detalle && Number.isInteger(a.puntos));
  }
  // v6 params (holders with LP, a memecoin category, failures) add explanation only.
  const v6 = informeProyecto({ ...base, mayores: [{ direccion: 'L', pct: 5, etiqueta: 'LP' }], coin: { categories: ['Meme'] }, fallos: { tradesDev: true } });
  assert.deepEqual(v6.areas.map((a) => a.color), r.areas.map((a) => a.color));
  assert.equal(v6.global, r.global);
  assert.equal(v6.salud, r.salud);
  assert.equal(v6.resumen, r.resumen);
});

test('v6 queEsDeCartera: no trades with value is sin-operaciones, trades is con-operaciones, a failed call is null', () => {
  assert.equal(queEsDeCartera([], 42).tipo, 'sin-operaciones');
  assert.match(queEsDeCartera([], 42).texto, /vault, treasury, exchange or reserve/);
  assert.equal(queEsDeCartera([], 0).tipo, 'sin-operaciones');
  assert.match(queEsDeCartera([], 0).texto, /no value/);
  assert.equal(queEsDeCartera([{ kind: 'buy' }], 42).tipo, 'con-operaciones');
  assert.equal(queEsDeCartera(null, 42).tipo, null);
  assert.match(queEsDeCartera(null, 42, 'es').texto, /No pude leer sus operaciones/);
});

// Director review 2026-12-08 (live Blip): the token info arrived but without freeze/mint fields; the reason must say
// that, never «CoinGecko did not send the token info».
test('v6 porQueFalta: token info present without authorities names the authorities, not the whole info', async () => {
  const { informeProyecto } = await import('./semaforo.mjs');
  const r = informeProyecto({ mint: 'x', info: { developer_address: null }, lang: 'es' });
  const reglas = r.areas.find((a) => a.id === 'reglas');
  assert.equal(reglas.porQueFalta.causa, 'sin-dato');
  assert.match(reglas.porQueFalta.texto, /autoridad para congelar o crear/);
  assert.doesNotMatch(reglas.porQueFalta.texto, /no mandó la ficha/);
});

test('v10 reports vs traffic: lifetime reports on a very busy main pool are noise; on a quiet pool they stay yellow (SOL, 2026-12-14)', () => {
  const base = { mint: M, info: info(), trades, tradesDev: [], ahora: AHORA, lang: 'en' };
  const mercadoDe = (o) => informeProyecto({ ...base, pools: [poolV5({ liquidezUsd: 14_206_000, ...o })] }).areas.find((a) => a.id === 'mercado');
  // Orca SOL/USDC live shape: 13 lifetime reports, 6,609 unique traders today -> stays green, the reports are shown.
  const sol = mercadoDe({ reportes: 13, operadores24h: 6609 });
  assert.equal(sol.color, 'verde', JSON.stringify(sol.razones));
  assert.ok(sol.razones.some((x) => /13 suspicious-pool reports/.test(x) && /6,609/.test(x)), JSON.stringify(sol.razones));
  // WIF live shape: 10 reports, 89 traders -> yellow. Unknown traders -> yellow (the old rule).
  assert.equal(mercadoDe({ reportes: 10, operadores24h: 89 }).color, 'amarillo');
  assert.equal(mercadoDe({ reportes: 13 }).color, 'amarillo');
  // The edge: exactly 1 report per 200 traders is yellow.
  assert.equal(mercadoDe({ reportes: 2, operadores24h: 400 }).color, 'amarillo');
  assert.equal(mercadoDe({ reportes: 2, operadores24h: 401 }).color, 'verde');
});

test('subq review: in the memecoin block freeze is red and mint alone is yellow, like the «Token rules» area', () => {
  const coin = { categories: ['Meme'] };
  const base = { coin, creador: { direccion: 'Dev1', pct: 1, ventas: 0 }, concentracion: 20, perfil: PERFILES.normal, lang: 'en' };
  const auth = (i) => memecoinDe({ ...base, info: i }).peligros.find((p) => p.id === 'autoridades');
  assert.equal(auth({ freeze_authority: 'yes', mint_authority: 'no' }).color, 'rojo');
  const soloMint = auth({ freeze_authority: 'no', mint_authority: 'yes' });
  assert.equal(soloMint.color, 'amarillo');
  assert.match(soloMint.texto, /mint more coins/);
  assert.equal(auth({ freeze_authority: 'no', mint_authority: 'no' }).color, 'verde');
});

test('v29 review: one lifetime report is not a signal; reports that colour «Market» are named in its line (JUP 1/160)', () => {
  const base = { mint: M, info: info(), trades, tradesDev: [], ahora: AHORA, lang: 'en' };
  const mercadoDe = (o) => informeProyecto({ ...base, pools: [poolV5({ liquidezUsd: 1_360_000, ...o })] }).areas.find((a) => a.id === 'mercado');
  const jup = mercadoDe({ reportes: 1, operadores24h: 160 });
  assert.equal(jup.color, 'verde', JSON.stringify(jup.razones));
  assert.ok(jup.razones.some((x) => /a single report is not a signal/.test(x)), JSON.stringify(jup.razones));
  assert.equal(mercadoDe({ reportes: 1 }).color, 'verde');
  const wif = mercadoDe({ reportes: 10, operadores24h: 89 });
  assert.equal(wif.color, 'amarillo');
  assert.match(wif.detalle, /^main pool 1,360,000 USD.* · 10 user reports on GeckoTerminal \(suspicious pool\)$/);
});

test('v29 review: the GT Score is not an «Activity» reason (its own chip and the global cap judge it)', () => {
  const r = informeProyecto({ mint: M, info: info({ gt_score: 40 }), pools, trades, tradesDev: [], ahora: AHORA, lang: 'en' });
  const act = r.areas.find((a) => a.id === 'actividad');
  assert.ok(!act.razones.some((x) => /GT Score/.test(x)), JSON.stringify(act.razones));
  assert.doesNotMatch(act.detalle, /GT Score/);
});

test('v29 review: the memecoin GT line uses YOUR minimum, like the header (Cautious 70, Risky 30)', () => {
  const base = { coin: { categories: ['Meme'] }, info: { freeze_authority: 'no', mint_authority: 'no', gt_score: 60 }, creador: { direccion: 'Dev1', pct: 1, ventas: 0 }, concentracion: 20, lang: 'en' };
  const gtDe = (perfil) => memecoinDe({ ...base, perfil }).peligros.find((p) => p.id === 'gtScore');
  assert.equal(gtDe(PERFILES.prudente).color, 'amarillo');
  assert.match(gtDe(PERFILES.prudente).texto, /below your minimum \(70\)/);
  assert.equal(gtDe(PERFILES.normal).color, 'verde');
});

test('v29 review P2: «last trade today», no «0 days ago», singular day', () => {
  assert.equal(MENSAJES.en.ultimaOperacion(0), 'last trade today');
  assert.equal(MENSAJES.es.ultimaOperacion(0), 'última operación hoy');
  assert.equal(MENSAJES.en.ultimaOperacion(1), 'last trade 1 day ago');
  assert.equal(MENSAJES.es.ultimaOperacion(3), 'última operación hace 3 días');
});

test('v30 review: GeckoTerminal floor date reads «N+ days»; the memecoin age uses the same oldest pool as Market', () => {
  const piso = '2026-05-01T00:00:03Z';
  const base = { mint: M, info: info(), trades, tradesDev: [], ahora: AHORA, lang: 'en' };
  const sol = informeProyecto({ ...base, pools: [poolV5({ liquidezUsd: 14_000_000, creado: piso }), poolV5({ liquidezUsd: 9_000_000, creado: piso })] });
  assert.match(sol.areas.find((a) => a.id === 'mercado').detalle, /oldest pool 220\+ days/);
  const bonkPools = [poolV5({ liquidezUsd: 180_000, creado: piso }), poolV5({ liquidezUsd: 60_000, creado: '2023-06-01T10:00:00Z' })];
  const bonk = informeProyecto({ ...base, pools: bonkPools });
  const mercado = bonk.areas.find((a) => a.id === 'mercado').detalle.match(/oldest pool (\d+) days/)[1];
  const meme = memecoinDe({ coin: { categories: ['Meme'] }, info: { freeze_authority: 'no', mint_authority: 'no' }, pools: bonkPools, creador: { direccion: 'Dev1', pct: 1, ventas: 0 }, concentracion: 20, ahora: AHORA, lang: 'en' });
  assert.equal(meme.peligros.find((p) => p.id === 'edad').texto, `Its market is ${mercado} days old.`);
});

test('v30 review P2: real plurals for ignored pools, never «pool(s)»', () => {
  for (const lang of ['en', 'es']) {
    const m = MENSAJES[lang];
    for (const n of [1, 13]) {
      assert.doesNotMatch(m.mercadoIgnorados(n), /\(s\)/);
      assert.doesNotMatch(m.mercadoNoVerificada(n), /\(s\)/);
    }
  }
  assert.match(MENSAJES.en.mercadoIgnorados(13), /13 pools with/);
  assert.match(MENSAJES.es.mercadoNoVerificada(1), /su único pool muestra/);
});
