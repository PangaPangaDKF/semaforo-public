// Pure, zero-RN-dependency domain logic for Semáforo.
// Tested directly by `node --test tests/*.test.mjs` and imported via typed wrappers in `src/features/semaforo/util/*`.

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
const BASE58_MAP = new Map([...BASE58_ALPHABET].map((ch, idx) => [ch, idx]))

export const PROFILE_PRESETS = Object.freeze({
  prudente: Object.freeze({
    top10Rojo: 50,
    top10Amarillo: 30,
    liquidezRoja: 50_000,
    liquidezAmarilla: 250_000,
    edadMinDias: 30,
    devMaxPct: 5,
    gtMin: 70,
    ventaMaxPct: 60,
  }),
  normal: Object.freeze({
    top10Rojo: 80,
    top10Amarillo: 50,
    liquidezRoja: 10_000,
    liquidezAmarilla: 100_000,
    edadMinDias: 7,
    devMaxPct: 15,
    gtMin: 50,
    ventaMaxPct: 70,
  }),
  arriesgado: Object.freeze({
    top10Rojo: 95,
    top10Amarillo: 80,
    liquidezRoja: 2_000,
    liquidezAmarilla: 20_000,
    edadMinDias: 1,
    devMaxPct: 30,
    gtMin: 30,
    ventaMaxPct: 85,
  }),
})

export const PROFILE_FIELD_LIMITS = Object.freeze({
  top10Amarillo: Object.freeze({ min: 1, max: 99 }),
  top10Rojo: Object.freeze({ min: 1, max: 100 }),
  liquidezRoja: Object.freeze({ min: 0, max: 100_000_000 }),
  liquidezAmarilla: Object.freeze({ min: 0, max: 100_000_000 }),
  edadMinDias: Object.freeze({ min: 0, max: 3650 }),
  devMaxPct: Object.freeze({ min: 0, max: 100 }),
  gtMin: Object.freeze({ min: 0, max: 100 }),
  ventaMaxPct: Object.freeze({ min: 1, max: 100 }),
})

export const PROFILE_NUMBER_KEYS = Object.freeze([
  'top10Rojo',
  'top10Amarillo',
  'liquidezRoja',
  'liquidezAmarilla',
  'edadMinDias',
  'devMaxPct',
  'gtMin',
  'ventaMaxPct',
])

/**
 * Validates all 8 custom profile numbers against sane bounds and cross-field ordering.
 * @param {Record<string, unknown>} raw
 */
export function validateProfileNumbers(raw) {
  /** @type {Record<string, string>} */
  const errors = {}
  /** @type {Record<string, number>} */
  const parsed = {}

  if (!raw || typeof raw !== 'object') {
    for (const key of PROFILE_NUMBER_KEYS) {
      errors[key] = 'invalid_number'
    }
    return { ok: false, errors }
  }

  for (const key of PROFILE_NUMBER_KEYS) {
    const rawVal = raw[key]
    const num =
      typeof rawVal === 'number'
        ? rawVal
        : typeof rawVal === 'string' && rawVal.trim() !== ''
          ? Number(rawVal.trim())
          : Number.NaN

    const limits = PROFILE_FIELD_LIMITS[key]
    if (!Number.isFinite(num)) {
      errors[key] = 'invalid_number'
      continue
    }
    if (num < limits.min || num > limits.max) {
      errors[key] = 'out_of_range'
      continue
    }
    parsed[key] = Math.round(num * 100) / 100
  }

  if (parsed.top10Amarillo !== undefined && parsed.top10Rojo !== undefined && parsed.top10Amarillo > parsed.top10Rojo) {
    errors.top10Amarillo = 'yellow_above_red'
    errors.top10Rojo = 'red_below_yellow'
  }

  if (
    parsed.liquidezRoja !== undefined &&
    parsed.liquidezAmarilla !== undefined &&
    parsed.liquidezRoja > parsed.liquidezAmarilla
  ) {
    errors.liquidezRoja = 'red_above_yellow_liquidity'
    errors.liquidezAmarilla = 'yellow_below_red_liquidity'
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    value: {
      top10Rojo: parsed.top10Rojo,
      top10Amarillo: parsed.top10Amarillo,
      liquidezRoja: parsed.liquidezRoja,
      liquidezAmarilla: parsed.liquidezAmarilla,
      edadMinDias: parsed.edadMinDias,
      devMaxPct: parsed.devMaxPct,
      gtMin: parsed.gtMin,
      ventaMaxPct: parsed.ventaMaxPct,
    },
  }
}

