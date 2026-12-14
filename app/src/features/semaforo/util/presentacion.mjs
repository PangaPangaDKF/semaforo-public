// Pure presentation helpers for the Semáforo screens.
// Zero React Native dependencies, so `node --test tests/*.test.mjs` can exercise them;
// the screens import them through the typed declaration `presentacion.d.ts`.

const COLORES_SEMAFORO = new Set([
  'green',
  'yellow',
  'red',
  'grey',
  'gray',
  'verde',
  'amarillo',
  'rojo',
  'gris',
  'ok',
  'amber',
  'warn',
  'warning',
  'bad',
  'danger',
])

const SIN_OPERACION = new Set(['', 'null', 'undefined'])

/**
 * Short initials for a token avatar: 1 letter when the symbol has 1-3 characters, 2 otherwise.
 * Falls back to the name, then to '?'. Uppercase, alphanumeric only, so nothing gets clipped.
 * @param {string | null | undefined} simbolo
 * @param {string | null | undefined} [nombre]
 * @returns {string}
 */
export function inicialesToken(simbolo, nombre) {
  const fromSymbol = String(simbolo ?? '').trim()
  const source = (fromSymbol || String(nombre ?? '').trim()).toUpperCase()
  const letters = [...source].filter((ch) => /[0-9A-ZÁÉÍÓÚÜÑ]/.test(ch)).join('')
  if (!letters) return '?'
  return letters.length <= 3 ? letters.slice(0, 1) : letters.slice(0, 2)
}

/**
 * State of a watched wallet. The server stores the hash of its last trade (or null) as the
 * wallet state, never a colour; a colour is treated as "no operation", never as a trade.
 * @param {unknown} entrada raw stored state (hash, null, undefined, colour…)
 * @returns {'sin_operaciones' | 'vio_operacion'}
 */
export function estadoCarteraVigilada(entrada) {
  const value = typeof entrada === 'string' ? entrada.trim() : ''
  if (SIN_OPERACION.has(value.toLowerCase())) return 'sin_operaciones'
  if (COLORES_SEMAFORO.has(value.toLowerCase())) return 'sin_operaciones'
  return 'vio_operacion'
}

/**
 * Language preference to use at startup. Owner 2026-12-12: the app is English first; Spanish only when the
 * user picked it in Settings. A saved 'auto' (old builds followed the phone) and anything unknown become 'en'
 * (supersedes the 2026-12-08 order, L-162).
 * @param {unknown} guardada value read from storage
 * @returns {'en' | 'es'}
 */
export function resolverPreferenciaIdioma(guardada) {
  return guardada === 'es' ? 'es' : 'en'
}

const aNumero = (v) => {
  const n = typeof v === 'string' ? Number(v) : v
  return typeof n === 'number' && Number.isFinite(n) ? n : null
}

/**
 * A token amount for a narrow row (owner photo 2026-12-14: «2.026515 USDC» ran off the card): at most `max`
 * decimals, trailing zeros removed, thousands separated. null/garbage -> '—'.
 * @param {unknown} valor @param {number} [max] @returns {string}
 */
export function formatCantidad(valor, max = 4) {
  const n = aNumero(valor)
  if (n == null) return '—'
  return n.toLocaleString('en-US', { maximumFractionDigits: max, minimumFractionDigits: 0 })
}

/**
 * Price impact in percent with at most 2 decimals («0.29617938756226» -> «0.30%»); a tiny non-zero impact reads
 * «<0.01%». null/garbage -> '—'.
 * @param {unknown} pct @returns {string}
 */
export function formatImpacto(pct) {
  const n = aNumero(pct)
  if (n == null) return '—'
  const a = Math.abs(n)
  if (a > 0 && a < 0.01) return '<0.01%'
  return `${a.toFixed(2)}%`
}

/**
 * Slippage warning tier of a Jupiter quote: >= 5 % red, >= 2 % yellow, else null (no warning).
 * @param {unknown} pct @returns {'rojo' | 'amarillo' | null}
 */
export function nivelImpacto(pct) {
  const n = aNumero(pct)
  if (n == null) return null
  const a = Math.abs(n)
  if (a >= 5) return 'rojo'
  if (a >= 2) return 'amarillo'
  return null
}

/**
 * Compact dollars for dense rows: $324K, $1.2M, $3.4B; null -> null (the row hides the metric, never «$0»).
 * @param {unknown} valor @returns {string | null}
 */
