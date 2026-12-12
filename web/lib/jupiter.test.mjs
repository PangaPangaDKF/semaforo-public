import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { cotizarVenta, USDC_MAINNET } from './jupiter.mjs';

const MINT = 'Mint1111111111111111111111111111111111111111';
const DIR = '11111111111111111111111111111111';
const API_KEY = randomBytes(8).toString('hex');
const quote = { inputMint: MINT, outputMint: USDC_MAINNET, outAmount: '2500000', priceImpactPct: '0.01', routePlan: [{ swapInfo: { label: 'Raydium' } }, { swapInfo: { label: 'Orca' } }] };

function fetchFalso(registro, o = {}) {
  return async (url, init = {}) => {
    registro.push({ url: String(url), init });
    if (String(url).includes('/quote')) return { ok: true, status: 200, json: async () => quote };
    if (String(url).includes('/swap')) return { ok: !o.swapFalla, status: o.swapFalla ? 500 : 200, json: async () => ({ swapTransaction: 'BASE64TX' }) };
    return { ok: false, status: 404, json: async () => ({}) };
  };
}

test('devnet quotes against mainnet USDC and does not build a transaction', async () => {
  const reg = [];
  const r = await cotizarVenta({ mint: MINT, cantidad: '1000', direccion: DIR, cluster: 'devnet', fetchImpl: fetchFalso(reg), apiKey: '' });
  assert.equal(r.simulacion, true);
  assert.equal(r.cotizacion.salidaUsdc, 2.5);
  assert.equal(r.cotizacion.ruta, 'Raydium -> Orca');
  assert.equal(reg.length, 1);
  assert.match(reg[0].url, new RegExp(`outputMint=${USDC_MAINNET}`));
  assert.match(reg[0].url, /amount=1000/);
  assert.equal(reg[0].init.headers['x-api-key'], undefined);
});

test('mainnet returns the UNSIGNED Jupiter transaction and sends the optional key', async () => {
  const reg = [];
  const r = await cotizarVenta({ mint: MINT, cantidad: '1000', direccion: DIR, cluster: 'mainnet', fetchImpl: fetchFalso(reg), apiKey: API_KEY });
  assert.equal(r.tx, 'BASE64TX');
  assert.equal(reg.length, 2);
  assert.equal(reg[1].init.headers['x-api-key'], API_KEY);
  assert.equal(JSON.parse(reg[1].init.body).userPublicKey, DIR);
});

test('bad input is a 400 and a Jupiter failure is a 502 that never echoes the key', async () => {
  await assert.rejects(cotizarVenta({ mint: 'nope', cantidad: '1', direccion: DIR, fetchImpl: fetchFalso([]) }), (e) => e.codigo === 'entrada');
  await assert.rejects(cotizarVenta({ mint: MINT, cantidad: '1.5', direccion: DIR, fetchImpl: fetchFalso([]) }), (e) => e.codigo === 'entrada');
  await assert.rejects(cotizarVenta({ mint: MINT, cantidad: '1', direccion: 'nope', fetchImpl: fetchFalso([]) }), (e) => e.codigo === 'entrada');
  await assert.rejects(
    cotizarVenta({ mint: MINT, cantidad: '1', direccion: DIR, apiKey: API_KEY, fetchImpl: async () => ({ ok: false, status: 500, json: async () => ({ error: API_KEY }) }) }),
    (e) => e.codigo === 'proveedor' && !e.message.includes(API_KEY),
  );
  await assert.rejects(cotizarVenta({ mint: MINT, cantidad: '1', direccion: DIR, cluster: 'mainnet', fetchImpl: fetchFalso([], { swapFalla: true }) }), (e) => e.codigo === 'proveedor');
});

test('a Jupiter call that never answers is a 502 proveedor after the timeout, not a hang', async () => {
  const t0 = Date.now();
  await assert.rejects(
    cotizarVenta({ mint: MINT, cantidad: '1', direccion: DIR, fetchImpl: () => new Promise(() => {}), tiempoMs: 50, apiKey: '' }),
    (e) => e.codigo === 'proveedor' && e.status === 502 && /in time/.test(e.message),
  );
  assert.ok(Date.now() - t0 < 2000, 'the timeout fires fast');
});

test('a quote for another route is a 502, and 0 or more than u64 raw units is a 400', async () => {
  const otraRuta = async (url) => (String(url).includes('/quote')
    ? { ok: true, status: 200, json: async () => ({ ...quote, outputMint: 'Otro1111111111111111111111111111111111111111' }) }
    : { ok: false, status: 404, json: async () => ({}) });
  await assert.rejects(cotizarVenta({ mint: MINT, cantidad: '1000', direccion: DIR, fetchImpl: otraRuta }), (e) => e.codigo === 'proveedor' && e.status === 502);
  const otroMint = async (url) => (String(url).includes('/quote')
    ? { ok: true, status: 200, json: async () => ({ ...quote, inputMint: 'Otro1111111111111111111111111111111111111111' }) }
    : { ok: false, status: 404, json: async () => ({}) });
  await assert.rejects(cotizarVenta({ mint: MINT, cantidad: '1000', direccion: DIR, fetchImpl: otroMint }), (e) => e.codigo === 'proveedor' && e.status === 502);
  await assert.rejects(cotizarVenta({ mint: MINT, cantidad: '0', direccion: DIR, fetchImpl: fetchFalso([]) }), (e) => e.codigo === 'entrada' && e.status === 400);
  await assert.rejects(cotizarVenta({ mint: MINT, cantidad: '18446744073709551616', direccion: DIR, fetchImpl: fetchFalso([]) }), (e) => e.codigo === 'entrada' && e.status === 400);
  assert.equal((await cotizarVenta({ mint: MINT, cantidad: '18446744073709551615', direccion: DIR, fetchImpl: fetchFalso([]) })).simulacion, true, 'u64 max is still accepted');
});