/**
 * Resolves the API `perfil` payload sent to `/api/proyecto` and `/api/alertas`.
 * Presets send their preset name; `'mio'` sends validated numbers (falling back to normal if corrupted).
 * @param {'prudente' | 'normal' | 'arriesgado' | 'mio'} selectedProfile
 * @param {Record<string, number>} customNumbers
 */
export function resolveApiPerfil(selectedProfile, customNumbers) {
  if (selectedProfile === 'prudente' || selectedProfile === 'normal' || selectedProfile === 'arriesgado') {
    return selectedProfile
  }
  const check = validateProfileNumbers(customNumbers)
  return check.ok ? check.value : { ...PROFILE_PRESETS.normal }
}

/**
 * Returns effective numbers currently active for display/editing.
 * @param {'prudente' | 'normal' | 'arriesgado' | 'mio'} selectedProfile
 * @param {Record<string, number>} customNumbers
 */
export function getEffectiveProfileNumbers(selectedProfile, customNumbers) {
  if (selectedProfile === 'prudente' || selectedProfile === 'normal' || selectedProfile === 'arriesgado') {
    return { ...PROFILE_PRESETS[selectedProfile] }
  }
  const check = validateProfileNumbers(customNumbers)
  return check.ok ? check.value : { ...PROFILE_PRESETS.normal }
}

/**
 * Deterministic canonical JSON string (lexicographically sorted object keys).
 * @param {unknown} value
 * @returns {string}
 */
