export type GeckoLang = 'en' | 'es'
export type GeckoTone = 'ok' | 'ojo' | 'salir' | 'gris'

export interface GeckoKbEntry {
  id: string
  feature: string
  q: Record<GeckoLang, string>
  a: Record<GeckoLang, string>
  kw: string[]
  acciones: string[]
  /** Glossary lesson id (glossary-data.mjs) this answer can open. */
  leccion?: string
}

export interface GeckoAction {
  id: string
  label: string
  route: string | null
  action: 'replay_tour' | 'open_lesson' | null
  leccion?: string
}

export interface GeckoTokenContext {
  mint?: string | null
  nombre?: string | null
  global?: string | null
  salud?: number | null
  areas?: { titulo: string; color: string }[]
  rugRojo?: boolean
  gtBajo?: boolean
}

export const RUTAS: Record<string, string>
export const MINT_EJEMPLO: string
export const ACCIONES: Record<string, { route?: string; action?: string; label: Record<GeckoLang, string> }>
export const KB: GeckoKbEntry[]
export function normalizar(texto: string | null | undefined): string
export function buscarRespuesta(pregunta: string): GeckoKbEntry | null
export function entradaPorId(id: string): GeckoKbEntry | null
export function accionesDe(entrada: GeckoKbEntry | null, lang: string): GeckoAction[]
export function sugerenciasPara(ruta: string | null | undefined): string[]
export function rutasPermitidas(): Set<string>
export function resumenToken(ctx: GeckoTokenContext | null, lang: string): { tono: GeckoTone; texto: string }
