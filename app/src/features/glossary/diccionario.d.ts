import type { GlossaryLang } from './glossary-data'

/** One row of the dictionary: `leccion` opens the full lesson sheet, `corto` shows its whole definition in the list. */
export interface DictionaryItem {
  id: string
  tipo: 'leccion' | 'corto'
  term: Record<GlossaryLang, string>
  /** The lesson's one-line summary, or the short term's whole definition. */
  texto: Record<GlossaryLang, string>
  kw: string[]
  /** For a short term: the full lesson to read next, or null. */
  ver: string | null
}

export function normalizar(texto: unknown): string
export function esDeLaApp(id: string): boolean
export function terminosCripto(lang: GlossaryLang): DictionaryItem[]
export function leccionesDeLaApp(lang: GlossaryLang): DictionaryItem[]
export function porLetra(
  lista: readonly DictionaryItem[],
  lang: GlossaryLang,
): { letra: string; items: DictionaryItem[] }[]
export function buscarTerminos(lang: GlossaryLang, consulta: string): DictionaryItem[]
