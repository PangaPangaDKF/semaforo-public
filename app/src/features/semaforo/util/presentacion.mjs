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
