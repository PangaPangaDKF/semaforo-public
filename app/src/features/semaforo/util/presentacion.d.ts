export type EstadoCarteraVigilada = 'sin_operaciones' | 'vio_operacion'

export type PreferenciaIdioma = 'en' | 'es'

export function inicialesToken(simbolo?: string | null, nombre?: string | null): string
export function estadoCarteraVigilada(entrada: unknown): EstadoCarteraVigilada
export function resolverPreferenciaIdioma(guardada: unknown): PreferenciaIdioma
