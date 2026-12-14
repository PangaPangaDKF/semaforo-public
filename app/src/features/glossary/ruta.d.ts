export type Nivel = 1 | 2 | 3

export const RUTA: readonly { nivel: Nivel; ids: string[] }[]
export const REQUISITOS: Record<string, string[]>
export function nivelDe(id: string): Nivel | null
export function requisitosDe(id: string): string[]
export function progresoRuta(vistas: readonly string[]): {
  total: number
  leidas: number
  porNivel: { nivel: Nivel; total: number; leidas: number; completo: boolean }[]
  siguiente: string | null
}
