export type GlossaryLang = 'en' | 'es'
export type GlossaryTone = 'ok' | 'ojo' | 'salir' | 'gris'

export interface GlossaryEntry {
  id: string
  tone: GlossaryTone
  term: Record<GlossaryLang, string>
  summary: Record<GlossaryLang, string>
  how: Record<GlossaryLang, string>
  why: Record<GlossaryLang, string>
  redFlag: Record<GlossaryLang, string>
  url: string | null
  kw: string[]
}

export const GLOSARIO: GlossaryEntry[]
export function leccion(id: string): GlossaryEntry | null
