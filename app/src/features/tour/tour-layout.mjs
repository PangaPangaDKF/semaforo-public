/**
 * Where the tour bubble goes (pure, tested in tests/tour-layout.test.mjs). Below or above the lit piece, never under
 * the status or navigation bar. When it fits on neither side (small phone + big font: step 5 covered «Watch», owner
 * photo 2026-12-14) it takes the bigger side and is capped to that height (its text scrolls inside), so the lit piece
 * stays fully visible. Only when even that side is under `minSqueeze` it falls back to the safe edge.
 *
 * @param {{ H: number, rect: { y: number, height: number } | null, cardHeight: number, safeTop: number,
 *   safeBottom: number, pad: number, gap: number, minSqueeze: number }} p
 * A piece taller than the screen allows (the verdict card with a big font: step 2 covered its top, owner photo
 * 2026-12-14) has only its TOP part lit (`litHeight`) and the bubble goes right under that part.
 *
 * @returns {{ below: boolean, squeeze: boolean, maxHeight: number, top?: number, bottom?: number, litHeight?: number }}
 */
/** Smallest lit part of a tall piece that still shows what it is (its title row). */
export const MIN_LIT = 72

export function posicionBurbuja({ H, rect, cardHeight, safeTop, safeBottom, pad, gap, minSqueeze }) {
  const full = H - safeTop - safeBottom
  if (!rect) return { below: true, maxHeight: full, squeeze: false, top: Math.max(safeTop, (H - cardHeight) / 2) }
  const spaceAbove = rect.y - pad - gap - safeTop
  const spaceBelow = H - (rect.y + rect.height + pad + gap) - safeBottom
  const below = spaceBelow >= cardHeight || spaceBelow >= spaceAbove
  const room = below ? spaceBelow : spaceAbove
  const squeeze = room < cardHeight && room >= minSqueeze
  if (room < minSqueeze) {
    const bubble = Math.min(cardHeight, Math.max(minSqueeze, Math.round(full * 0.42)))
    const lit = Math.floor(H - safeBottom - bubble - gap - pad * 2 - rect.y)
    if (lit >= MIN_LIT && lit < rect.height) {
      return {
        below: true,
        litHeight: lit,
        maxHeight: bubble,
        squeeze: bubble < cardHeight,
        top: rect.y + lit + pad + gap,
      }
    }
  }
  if (squeeze) {
    return below
      ? { below, maxHeight: room, squeeze, top: rect.y + rect.height + pad + gap }
      : { below, bottom: H - rect.y + pad + gap, maxHeight: room, squeeze }
  }
  return below
    ? {
        below,
        maxHeight: full,
        squeeze,
        top: Math.max(safeTop, Math.min(rect.y + rect.height + pad + gap, H - cardHeight - safeBottom)),
      }
    : {
        below,
        bottom: Math.max(safeBottom, Math.min(H - rect.y + pad + gap, H - cardHeight - safeTop)),
        maxHeight: full,
        squeeze,
      }
}

/**
 * True when the bubble's text goes on below its visible part (it scrolls inside). The cut text with no hint was read
 * as a bug on steps 5 and 6 (owner photos 2026-12-14), so the bubble then says «Scroll for more».
 *
 * @param {{ content: number, view: number, y: number }} b
 */
export function hayMasTexto(b) {
  return b.view > 0 && b.content - b.view - b.y > 8
}
