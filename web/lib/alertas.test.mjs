import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarVigilancias, compararEstados, calcularEstados, LIMITES } from './alertas.mjs';

const M1 = '11111111111111111111111111111111';
const M2 = '22222222222222222222222222222222';
const DIR = '33333333333333333333333333333333';
const proyecto = (clave, mint = M1) => ({ clave, tipo: 'proyecto', mint });
const cartera = (clave, dir = DIR) => ({ clave, tipo: 'cartera', dir, nombre: 'Ana' });

test('free for everyone: up to 20 projects and 5 wallets per call; beyond is a 400 in the language of the call', () => {
  const muchos = [...Array.from({ length: LIMITES.proyectos }, (_, i) => proyecto(`p${i}`, M1)), ...Array.from({ length: LIMITES.carteras }, (_, i) => cartera(`c${i}`))];
  assert.deepEqual(validarVigilancias({ vigilancias: muchos }), { proyectos: 20, carteras: 5 });
  assert.throws(() => validarVigilancias({ vigilancias: [...muchos, proyecto('p20', M2)] }), (e) => e.codigo === 'entrada' && e.status === 400 && /At most 20 projects/.test(e.message));
  assert.throws(() => validarVigilancias({ vigilancias: [...muchos, cartera('c5')], lang: 'es' }), (e) => e.codigo === 'entrada' && e.status === 400 && /Máximo 20 proyectos/.test(e.message));
});

test('bad watches are a 400: duplicate clave, bad mint, bad address, bad tipo', () => {
  assert.throws(() => validarVigilancias({ vigilancias: [proyecto('a'), proyecto('a', M2)] }), (e) => e.codigo === 'entrada');
  assert.throws(() => validarVigilancias({ vigilancias: [proyecto('a', 'nope')] }), (e) => e.codigo === 'entrada');
  assert.throws(() => validarVigilancias({ vigilancias: [cartera('w', 'nope')] }), (e) => e.codigo === 'entrada');
  assert.throws(() => validarVigilancias({ vigilancias: [{ clave: 'x', tipo: 'otro' }] }), (e) => e.codigo === 'entrada');
  assert.throws(() => validarVigilancias({ vigilancias: 'no' }), (e) => e.codigo === 'entrada');
});

test('a change is reported only when a stored state differs; the first run is silent', () => {
  const vigilancias = [proyecto('p1'), cartera('w1')];
  const estados = { p1: 'rojo', w1: 'TX2' };
  assert.deepEqual(compararEstados({ vigilancias, ultimos: {}, estados }), []);
  const cambios = compararEstados({ vigilancias, ultimos: { p1: 'verde', w1: 'TX1' }, estados, lang: 'es' });
  assert.equal(cambios.length, 2);
  assert.equal(cambios[0].color, 'rojo');
  assert.equal(cambios[0].mint, M1);
  assert.match(cambios[0].texto, /El semáforo cambió de verde a rojo/);
  assert.equal(cambios[1].color, 'amarillo');
  assert.match(cambios[1].titulo, /Ana/);
  assert.deepEqual(compararEstados({ vigilancias, ultimos: { p1: 'rojo', w1: 'TX2' }, estados }), []);
});

test('calcularEstados reads the project color and the wallet last tx hash', async () => {
  const cliente = {
    async infoMint() { return { mint_authority: 'no', freeze_authority: 'no', gt_score: 80, developer_address: DIR, developer_holding_percentage: 2, holders: { count: 10, distribution_percentage: { top_10: '10' } } }; },
    async poolsMint() { return [{ liquidezUsd: 500_000, creado: '2026-01-01T00:00:00Z' }]; },
    async tradesToken() { return []; },
    async tradesCartera() { return [{ tx_hash: 'TX9' }]; },
  };
  const estados = await calcularEstados({ cliente, vigilancias: [proyecto('p1'), cartera('w1')], perfil: undefined, ahora: Date.parse('2026-12-07T12:00:00Z') });
  assert.equal(estados.p1, 'verde');
  assert.equal(estados.w1, 'TX9');
});
