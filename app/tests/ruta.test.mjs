// The learning path (owner 2026-12-14): every lesson has one level, features name what to read first, no gaps.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { GLOSARIO } from '../src/features/glossary/glossary-data.mjs'
import { nivelDe, progresoRuta, REQUISITOS, requisitosDe, RUTA } from '../src/features/glossary/ruta.mjs'

const ids = GLOSARIO.map((g) => g.id)

describe('learning path', () => {
  it('every lesson is in exactly one level, and the path has no unknown ids', () => {
    const enRuta = RUTA.flatMap((r) => r.ids)
    assert.equal(new Set(enRuta).size, enRuta.length, 'a lesson is listed twice')
    assert.deepEqual([...enRuta].sort(), [...ids].sort())
    assert.deepEqual(
      RUTA.map((r) => r.nivel),
      [1, 2, 3],
    )
  })

  it('every feature lesson names what to read first, from its own level or a lower one', () => {
    for (const id of ids.filter((x) => x.startsWith('feature_'))) {
      const req = requisitosDe(id)
      assert.ok(req.length >= 2, `${id} has no prerequisites`)
      for (const r of req) {
        assert.ok(ids.includes(r), `${id} needs an unknown lesson ${r}`)
        assert.notEqual(r, id)
        assert.ok(nivelDe(r) <= nivelDe(id), `${id} (level ${nivelDe(id)}) needs ${r} (level ${nivelDe(r)})`)
      }
    }
    for (const k of Object.keys(REQUISITOS)) assert.ok(ids.includes(k), k)
  })

  it('level 1 needs no Solana knowledge: it starts with Solana itself and has no prerequisites', () => {
    assert.equal(RUTA[0].ids[0], 'solana')
    for (const id of RUTA[0].ids) {
      for (const r of requisitosDe(id)) assert.equal(nivelDe(r), 1, `${id} -> ${r}`)
    }
  })

  it('progress counts per level and points to the first unread lesson in teaching order', () => {
    const vacio = progresoRuta([])
    assert.equal(vacio.leidas, 0)
    assert.equal(vacio.total, ids.length)
    assert.equal(vacio.siguiente, 'solana')
    const p = progresoRuta(['solana', 'sol_gas', 'no-existe', 'gt_score'])
    assert.equal(p.leidas, 3)
    assert.equal(p.siguiente, 'wallet_seed')
    assert.deepEqual(
      p.porNivel.map((n) => n.leidas),
      [2, 1, 0],
    )
    const todo = progresoRuta(ids)
    assert.equal(todo.siguiente, null)
    assert.ok(todo.porNivel.every((n) => n.completo))
  })
})
