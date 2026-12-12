// Pure helpers for the optional v5 fields of docs/CONTRATO_API.md.
// Every v5 block is additive: when the live server (still v4) does not send it,
// these return null or false and the screen hides the block.

export const BANDAS_GT = ['alta', 'media', 'baja']

const DEFAULT_GT_SOURCE = 'GT Score (GeckoTerminal)'

function texto(value) {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function objeto(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function bandaDePuntos(puntos) {
  if (typeof puntos !== 'number' || !Number.isFinite(puntos)) return null
  const p = Math.max(0, Math.min(100, puntos))
  if (p >= 70) return 'alta'
  if (p >= 50) return 'media'
  return 'baja'
}

export function prepararSegundaOpinion(valor) {
  if (!objeto(valor)) return null
  const fuente = texto(valor.fuente) ?? DEFAULT_GT_SOURCE
  const puntos =
    typeof valor.puntos === 'number' && Number.isFinite(valor.puntos)
      ? Math.max(0, Math.min(100, Math.round(valor.puntos)))
      : null
  const banda = BANDAS_GT.includes(valor.banda) ? valor.banda : bandaDePuntos(puntos)
  return {
    banda,
    bajoTuMinimo: valor.bajoTuMinimo === true,
    chip: `${fuente} ${puntos === null ? '--' : puntos}/100`,
    fuente,
    puntos,
  }
}

export function prepararQueMide(valor) {
  if (!objeto(valor)) return null
  const body = texto(valor.texto)
  if (!body) return null
  return {
    fuentes: Array.isArray(valor.fuentes) ? valor.fuentes.map(texto).filter(Boolean) : [],
    noVe: texto(valor.noVe) ?? '',
    texto: body,
  }
}

export function mostrarVendiendo(valor) {
  return valor === true
}

export function normalizarAtribucion(valor) {
  return texto(valor)
}

export function prepararTendencias(valor) {
  if (!Array.isArray(valor)) return []
  const vistos = new Set()
  const out = []
  for (const item of valor) {
    if (!objeto(item)) continue
    const mint = texto(item.mint)
    if (!mint || vistos.has(mint)) continue
    vistos.add(mint)
    out.push({
      cambio24h: typeof item.cambio24h === 'number' && Number.isFinite(item.cambio24h) ? item.cambio24h : null,
      imagen: texto(item.imagen),
      mint,
      nombre: texto(item.nombre) ?? mint,
      simbolo: texto(item.simbolo) ?? '',
    })
    if (out.length === 8) break
  }
  return out
}
