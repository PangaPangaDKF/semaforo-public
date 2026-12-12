/** Splits a theme colour into an SVG colour plus its alpha (tokens may arrive as #rrggbbaa). */
export function splitAlpha(raw: string | undefined, fallback = 'currentColor'): { color: string; opacity: number } {
  if (!raw) return { color: fallback, opacity: 0 }
  const hex = raw.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i)
  if (hex) return { color: `#${hex[1]}`, opacity: hex[2] ? parseInt(hex[2], 16) / 255 : 1 }
  const rgb = raw.match(/^rgba?\(([^)]+)\)$/i)
  if (rgb) {
    const parts = rgb[1]
      .split(/[ ,/]+/)
      .filter(Boolean)
      .map(Number)
    return { color: `rgb(${parts[0]},${parts[1]},${parts[2]})`, opacity: parts.length > 3 ? parts[3] : 1 }
  }
  return { color: raw, opacity: 1 }
}
