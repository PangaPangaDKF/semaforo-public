export type EstadoCarteraVigilada = 'sin_operaciones' | 'vio_operacion'

export type PreferenciaIdioma = 'en' | 'es'

export function inicialesToken(simbolo?: string | null, nombre?: string | null): string
export function estadoCarteraVigilada(entrada: unknown): EstadoCarteraVigilada
export function resolverPreferenciaIdioma(guardada: unknown): PreferenciaIdioma
export function formatCantidad(valor: unknown, max?: number): string
export function formatImpacto(pct: unknown): string
export function nivelImpacto(pct: unknown): 'rojo' | 'amarillo' | null
export function usdCompacto(valor: unknown): string | null
export function parteCompras(compras: unknown, ventas: unknown): number | null
export function conteoAreas(areas: { color?: unknown }[] | null | undefined): {
  ok: number
  ojo: number
  salir: number
  gris: number
  total: number
}
export function motivoVeredicto(p: {
  global?: unknown
  areas?: { color?: unknown; titulo?: unknown }[]
  rugRojo?: boolean
  gtBajo?: boolean
}): { tipo: 'rug' | 'rojo' | 'gt' | 'amarillo' | 'gris' | 'verdeGris'; n: number; nombres: string[] } | null
export function apilarFila(label: unknown, value: unknown): boolean
export function listaNatural(nombres: string[], lang: 'en' | 'es'): string
export function rellenoConteo(conteo: { ok: number; total: number }): number | null