export function usdCompacto(valor) {
  const n = aNumero(valor)
  if (n == null || n < 0) return null
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${Math.round(n / 1e3)}K`
  return `$${Math.round(n)}`
}

/**
 * Share of buys in the last 24 h trades (0-1), or null when there are no trades or the numbers are unknown.
 * @param {unknown} compras @param {unknown} ventas @returns {number | null}
 */
export function parteCompras(compras, ventas) {
  const b = aNumero(compras)
  const s = aNumero(ventas)
  if (b == null || s == null || b < 0 || s < 0 || b + s === 0) return null
  return b / (b + s)
}

const COLOR_GRUPO = { verde: 'ok', green: 'ok', amarillo: 'ojo', yellow: 'ojo', rojo: 'salir', red: 'salir' }

/**
 * How many of the evaluated areas are OK / watch / danger / no data (Gemini clarity pass 2026-12-14: «4 of 6 checks
 * OK» instead of an opaque «69/100» that a cap keeps at 69 or 39). Anything that is not a known colour counts as
 * no data, never as OK.
 * @param {Array<{ color?: unknown }> | null | undefined} areas
 * @returns {{ ok: number, ojo: number, salir: number, gris: number, total: number }}
 */
export function conteoAreas(areas) {
  const c = { gris: 0, ojo: 0, ok: 0, salir: 0, total: 0 }
  for (const a of Array.isArray(areas) ? areas : []) {
    const g = COLOR_GRUPO[String(a?.color ?? '').toLowerCase()] ?? 'gris'
    c[g] += 1
    c.total += 1
  }
  return c
}

/**
 * Why the overall colour is what it is, in one line (the app maps `tipo` to its text). null for an all-data green;
 * a green with grey checks says which ones had no data (emulator review 2026-12-14: SOL green with «2 no data» looked
 * like it broke «missing data is never green»). Every coloured area is named (it named only 2 of 4).
 * Order: a red rug-pull warning, red areas, a GT Score under the user's minimum (caps at yellow), yellow areas,
 * grey (not enough data).
 * @param {{ global?: unknown, areas?: Array<{ color?: unknown, titulo?: unknown }>, rugRojo?: boolean, gtBajo?: boolean }} p
 * @returns {{ tipo: 'rug' | 'rojo' | 'gt' | 'amarillo' | 'gris' | 'verdeGris', n: number, nombres: string[] } | null}
 */
export function motivoVeredicto({ areas = [], global, gtBajo = false, rugRojo = false } = {}) {
  const g = COLOR_GRUPO[String(global ?? '').toLowerCase()] ?? 'gris'
  const lista = Array.isArray(areas) ? areas : []
  const de = (grupo) =>
    lista.filter((a) => COLOR_GRUPO[String(a?.color ?? '').toLowerCase()] === grupo).map((a) => String(a?.titulo ?? ''))
  if (g === 'ok') {
    // Grey is «anything that is not a known colour» (conteoAreas): missing, null or 'gris'.
    const grises = lista
      .filter((a) => !COLOR_GRUPO[String(a?.color ?? '').toLowerCase()])
      .map((a) => String(a?.titulo ?? ''))
    return grises.length ? { n: grises.length, nombres: grises, tipo: 'verdeGris' } : null
  }
  if (g === 'salir') {
    if (rugRojo) return { n: 1, nombres: [], tipo: 'rug' }
    const rojas = de('salir')
    return { n: rojas.length, nombres: rojas, tipo: 'rojo' }
  }
  if (g === 'ojo') {
    if (gtBajo && de('ojo').length === 0) return { n: 0, nombres: [], tipo: 'gt' }
    const amarillas = de('ojo')
    return {
      n: amarillas.length,
      nombres: amarillas,
      tipo: gtBajo && amarillas.length === 0 ? 'gt' : 'amarillo',
    }
  }
  return { n: 0, nombres: [], tipo: 'gris' }
}

/**
 * Token history rows (Gemini 2026-12-14: «Holders since Oct 2024» broke into «Hol / ders» next to
 * «723,460 → 3,929,129»). A wide value, or a long label + value pair, goes on its own line under the label.
 */
export function apilarFila(label, value) {
  const l = String(label ?? '').length
  const v = String(value ?? '').length
  return v >= 14 || l + v >= 34
}

/**
 * A list read aloud: «A», «A y B», «A, B y C» (en: «A and B», «A, B and C»). The verdict line used «A, B», which read
 * like a cut sentence on the emulator (2026-12-14).
 * @param {string[]} nombres
 * @param {'en' | 'es'} lang
 * @returns {string}
 */
export function listaNatural(nombres, lang) {
  const xs = (Array.isArray(nombres) ? nombres : []).filter((x) => typeof x === 'string' && x.length > 0)
  if (xs.length <= 1) return xs.join('')
  const y = lang === 'es' ? ' y ' : ' and '
  return `${xs.slice(0, -1).join(', ')}${y}${xs[xs.length - 1]}`
}

/**
 * How full the health bar is: the share of checks that are OK, so it always agrees with the «X/6 OK» beside it (v29
 * review: 5/6 and 3/6 both filled ~69% because the bar showed the capped 0-100 score). null when nothing was checked.
 * @param {{ ok: number, total: number }} conteo
 * @returns {number | null}
 */
export function rellenoConteo(conteo) {
  if (!conteo || !(conteo.total > 0)) return null
  return Math.round((100 * conteo.ok) / conteo.total)
}
