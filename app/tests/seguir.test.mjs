// Follow feedback (Gemini 2026-12-14): the name saved for a followed wallet and the notice under the tapped button.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { avisoAlSeguir, nombreAlSeguir } from '../src/features/semaforo/util/seguir.mjs'

describe('Follow: name and notice', () => {
  it('a liquidity pool is saved tagged as a pool, with the token symbol', () => {
    const base = { dirCorta: '5Q544…fKr', lpNombre: 'Liquidity pool (LP)' }
    assert.equal(nombreAlSeguir({ ...base, tipo: 'lp', etiqueta: 'LP', simbolo: 'SOL' }), 'Liquidity pool (LP) · SOL')
    assert.equal(nombreAlSeguir({ ...base, tipo: 'lp', etiqueta: 'LP', simbolo: '' }), 'Liquidity pool (LP)')
    assert.equal(nombreAlSeguir({ ...base, tipo: 'etiquetada', etiqueta: ' Wallet 3 ' }), 'Wallet 3')
    assert.equal(nombreAlSeguir({ ...base, tipo: 'desconocida', etiqueta: null }), '5Q544…fKr')
  })

  it('every tap gets a notice: saved (pool lesson for an LP) or the reason it was not saved', () => {
    assert.deepEqual(avisoAlSeguir({ ok: true }, 'lp'), { tono: 'ok', clave: 'followSaved', lp: true })
    assert.deepEqual(avisoAlSeguir({ ok: true }, 'desconocida'), { tono: 'ok', clave: 'followSaved', lp: false })
    assert.equal(avisoAlSeguir({ ok: false, reason: 'limit_max_wallets' }, 'lp').clave, 'limitMaxWallets')
    assert.equal(avisoAlSeguir({ ok: false, reason: 'invalid_address' }, null).clave, 'invalidAddress')
    assert.equal(avisoAlSeguir(null, null).tono, 'error')
  })
})
