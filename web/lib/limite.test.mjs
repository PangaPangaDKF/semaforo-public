import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearLimite } from './limite.mjs';

test('a caller gets max requests per window, then a fresh window; callers are independent', () => {
  let t = 0;
  const permitido = crearLimite({ max: 3, ventanaMs: 1000, ahora: () => t });
  assert.equal(permitido('a'), true);
  assert.equal(permitido('a'), true);
  assert.equal(permitido('a'), true);
  assert.equal(permitido('a'), false);
  assert.equal(permitido('b'), true);
  t = 1000;
  assert.equal(permitido('a'), true);
});

test('the bucket map is capped (LRU): a flood of distinct callers cannot grow it without bound', () => {
  const permitido = crearLimite({ max: 2, ventanaMs: 1000, ahora: () => 0, maxClaves: 3 });
  for (let i = 0; i < 50; i++) permitido(`ip-${i}`);
  assert.ok(permitido.cubos.size <= 3, `size ${permitido.cubos.size}`);
  assert.ok(permitido.cubos.has('ip-49'), 'the newest caller stays');
  assert.equal(permitido.cubos.has('ip-0'), false);
});
