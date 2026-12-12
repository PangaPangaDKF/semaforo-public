export type TipoCartera = 'lp' | 'creador' | 'etiquetada' | 'desconocida'
export type PorQueFaltaCausa = 'sin-dato' | 'no-se-pudo-preguntar'
export type PeligroColor = 'verde' | 'amarillo' | 'rojo' | 'gris'

export interface PorQueFaltaPreparado {
  causa: PorQueFaltaCausa
  significa: string
  texto: string
}

export interface MemecoinPeligroPreparado {
  color: PeligroColor
  id: string
  texto: string
}

export interface MemecoinPreparada {
  es: boolean | null
  noVe: string
  peligros: MemecoinPeligroPreparado[]
  senales: string[]
  texto: string | null
}

export interface QueEsCarteraPreparado {
  tipo: 'sin-operaciones' | 'con-operaciones' | null
  texto: string
}

export const TIPOS_CARTERA: readonly TipoCartera[]
export const CAUSAS_POR_QUE_FALTA: readonly PorQueFaltaCausa[]
export const COLORES_PELIGRO: readonly PeligroColor[]

export function prepararPorQueFalta(valor: unknown): PorQueFaltaPreparado | null
export function prepararTipoCartera(valor: unknown): TipoCartera | null
export function prepararMemecoin(valor: unknown): MemecoinPreparada | null
export function prepararQueEsCartera(valor: unknown): QueEsCarteraPreparado | null
