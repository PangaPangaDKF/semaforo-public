// Tour bubble placement (owner photo 2026-12-14: on step 5 the bubble covered the top of «Watch» with a big font).
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { hayMasTexto, MIN_LIT, posicionBurbuja } from '../src/features/tour/tour-layout.mjs'

const base = { gap: 14, H: 1280, minSqueeze: 190, pad: 6, safeBottom: 60, safeTop: 60 }
const overlaps = (p, rect) => {
  const cardTop = p.top !== undefined ? p.top : base.H - p.bottom - p.maxHeight
  const cardBottom = p.top !== undefined ? p.top + p.maxHeight : base.H - p.bottom
  return cardBottom > rect.y - base.pad && cardTop < rect.y + rect.height + base.pad
}

describe('tour bubble placement', () => {
  it('step 5 on a small phone with a big font: the bubble is squeezed above the buttons, never over them', () => {
    const rect = { height: 190, y: 560 } // «Watching» + «Sell», as in the owner photo
    const p = posicionBurbuja({ ...base, cardHeight: 560, rect })
    assert.equal(p.squeeze, true)
    assert.equal(p.below, false)
    assert.ok(!overlaps(p, rect), JSON.stringify(p))
    assert.ok(p.maxHeight >= 190)
  })

  it('fits below: placed under the piece at natural height', () => {
    const rect = { height: 100, y: 200 }
    const p = posicionBurbuja({ ...base, cardHeight: 300, rect })
    assert.deepEqual([p.below, p.squeeze, p.top], [true, false, 320])
  })

  it('fits above: placed over the piece', () => {
    const rect = { height: 100, y: 1000 }
    const p = posicionBurbuja({ ...base, cardHeight: 300, rect })
    assert.equal(p.below, false)
    assert.equal(p.squeeze, false)
    assert.ok(!overlaps({ ...p, maxHeight: 300, bottom: p.bottom }, rect))
  })

  it('no piece: centred', () => {
    assert.equal(posicionBurbuja({ ...base, cardHeight: 300, rect: null }).top, 490)
  })

  it('step 2, a piece taller than the screen allows: only its top part is lit and the bubble sits under it', () => {
    const rect = { height: 1000, y: 150 } // the verdict card with a big font (owner photo 2026-12-14)
    const p = posicionBurbuja({ ...base, cardHeight: 600, rect })
    assert.ok(p.litHeight >= MIN_LIT && p.litHeight < rect.height, JSON.stringify(p))
    assert.equal(p.below, true)
    assert.ok(p.maxHeight >= base.minSqueeze)
    assert.ok(!overlaps(p, { ...rect, height: p.litHeight }), JSON.stringify(p))
    assert.ok(p.top + p.maxHeight <= base.H - base.safeBottom, 'bubble stays above the navigation bar')
  })

  it('a short piece never gets trimmed', () => {
    for (const y of [150, 600, 1000]) {
      const p = posicionBurbuja({ ...base, cardHeight: 300, rect: { height: 100, y } })
      assert.equal(p.litHeight, undefined, String(y))
    }
  })

  it('steps 5-6: the bubble says there is more text only when it really overflows', () => {
    assert.equal(hayMasTexto({ content: 400, view: 220, y: 0 }), true)
    assert.equal(hayMasTexto({ content: 400, view: 220, y: 180 }), false)
    assert.equal(hayMasTexto({ content: 220, view: 220, y: 0 }), false)
    assert.equal(hayMasTexto({ content: 400, view: 0, y: 0 }), false)
  })
})
