// Brand spelling in every text the user can see (owner photo 2026-12-13: «CoinGecko has no price history.» on the
// token page while the app writes «Coingecko»). Comments may say anything; string literals may not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ARCHIVOS = ['core/semaforo.mjs', 'core/historia.mjs', 'core/precios.mjs', 'lib/proyecto.mjs'];

test('user-facing texts write «Coingecko», never «CoinGecko»', () => {
  for (const f of ARCHIVOS) {
    const codigo = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')
      .split('\n')
      .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
      .map((l) => l.replace(/\s\/\/.*$/, ''))
      .join('\n');
    const malas = codigo.match(/(['"`])[^'"`\n]*CoinGecko[^'"`\n]*\1/g) ?? [];
    assert.deepEqual(malas, [], `${f} has CoinGecko in a text`);
  }
});
