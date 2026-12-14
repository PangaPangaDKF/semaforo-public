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
