export type GtBanda = 'alta' | 'media' | 'baja'

export interface SegundaOpinionPreparada {
  banda: GtBanda | null
  bajoTuMinimo: boolean
  chip: string
  fuente: string
  puntos: number | null
}

export interface QueMidePreparado {
  fuentes: string[]
  noVe: string
  texto: string
}

export interface TendenciaPreparada {
  cambio24h: number | null
  /* Remote URL from the server, or a local bundled PNG (`require(...)`) for the example chips. */
  imagen: string | number | null
  mint: string
  nombre: string
  simbolo: string
}

export const BANDAS_GT: readonly GtBanda[]

export function bandaDePuntos(puntos: unknown): GtBanda | null
export function prepararSegundaOpinion(valor: unknown): SegundaOpinionPreparada | null
export function prepararQueMide(valor: unknown): QueMidePreparado | null
export function mostrarVendiendo(valor: unknown): boolean
export function normalizarAtribucion(valor: unknown): string | null
export function prepararTendencias(valor: unknown): TendenciaPreparada[]