export function canonicalizeJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value)
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalizeJson(item)).join(',')}]`
  }
  const record = /** @type {Record<string, unknown>} */ (value)
  const keys = Object.keys(record)
    .filter((k) => record[k] !== undefined)
    .sort()
  const entries = keys.map((k) => `${JSON.stringify(k)}:${canonicalizeJson(record[k])}`)
  return `{${entries.join(',')}}`
}

/**
 * Computes lowercase hex SHA-256 of UTF-8 text using WebCrypto (`globalThis.crypto.subtle`).
 * @param {string} text
 * @returns {Promise<string>}
 */
export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text)
  const subtle = globalThis.crypto?.subtle
  if (!subtle) {
    throw new Error('WebCrypto subtle.digest is unavailable in this environment.')
  }
  const digest = await subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Builds the canonical rules payload and Memo string `semaforo-reglas:v1:<sha256>`.
 * @param {{
 *   selectedProfile: 'prudente' | 'normal' | 'arriesgado' | 'mio',
 *   customNumbers: Record<string, number>,
 *   alertRed: boolean,
 *   alertYellow: boolean
 * }} rulesState
 */
export async function buildRulesMemo(rulesState) {
  const numbers = getEffectiveProfileNumbers(rulesState.selectedProfile, rulesState.customNumbers)
  const canonicalPayload = canonicalizeJson({
    alertas: {
      amarillo: Boolean(rulesState.alertYellow),
      rojo: Boolean(rulesState.alertRed),
    },
    numeros: numbers,
    perfil: rulesState.selectedProfile,
    v: 1,
  })
  const hash = await sha256Hex(canonicalPayload)
  return {
    canonicalJson: canonicalPayload,
    hash,
    memo: `semaforo-reglas:v1:${hash}`,
  }
}

/**
 * Normalizes any server or cached color representation into `'green' | 'yellow' | 'red' | 'grey'`.
 * Rule: missing or unknown data is NEVER green — always `'grey'`.
 * @param {unknown} raw
 * @returns {'green' | 'yellow' | 'red' | 'grey'}
 */
export function normalizeTrafficColor(raw) {
  if (typeof raw !== 'string') {
    return 'grey'
  }
  switch (raw.trim().toLowerCase()) {
    case 'verde':
    case 'green':
    case 'ok':
      return 'green'
    case 'amarillo':
    case 'yellow':
    case 'amber':
    case 'warn':
    case 'warning':
      return 'yellow'
    case 'rojo':
    case 'red':
    case 'bad':
    case 'danger':
      return 'red'
    case 'gris':
    case 'grey':
    case 'gray':
    default:
      return 'grey'
  }
}

/**
 * Decodes a Base58 string into bytes, returning `null` if invalid characters appear.
 * @param {string} input
 * @returns {Uint8Array | null}
 */
export function decodeBase58(input) {
  if (typeof input !== 'string' || input.length === 0) {
    return null
  }
  const bytes = [0]
  for (let i = 0; i < input.length; i += 1) {
    const val = BASE58_MAP.get(input[i])
    if (val === undefined) {
      return null
    }
    let carry = val
    for (let j = 0; j < bytes.length; j += 1) {
      carry += bytes[j] * 58
      bytes[j] = carry & 0xff
      carry >>= 8
    }
    while (carry > 0) {
      bytes.push(carry & 0xff)
      carry >>= 8
    }
  }
  let leadingZeros = 0
  while (leadingZeros < input.length && input[leadingZeros] === '1') {
    leadingZeros += 1
  }
  const out = new Uint8Array(leadingZeros + (input.length === leadingZeros ? 0 : bytes.length))
  for (let i = 0; i < bytes.length && input.length !== leadingZeros; i += 1) {
    out[out.length - 1 - i] = bytes[i]
  }
  return out
}

/**
 * Validates that a string is a 32-byte Solana Base58 public key / mint address.
 * @param {unknown} candidate
 * @returns {boolean}
 */
export function isValidSolanaAddress(candidate) {
  if (typeof candidate !== 'string') {
    return false
  }
  const trimmed = candidate.trim()
  if (trimmed.length < 32 || trimmed.length > 44) {
    return false
  }
  const decoded = decodeBase58(trimmed)
  return decoded !== null && decoded.length === 32
}

/**
 * Parses a QR scan or pasted string (raw base58, `solana:<addr>?spl-token=<mint>`, or explorer URL).
 * @param {string} raw
 * @returns {{ address: string | null, splTokenMint: string | null, query: string }}
 */
export function parseScannedSolanaTarget(raw) {
  const trimmed = String(raw ?? '').trim()
  if (!trimmed) {
    return { address: null, splTokenMint: null, query: '' }
  }

  if (isValidSolanaAddress(trimmed)) {
    return { address: trimmed, splTokenMint: null, query: trimmed }
  }

  if (trimmed.toLowerCase().startsWith('solana:')) {
    const withoutScheme = trimmed.slice('solana:'.length)
    const [rawPath, rawQuery = ''] = withoutScheme.split('?')
    const cleanTarget = decodeURIComponent(rawPath || '')
      .replace(/^\/+/, '')
      .trim()
    const params = new URLSearchParams(rawQuery)
    const splToken = params.get('spl-token')?.trim() ?? null
    const validSpl = splToken && isValidSolanaAddress(splToken) ? splToken : null
    const validAddr = isValidSolanaAddress(cleanTarget) ? cleanTarget : null
    const preferred = validSpl ?? validAddr
    return {
      address: validAddr,
      splTokenMint: validSpl,
      query: preferred ?? trimmed,
    }
  }

  const base58Matches = trimmed.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/g) ?? []
  for (const match of base58Matches) {
    if (isValidSolanaAddress(match)) {
      return { address: match, splTokenMint: null, query: match }
    }
  }

  return { address: null, splTokenMint: null, query: trimmed }
}

/**
 * Filters `/api/alertas` changes according to the user's alert color preferences and merges `ultimos`.
 * @param {{
 *   cambios?: Array<{ clave: string, titulo: string, texto: string, color?: string, mint?: string }>,
 *   estados?: Record<string, string>,
 *   prevUltimos?: Record<string, string>,
 *   alertRed: boolean,
 *   alertYellow: boolean,
 * }} input
 */
export function filterAndMergeAlertChanges(input) {
  const prevUltimos = input.prevUltimos && typeof input.prevUltimos === 'object' ? input.prevUltimos : {}
  const estados = input.estados && typeof input.estados === 'object' ? input.estados : {}
  const cambios = Array.isArray(input.cambios) ? input.cambios : []

  /** @type {Record<string, string>} */
  const nextUltimos = { ...prevUltimos }
  for (const [clave, estado] of Object.entries(estados)) {
    if (typeof estado === 'string' && estado.length > 0) {
      nextUltimos[clave] = estado
    }
  }

  const notifications = cambios
    .filter((item) => {
      if (!item || typeof item !== 'object' || typeof item.clave !== 'string') {
        return false
      }
      const prevState = prevUltimos[item.clave]
      const nextState = estados[item.clave]
      if (prevState !== undefined && nextState !== undefined && prevState === nextState) {
        return false
      }
      const color = normalizeTrafficColor(item.color)
      if (color === 'red') {
        return Boolean(input.alertRed)
      }
      if (color === 'yellow') {
        return Boolean(input.alertYellow)
      }
      if (item.clave.startsWith('cartera:')) {
        return Boolean(input.alertRed || input.alertYellow)
      }
      return false
    })
    .map((item) => {
      const mintFromClave = item.clave.startsWith('proyecto:') ? item.clave.slice('proyecto:'.length) : undefined
      const mint = item.mint || mintFromClave
      const walletFromClave = item.clave.startsWith('cartera:') ? item.clave.slice('cartera:'.length) : undefined
      const route = mint
        ? `/proyecto/${encodeURIComponent(mint)}?fromAlert=1`
        : walletFromClave
          ? `/cartera/${encodeURIComponent(walletFromClave)}`
          : '/'
      return {
        clave: item.clave,
        color: normalizeTrafficColor(item.color),
        mint: mint ?? null,
        route,
        texto: String(item.texto ?? ''),
        titulo: String(item.titulo ?? 'Semáforo'),
      }
    })

  return {
    nextUltimos,
    notifications,
  }
}

/**
 * Truncates a Solana address to `PKEz…jDF2`.
 * @param {string | null | undefined} value
 * @param {number} [chars=4]
 */
export function shortAddress(value, chars = 4) {
  if (!value || typeof value !== 'string') {
    return '—'
  }
  const trimmed = value.trim()
  if (trimmed.length <= chars * 2 + 1) {
    return trimmed
  }
  return `${trimmed.slice(0, chars)}…${trimmed.slice(-chars)}`
}

/**
 * Formats a USD amount cleanly without throwing on missing data.
 * @param {number | null | undefined} value
 */
export function formatUsd(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '—'
  }
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 1_000_000_000) {
    return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`
  }
  if (abs >= 1_000_000) {
    return `${sign}$${(abs / 1_000_000).toFixed(2)}M`
  }
  if (abs >= 1_000) {
    return `${sign}$${Math.round(abs).toLocaleString('en-US')}`
  }
  if (abs >= 1) {
    return `${sign}$${abs.toFixed(2)}`
  }
  if (abs === 0) {
    return '$0.00'
  }
  if (abs >= 0.01) {
    return `${sign}$${abs.toFixed(4)}`
  }
  return `${sign}$${abs.toPrecision(3)}`
}

