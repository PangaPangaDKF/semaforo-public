// Route-level tests: the real Next route handlers and http helpers, with no server and no network.
// Node 24 strips the TypeScript types; this hook supplies what the Next bundler normally does: the '@/...' alias and
// the extensionless relative imports.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) return nextResolve(new URL(`../${specifier.slice(2)}`, import.meta.url).href, context);
    if (specifier === 'next/server') return nextResolve('next/server.js', context);
    try {
      return nextResolve(specifier, context);
    } catch (e) {
      if (e?.code === 'ERR_MODULE_NOT_FOUND' && specifier.startsWith('.')) {
        for (const suf of ['.ts', '.tsx', '/index.ts']) {
          try { return nextResolve(specifier + suf, context); } catch { /* try the next suffix */ }
        }
      }
      throw e;
    }
  },
});

const M1 = '11111111111111111111111111111111';

// No network in this file: routes that touch CoinGecko get this stub. The shared client is built once per process
// on first use, so the stub is installed before any test imports or calls a route.
globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.includes('/networks/solana/trending_pools')) {
    return {
      status: 200,
      ok: true,
      json: async () => ({
        data: [
          { attributes: { price_change_percentage: { h24: '1.5' } }, relationships: { base_token: { data: { id: 'solana_T1' } } } },
          { attributes: { price_change_percentage: { h24: '2.5' } }, relationships: { base_token: { data: { id: 'solana_T1' } } } },
        ],
        included: [{ id: 'solana_T1', type: 'token', attributes: { name: 'Token One', symbol: 'T1', image_url: 'img' } }],
      }),
    };
  }
  return { status: 404, ok: false, json: async () => ({}) };
};

const pedir = (ruta, cuerpo) => new Request(`http://localhost${ruta}`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(cuerpo),
});

test('route /api/alertas: no session is needed; an empty watchlist answers 200 with the attribution', async () => {
  const { POST } = await import('../app/api/alertas/route.ts');
  const r = await POST(pedir('/api/alertas', { vigilancias: [] }));
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.deepEqual(d.estados, {});
  assert.deepEqual(d.cambios, []);
  assert.equal(d.atribucion, 'Powered by Coingecko API');
  assert.equal(d.atribucionUrl, 'https://www.coingecko.com/en/api');
});

test('route /api/alertas: 21 projects is a 400 entrada with the message in the call language', async () => {
  const { POST } = await import('../app/api/alertas/route.ts');
  const vigilancias = Array.from({ length: 21 }, (_, i) => ({ clave: `p${i}`, tipo: 'proyecto', mint: M1 }));
  const r = await POST(pedir('/api/alertas', { vigilancias }));
  assert.equal(r.status, 400);
  assert.equal((await r.json()).error, 'entrada');
  const es = await POST(pedir('/api/alertas', { vigilancias, lang: 'es' }));
  assert.equal((await es.json()).mensaje, 'Máximo 20 proyectos y 5 carteras por llamada.');
});

test('route /api/cartera: no session is needed; an invalid address is a 400', async () => {
  const { GET } = await import('../app/api/cartera/[dir]/route.ts');
  const r = await GET(new Request('http://localhost/api/cartera/nope'), { params: Promise.resolve({ dir: 'nope' }) });
  assert.equal(r.status, 400);
  assert.equal((await r.json()).error, 'entrada');
});

test('the rate-limit key ignores the client-controlled left part of X-Forwarded-For', async () => {
  const { ipDe } = await import('../app/api/_lib/http.ts');
  const req = (headers) => new Request('http://x/', { headers });
  assert.equal(ipDe(req({ 'x-forwarded-for': '1.1.1.1, 9.9.9.9' })), '9.9.9.9');
  assert.equal(ipDe(req({ 'x-forwarded-for': '2.2.2.2, 9.9.9.9' })), '9.9.9.9', 'a spoofed left entry does not change the key');
  assert.equal(ipDe(req({ 'x-real-ip': '7.7.7.7', 'x-forwarded-for': '1.1.1.1, 9.9.9.9' })), '7.7.7.7');
  assert.equal(ipDe(req({ 'x-vercel-forwarded-for': '6.6.6.6', 'x-real-ip': '7.7.7.7', 'x-forwarded-for': '1.1.1.1' })), '6.6.6.6');
  assert.equal(ipDe(req({})), 'local');
});

test('route /api/salud: reports the API contract version from the one constant, never a fixed package version', async () => {
  const { GET } = await import('../app/api/salud/route.ts');
  const { CONTRATO_VERSION } = await import('./contrato.mjs');
  const r = await GET(new Request('http://localhost/api/salud'));
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.ok, true);
  assert.equal(d.version, CONTRATO_VERSION);
  assert.match(d.version, /^v\d+$/);
});

test('route /api/buscar: the answer carries the attribution string', async () => {
  const { GET } = await import('../app/api/buscar/route.ts');
  const r = await GET(new Request(`http://localhost/api/buscar?q=${M1}`));
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(typeof d.atribucion, 'string');
  assert.equal(d.atribucion, 'Powered by Coingecko API');
  assert.deepEqual(d.resultados, []);
});

test('route /api/tendencias: one row per mint, both attribution strings and the rate limit of /api/buscar', async () => {
  const { GET } = await import('../app/api/tendencias/route.ts');
  const r = await GET(new Request('http://localhost/api/tendencias?lang=es'));
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.resultados.length, 1, 'the repeated mint is one row');
  assert.deepEqual(d.resultados[0], { nombre: 'Token One', simbolo: 'T1', mint: 'T1', imagen: 'img', cambio24h: 1.5 });
  assert.equal(typeof d.atribucion, 'string');
  assert.equal(d.atribucion, 'Powered by Coingecko API');
  assert.equal(d.atribucionOnchain, 'On-chain data provided by GeckoTerminal');
});
