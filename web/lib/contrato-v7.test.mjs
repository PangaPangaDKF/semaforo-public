// Contract v7 (server cleanup, 2026-12-11): structural guards that the removed Sign-In With Solana / session code
// stays removed, and that the version /api/salud reports is the one written in docs/CONTRATO_API.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CONTRATO_VERSION } from './contrato.mjs';

const raiz = new URL('../../', import.meta.url);
const leer = (ruta) => fs.readFileSync(new URL(ruta, raiz), 'utf8');
const existe = (ruta) => fs.existsSync(new URL(ruta, raiz));

test('contract v7: the dead SIWS/session server code is gone (no /api/auth route, no sesion/siws modules)', () => {
  // v7 review (subq LOW #1): git does not delete folders, so check the route FILES, not the (possibly empty) folder.
  for (const ruta of ['web/app/api/auth/nonce/route.ts', 'web/app/api/auth/verificar/route.ts', 'web/lib/sesion.mjs', 'web/lib/siws.mjs']) {
    assert.equal(existe(ruta), false, `${ruta} must not exist in v7`);
  }
  assert.doesNotMatch(leer('web/app/api/_lib/http.ts'), /dominioDe|tokenDe|siws/, 'http helpers keep no SIWS/session helper');
  assert.doesNotMatch(leer('web/lib/errores.mjs'), /sin_sesion|sinSesion/, 'no 401 error code is produced any more');
});

test('contract v7: both .env.example files list no SESION_SECRETO / SIWS_DOMINIO (nothing reads them)', () => {
  for (const ruta of ['web/.env.example', '.env.example']) {
    assert.doesNotMatch(leer(ruta), /^(SESION_SECRETO|SIWS_DOMINIO)=/m, ruta);
  }
});

test('the contract version constant equals the newest «vN» section of docs/CONTRATO_API.md', () => {
  const versiones = [...leer('docs/CONTRATO_API.md').matchAll(/^\*\*v(\d+)\b/gm)].map((m) => Number(m[1]));
  assert.ok(versiones.length > 0, 'the contract has vN sections');
  assert.equal(CONTRATO_VERSION, `v${Math.max(...versiones)}`);
});