/**
 * Formats a percentage value (`+3.4%`, `-1.2%`, `15.0%`).
 * @param {number | null | undefined} value
 * @param {{ signed?: boolean, digits?: number }} [opts]
 */
export function formatPct(value, opts = {}) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return '—'
  }
  const digits = opts.digits ?? 1
  const prefix = opts.signed && value > 0 ? '+' : ''
  return `${prefix}${value.toFixed(digits)}%`
}

/**
 * Formats relative age (`updated 3 min ago` / `actualizado hace 3 min`).
 * @param {string | number | null | undefined} timestamp
 * @param {'en' | 'es'} lang
 * @param {number} [nowMs]
 */
export function formatUpdatedAgo(timestamp, lang = 'en', nowMs = Date.now()) {
  if (timestamp === null || timestamp === undefined || timestamp === '') {
    return lang === 'es' ? 'sin actualizar aún' : 'not updated yet'
  }
  const parsedMs = typeof timestamp === 'number' ? timestamp : Date.parse(String(timestamp))
  if (!Number.isFinite(parsedMs)) {
    return lang === 'es' ? 'sin actualizar aún' : 'not updated yet'
  }
  const diffMin = Math.max(0, Math.floor((nowMs - parsedMs) / 60_000))
  if (diffMin < 1) {
    return lang === 'es' ? 'actualizado ahora' : 'updated just now'
  }
  if (diffMin < 60) {
    return lang === 'es' ? `hace ${diffMin} min` : `updated ${diffMin} min ago`
  }
  const diffHours = Math.floor(diffMin / 60)
  if (diffHours < 24) {
    return lang === 'es' ? `hace ${diffHours} h` : `updated ${diffHours} h ago`
  }
  const diffDays = Math.floor(diffHours / 24)
  return lang === 'es' ? `hace ${diffDays} d` : `updated ${diffDays} d ago`
}

/**
 * Returns `true` when `humanAmount` is a positive decimal format whose fractional part exceeds `decimals`.
 * @param {string} humanAmount
 * @param {number} [decimals=6]
 * @returns {boolean}
 */
export function hasTooManyDecimals(humanAmount, decimals = 6) {
  if (typeof humanAmount !== 'string') {
    return false
  }
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
    return false
  }
  const normalized = humanAmount.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return false
  }
  const [, fracPart = ''] = normalized.split('.')
  return fracPart.length > decimals
}

/**
 * Converts a human decimal token string (e.g. `"12.345"`) into raw integer units string using BigInt math.
 * Returns `null` if invalid, non-positive, or if the fractional part has more digits than `decimals`.
 * @param {string} humanAmount
 * @param {number} [decimals=6]
 * @returns {string | null}
 */
