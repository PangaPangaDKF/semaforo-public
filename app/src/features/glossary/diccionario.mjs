/**
 * The crypto dictionary (owner 2026-12-15: «a part of the app that is a dictionary of crypto terms»). The same lessons
 * as the learning path, as an A–Z list with a search box. Pure helpers, tested in tests/diccionario.test.mjs.
 * The lessons come from the one source, glossary-data.mjs, so the dictionary, the 📖 sheets and the path never differ;
 * the short terms without a lesson come from diccionario-extra.mjs and exist only here.
 */
import { EXTRA } from './diccionario-extra.mjs'
import { GLOSARIO } from './glossary-data.mjs'

/** @typedef {'en' | 'es'} Lang */
/**
 * One row of the dictionary. `leccion` opens the full lesson sheet; `corto` shows its whole definition in the list.
 * @typedef {{ id: string, tipo: 'leccion' | 'corto', term: Record<Lang, string>, texto: Record<Lang, string>, kw: string[], ver: string | null }} Entrada
 */

/** @type {Entrada[]} */
const LECCIONES = GLOSARIO.map((g) => ({
  id: g.id,
  tipo: 'leccion',
  term: g.term,
  texto: g.summary,
  kw: g.kw ?? [],
  ver: null,
}))
/** @type {Entrada[]} */
const CORTOS = EXTRA.map((x) => ({ id: x.id, tipo: 'corto', term: x.term, texto: x.def, kw: x.kw, ver: x.ver }))
const TODAS = [...LECCIONES, ...CORTOS]

const ACENTOS = { á: 'a', à: 'a', ä: 'a', â: 'a', é: 'e', è: 'e', ë: 'e', ê: 'e', í: 'i', ì: 'i', ï: 'i', î: 'i' }
Object.assign(ACENTOS, { ó: 'o', ò: 'o', ö: 'o', ô: 'o', ú: 'u', ù: 'u', ü: 'u', û: 'u', ñ: 'n' })

/**
 * Lowercase, no accents, single spaces: «Camaleón» and «camaleon» match. A fixed table instead of
 * String.normalize/localeCompare, so Node (tests) and Hermes (the phone) always give the same order.
 */
export function normalizar(texto) {
  return String(texto ?? '')
    .toLowerCase()
    .replace(/[áàäâéèëêíìïîóòöôúùüûñ]/g, (c) => ACENTOS[c] ?? c)
    .replace(/\s+/g, ' ')
    .trim()
}

/** Lessons about the app itself (its features and the Gecko): listed apart from the crypto terms. */
export function esDeLaApp(id) {
  return id.startsWith('feature_') || id === 'gecko_chameleon' || id === 'how_gecko_learn_works'
}

function ordenadas(lista, lang) {
  return lista
    .map((g) => ({ g, clave: normalizar(g.term[lang]) }))
    .sort((a, b) => (a.clave < b.clave ? -1 : a.clave > b.clave ? 1 : 0))
    .map((x) => x.g)
}

/** The crypto terms (lessons and short terms together), A–Z in the given language. */
export function terminosCripto(lang) {
  return ordenadas(
    TODAS.filter((g) => !esDeLaApp(g.id)),
    lang,
  )
}

/** The lessons about Gecko Learn itself, A–Z in the given language. */
export function leccionesDeLaApp(lang) {
  return ordenadas(
    LECCIONES.filter((g) => esDeLaApp(g.id)),
    lang,
  )
}

/** Groups an already sorted list by first letter: [{ letra: 'A', items: [...] }]; anything else goes under «#». */
export function porLetra(lista, lang) {
  const grupos = []
  for (const g of lista) {
    const c = normalizar(g.term[lang]).charAt(0).toUpperCase()
    const letra = c >= 'A' && c <= 'Z' ? c : '#'
    const ultimo = grupos[grupos.length - 1]
    if (ultimo && ultimo.letra === letra) ultimo.items.push(g)
    else grupos.push({ letra, items: [g] })
  }
  return grupos
}

/**
 * Search over every lesson and short term. Best first: the name starts with the words typed, the name (in either language) contains
 * them, a keyword contains them, the text shown in the list contains them. Same rank keeps the A–Z order.
 * An empty search returns everything.
 */
export function buscarTerminos(lang, consulta) {
  const todas = ordenadas(TODAS, lang)
  const q = normalizar(consulta)
  if (!q) return todas
  const otro = lang === 'es' ? 'en' : 'es'
  const rango = (g) => {
    const propio = normalizar(g.term[lang])
    if (propio.startsWith(q) || propio.split(/[^a-z0-9]+/).some((p) => p.startsWith(q))) return 0
    if (propio.includes(q) || normalizar(g.term[otro]).includes(q)) return 1
    if (g.kw.some((k) => normalizar(k).includes(q))) return 2
    if (normalizar(g.texto[lang]).includes(q)) return 3
    return -1
  }
  return todas
    .map((g, i) => ({ g, i, r: rango(g) }))
    .filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.g)
}
