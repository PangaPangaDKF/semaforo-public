// «Check yourself» (owner 2026-12-14, more teaching): 3 questions per level, each tied to a lesson of that level or a
// lower one, both languages, one right answer, and the house rules (Coingecko spelling, no advice).
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { GLOSARIO } from '../src/features/glossary/glossary-data.mjs'
import { preguntasDe, puntaje, QUIZ } from '../src/features/glossary/quiz.mjs'
import { nivelDe } from '../src/features/glossary/ruta.mjs'

const ids = new Set(GLOSARIO.map((g) => g.id))

describe('check yourself quiz', () => {
  it('3 questions per level, unique ids, each tied to a lesson of its level or lower', () => {
    for (const n of [1, 2, 3]) assert.equal(preguntasDe(n).length, 3, `level ${n}`)
    assert.equal(new Set(QUIZ.map((p) => p.id)).size, QUIZ.length)
    for (const p of QUIZ) {
      assert.ok(ids.has(p.leccion), p.id)
      assert.ok(nivelDe(p.leccion) <= p.nivel, `${p.id}: lesson ${p.leccion} is level ${nivelDe(p.leccion)}`)
    }
  })

  it('every question has 3 options, one valid right answer and text in both languages', () => {
    for (const p of QUIZ) {
      assert.equal(p.opciones.length, 3, p.id)
      assert.ok(Number.isInteger(p.correcta) && p.correcta >= 0 && p.correcta < 3, p.id)
      for (const t of [p.q, p.explica, ...p.opciones]) {
        assert.ok(t.en.trim().length > 0 && t.es.trim().length > 0, p.id)
        assert.notEqual(t.en, t.es, `${p.id}: Spanish copy of the English text`)
      }
    }
  })

  it('the right answer is not always in the same place', () => {
    assert.ok(new Set(QUIZ.map((p) => p.correcta)).size >= 3)
  })

  it('house rules: «Coingecko» spelling, never buy/sell advice as a right answer', () => {
    const todo = JSON.stringify(QUIZ)
    assert.doesNotMatch(todo, /CoinGecko/)
    for (const p of QUIZ) assert.doesNotMatch(p.opciones[p.correcta].en, /\b(buy|sell now|guaranteed)\b/i, p.id)
  })

  it('scores a level', () => {
    const [a, b, c] = preguntasDe(1)
    assert.deepEqual(puntaje(1, { [a.id]: a.correcta, [b.id]: b.correcta, [c.id]: (c.correcta + 1) % 3 }), {
      bien: 2,
      total: 3,
    })
    assert.deepEqual(puntaje(2, {}), { bien: 0, total: 3 })
  })
})
