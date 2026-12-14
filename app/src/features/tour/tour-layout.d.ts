export function posicionBurbuja(p: {
  H: number
  rect: { y: number; height: number } | null
  cardHeight: number
  safeTop: number
  safeBottom: number
  pad: number
  gap: number
  minSqueeze: number
}): { below: boolean; squeeze: boolean; maxHeight: number; top?: number; bottom?: number }