export function toRawTokenAmount(humanAmount, decimals = 6) {
  if (typeof humanAmount !== 'string') {
    return null
  }
  const normalized = humanAmount.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return null
  }
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
    return null
  }
  const [wholePart, fracPart = ''] = normalized.split('.')
  if (fracPart.length > decimals) {
    return null
  }
  const paddedFrac = fracPart.padEnd(decimals, '0')
  const raw = BigInt(wholePart) * 10n ** BigInt(decimals) + BigInt(paddedFrac || '0')
  if (raw <= 0n) {
    return null
  }
  return raw.toString(10)
}

/**
 * Extracts SPL Mint decimals from a `getAccountInfo` `jsonParsed` response value.
 * @param {unknown} accountInfoValue
 * @returns {number | null}
 */
export function extractParsedMintDecimals(accountInfoValue) {
  if (!accountInfoValue || typeof accountInfoValue !== 'object') {
    return null
  }
  const data = /** @type {{ data?: unknown }} */ (accountInfoValue).data
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return null
  }
  const parsed = /** @type {{ parsed?: unknown }} */ (data).parsed
  if (!parsed || typeof parsed !== 'object') {
    return null
  }
  const type = /** @type {{ type?: unknown }} */ (parsed).type
  const info = /** @type {{ info?: unknown }} */ (parsed).info
  if (type !== 'mint' || !info || typeof info !== 'object') {
    return null
  }
  const decimals = /** @type {{ decimals?: unknown }} */ (info).decimals
  if (typeof decimals !== 'number' || !Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
    return null
  }
  return decimals
}

/**
 * Normalizes creator sales info from `/api/proyecto` (`number | boolean | Array | null`).
 * @param {unknown} ventas
 * @returns {{ status: 'sold' | 'none' | 'unknown', count: number | null }}
 */
export function formatCreatorSales(ventas) {
  if (typeof ventas === 'number' && Number.isFinite(ventas)) {
    return ventas > 0 ? { status: 'sold', count: ventas } : { status: 'none', count: 0 }
  }
  if (typeof ventas === 'boolean') {
    return ventas ? { status: 'sold', count: null } : { status: 'none', count: 0 }
  }
  if (Array.isArray(ventas)) {
    return ventas.length > 0 ? { status: 'sold', count: ventas.length } : { status: 'none', count: 0 }
  }
  return { status: 'unknown', count: null }
}

/**
 * Safely extracts a human story line from `historia` whether string or structured object.
 * @param {unknown} historia
 * @returns {string | null}
 */
export function formatStoryLine(historia) {
  if (typeof historia === 'string') {
    const trimmed = historia.trim()
    return trimmed.length > 0 ? trimmed : null
  }
  if (historia && typeof historia === 'object') {
    const obj = /** @type {Record<string, unknown>} */ (historia)
    for (const key of ['texto', 'resumen', 'linea', 'story', 'summary']) {
      if (typeof obj[key] === 'string' && obj[key].trim().length > 0) {
        return obj[key].trim()
      }
    }
  }
  return null
}

/**
 * Encodes SystemInstruction::Transfer (u32 LE = 2, u64 LE = lamports).
 * @param {bigint} lamports
 * @returns {Uint8Array}
 */
export function encodeSystemTransferData(lamports) {
  if (typeof lamports !== 'bigint' || lamports <= 0n) {
    throw new Error('Transfer lamports must be a positive bigint.')
  }
  const buf = new Uint8Array(12)
  const view = new DataView(buf.buffer)
  view.setUint32(0, 2, true)
  view.setBigUint64(4, lamports, true)
  return buf
}

/**
 * Encodes SPL TokenInstruction::TransferChecked (u8 = 12, u64 LE = amount, u8 = decimals).
 * @param {bigint} amount
 * @param {number} decimals
 * @returns {Uint8Array}
 */
export function encodeSplTransferCheckedData(amount, decimals) {
  if (typeof amount !== 'bigint' || amount <= 0n) {
    throw new Error('Token transfer amount must be a positive bigint.')
  }
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 18) {
    throw new Error('Token decimals must be an integer between 0 and 18.')
  }
  const buf = new Uint8Array(10)
  const view = new DataView(buf.buffer)
  view.setUint8(0, 12)
  view.setBigUint64(1, amount, true)
  view.setUint8(9, decimals)
  return buf
}

/**
 * Maps the v3 health points (0-100) to the verdict band fixed by the API contract:
 * verde 70-100, amarillo 40-69, rojo 0-39; null when the server sent no number.
 * @param {unknown} puntos
 * @returns {'green' | 'yellow' | 'red' | null}
 */
export function healthBand(puntos) {
  if (typeof puntos !== 'number' || !Number.isFinite(puntos)) {
    return null
  }
  if (puntos >= 70) {
    return 'green'
  }
  if (puntos >= 40) {
    return 'yellow'
  }
  return 'red'
}
