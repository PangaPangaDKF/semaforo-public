/**
 * Where the tour bubble goes (pure, tested in tests/tour-layout.test.mjs). Below or above the lit piece, never under
 * the status or navigation bar. When it fits on neither side (small phone + big font: step 5 covered «Watch», owner
 * photo 2026-12-14) it takes the bigger side and is capped to that height (its text scrolls inside), so the lit piece
 * stays fully visible. Only when even that side is under `minSqueeze` it falls back to the safe edge.
 *
 * @param {{ H: number, rect: { y: number, height: number } | null, cardHeight: number, safeTop: number,
 *   safeBottom: number, pad: number, gap: number, minSqueeze: number }} p
 * @returns {{ below: boolean, squeeze: boolean, maxHeight: number, top?: number, bottom?: number }}
 */
export function posicionBurbuja({ H, rect, cardHeight, safeTop, safeBottom, pad, gap, minSqueeze }) {
  const full = H - safeTop - safeBottom
  if (!rect) return { below: true, maxHeight: full, squeeze: false, top: Math.max(safeTop, (H - cardHeight) / 2) }
  const spaceAbove = rect.y - pad - gap - safeTop
  const spaceBelow = H - (rect.y + rect.height + pad + gap) - safeBottom
  const below = spaceBelow >= cardHeight || spaceBelow >= spaceAbove
  const room = below ? spaceBelow : spaceAbove
  const squeeze = room < cardHeight && room >= minSqueeze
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
