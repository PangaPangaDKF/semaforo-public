// ONE API client for Semáforo (`docs/CONTRATO_API.md`).
// Base URL comes from `EXPO_PUBLIC_API_URL`, defaulting to the deployed v2 server.
// Never store or pass any CoinGecko / RPC / Jupiter secret key in the mobile app.

import type { CustomProfileNumbers, PresetProfileId } from '@/features/semaforo/util/rules'

export type AppLang = 'en' | 'es'

export type ApiErrorCode = 'entrada' | 'acceso' | 'limite' | 'proveedor' | 'network'

export class SemaforoApiError extends Error {
  readonly code: ApiErrorCode
  readonly status: number

  constructor(code: ApiErrorCode, message: string, status = 0) {
    super(message)
    this.name = 'SemaforoApiError'
    this.code = code
    this.status = status
  }
}

const DEFAULT_API_BASE_URL = 'https://semaforo-solana.vercel.app'

function resolveBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim()
  if (configured && configured.length > 0) {
    return configured.replace(/\/+$/, '')
  }
  return DEFAULT_API_BASE_URL
}

export const API_BASE_URL = resolveBaseUrl()

export interface SaludResponse {
  ok: boolean
  plan?: string
  version?: string
}

export interface BuscarItem {
  /** Contract v10: the network's own coin, pinned first for «sol» / «solana». */
  nativo?: boolean
  id: string
  nombre: string
  simbolo: string
  mint: string
  imagen?: string | null
  rank?: number | null
  /* v3 optional extras: only rendered when the server sends them. */
  precioUsd?: number | null
  cambio24h?: number | null
  /* v9 (credible pool numbers; null = unknown, never «$0»). */
  liquidezUsd?: number | null
  volumen24hUsd?: number | null
  compras24h?: number | null
  ventas24h?: number | null
  capUsd?: number | null
  dex?: string | null
  edadDias?: number | null
  pools?: number | null
}

export interface BuscarResponse {
  resultados: BuscarItem[]
  atribucion: string
}

export interface ProyectoQueMide {
  texto: string
  fuentes: string[]
  noVe: string
}

export interface ProyectoPorQueFalta {
  causa: 'sin-dato' | 'no-se-pudo-preguntar'
  texto: string
  significa: string
}

export interface ProyectoArea {
  id: string
  titulo: string
  color: string
  razones: string[]
  /* v3 health bars (docs/CONTRATO_API.md): 0-100 or null; absent on older servers. */
  puntos?: number | null
  detalle?: string | null
  /* v5: what the bar measures, its sources and what it cannot see. */
  queMide?: ProyectoQueMide | null
  /* v6: why the bar has no data and what it means for the user; absent when nothing is missing. */
  porQueFalta?: ProyectoPorQueFalta | null
}

export interface ProyectoSegundaOpinion {
  fuente: string
  puntos: number | null
  banda: 'alta' | 'media' | 'baja' | null
  detalles?: {
    pool?: number | null
    transaction?: number | null
    creation?: number | null
    info?: number | null
    holders?: number | null
  } | null
  bajoTuMinimo?: boolean
}

export interface ProyectoCreador {
  direccion: string | null
  pct: number | null
  ventas: number | boolean | unknown[] | null
}

export interface ProyectoMemecoinPeligro {
  id: string
  /* verde | amarillo | rojo | gris (the app falls back to gris on anything else). */
  color: string
  texto: string
}

export interface ProyectoMemecoin {
  es: boolean | null
  senales?: string[]
  texto?: string | null
  peligros?: ProyectoMemecoinPeligro[]
  noVe?: string | null
}

export interface ProyectoInforme {
  global: string
  accion: string
  resumen: string
  areas: ProyectoArea[]
  perfil: string | Record<string, unknown>
  aviso?: string | null
  /* v3: mean of the non-null area points, capped; null when every area is grey. */
  salud?: number | null
  /* v5: GeckoTerminal's own GT Score, shown as a second opinion, never as our verdict. */
  segundaOpinion?: ProyectoSegundaOpinion | null
  /* v6 «modo degen»: memecoin signals and common dangers; never changes global. */
  memecoin?: ProyectoMemecoin | null
}

export interface ProyectoMayorDueno {
  direccion: string | null
  pct: number | null
  valorUsd: number | null
  etiqueta: string | null
  /* v5: true | false | null; null means Coingecko sent no data and nothing is shown. */
  vendiendo?: boolean | null
  /* v6: lp | creador | etiquetada | desconocida; an unknown value is shown as «desconocida». */
  tipo?: string | null
  /* v6: who this wallet is, in lang; shown when the type chip is tapped. */
  queEs?: string | null
}

export interface ProyectoCarteras {
  creador: ProyectoCreador | null
  mayores: ProyectoMayorDueno[]
  nota: string
}

export interface ProyectoResponse {
  /** Contract v10: Solana's native coin (wSOL mint), judged without «Who holds it» and «The developer». */
  nativo?: boolean
  mint: string
  nombre: string
  simbolo: string
  imagen?: string | null
  precioUsd: number | null
  cambio24h: number | null
  creador: ProyectoCreador | null
  carteras?: ProyectoCarteras | null
  informe: ProyectoInforme
  historia: unknown
  actualizado: string | number | null
  atribucion: string
  /* v5 sibling string for routes that use on-chain data; absent on older servers. */
  atribucionOnchain?: string | null
  historiaDetalle?: ProyectoHistoriaDetalle | null
  /* null = no warning signs (never a green banner). */
  alertaRug?: ProyectoAlertaRug | null
  redes?: ProyectoRed[] | null
  /* v9: where it trades and the slippage tier. Absent on older servers. */
  pools?: ProyectoPools | null
}

export type PoolSlippageNivel = 'rojo' | 'amarillo' | 'verde' | 'gris'

export interface ProyectoPool {
  dex: string | null
  par: string | null
  direccion: string | null
  reservaUsd: number | null
  volumen24hUsd: number | null
  compras24h: number | null
  ventas24h: number | null
  edadDias: number | null
  /** The source's earliest date (2026-05-01): the pool is at least `edadDias` old. */
  edadMinima?: boolean
  partePct: number | null
  sospecha: 'mayor-que-valor' | 'pocos-operadores' | null
  sospechaTexto: string | null
}

export interface ProyectoPools {
  lista: ProyectoPool[]
  totalCreibleUsd: number | null
  mejorUsd: number | null
  slippage: { nivel: PoolSlippageNivel; impactoPct: number | null; ventaUsd: number; nota: string }
  reparto: string | null
  sospechosos: number
}

/* Contract v9: the Gecko research agent (POST /api/investigar). */
export interface InvestigarArticulo {
  titulo: string
  url: string
  fuente: string | null
  fecha: string | null
  tipo: 'noticia' | 'guia'
  sobreEste: boolean
}

export interface InvestigarCadena {
  programa: 'spl' | 'token2022' | 'otro'
  mintAuthority: boolean
  freezeAuthority: boolean
  suministro: string | null
  decimales: number | null
  extensiones: { id: string; riesgo: 'alto' | 'medio' | 'info'; texto: string }[]
  riesgoMaximo: 'alto' | 'medio' | 'info' | null
  coincide: { mint: 'coincide' | 'difiere' | 'sin-dato'; freeze: 'coincide' | 'difiere' | 'sin-dato' }
}

export interface InvestigarResponse {
  mint: string
  nombre: string | null
  simbolo: string | null
  imagen?: string | null
  global: string | null
  pasos: { id: string; estado: 'ok' | 'vacio' | 'fallo'; texto: string }[]
  historia: {
    descripcion: string | null
    categorias: string[]
    lanzamiento: string | null
    maximoFecha: string | null
    desdeMaximoPct: number | null
    seguidores: number | null
    votosPositivosPct: number | null
  } | null
  /** Contract v10: the mint account read from a Solana RPC (null when not read or not a mint). */
  cadena?: InvestigarCadena | null
  verificar?: { id: string; etiqueta: string; url: string }[]
  noticias: InvestigarArticulo[]
  guias: InvestigarArticulo[]
  x: { id: string; etiqueta: string; url: string }[]
  aprender: string[]
  consejos: string[]
  atribucion: string
}

/* Contract v8 (owner 2026-12-12): story numbers, rug-pull warning and official links. Absent on older servers. */
export interface ProyectoHistoriaDetalle {
  caidaDesdeMaximoPct: number | null
  maximoFecha: string | null
  minimoFecha: string | null
  duenosAntes: number | null
  duenosAhora: number | null
  duenosCambioPct: number | null
  duenosDesde: string | null
  liquidezUsd: number | null
  diasSinOperar: number | null
  creadorVentas: number | null
}

export interface ProyectoAlertaRug {
  nivel: 'rojo' | 'amarillo' | 'gris'
  titulo: string
  senales: { id: string; fuerte: boolean; decisiva?: boolean; texto: string }[]
}

export interface ProyectoRed {
  tipo: 'x' | 'telegram' | 'discord' | 'web'
  url: string
}

export interface TendenciaItem {
  nombre: string
  simbolo: string
  mint: string
  imagen?: string | null
  cambio24h?: number | null
}

export interface TendenciasResponse {
  resultados: TendenciaItem[]
  atribucion?: string | null
}

export interface CarteraFila {
  simbolo: string
  mint: string
  cantidad: number
  usd: number | null
}

export interface CarteraOperacion {
  tipo: 'compra' | 'venta'
  simbolo: string
  usd: number | null
  cuando: string | number
}

export interface CarteraQueEs {
  tipo: 'sin-operaciones' | 'con-operaciones' | null
  texto: string
}

export interface CarteraResponse {
  direccion: string
  totalUsd: number | null
  filas: CarteraFila[]
  ultimas: CarteraOperacion[]
  atribucion: string
  /* v6: what this wallet is (vault, treasury, exchange…); absent on older servers. */
  queEs?: CarteraQueEs | null
}

export type VigilanciaPayload =
  { clave: string; tipo: 'proyecto'; mint: string } | { clave: string; tipo: 'cartera'; dir: string; nombre: string }

export interface AlertaCambio {
  clave: string
  titulo: string
  texto: string
  color: string
  mint?: string
}

export interface AlertasResponse {
  cambios: AlertaCambio[]
  estados: Record<string, string>
}

export interface VenderCotizacion {
  salidaUsdc: number | string
  impactoPct: number | string | null
  ruta?: string | string[] | null
}

export interface VenderCotizarResponse {
  cotizacion: VenderCotizacion
  tx?: string
  simulacion?: boolean
  texto?: string
}

const KNOWN_CODES = new Set<ApiErrorCode>(['entrada', 'acceso', 'limite', 'proveedor'])

function statusToFallbackCode(status: number): ApiErrorCode {
  if (status === 400) return 'entrada'
  if (status === 429) return 'limite'
  // v7 review (subq LOW #2): the v7 server never sends 401/403; one from a proxy or deployment guard must not blame CoinGecko.
  if (status === 401 || status === 403) return 'acceso'
  return 'proveedor'
}

async function requestJson<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST'
    body?: unknown
    timeoutMs?: number
  } = {},
): Promise<T> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 20_000)

  const headers: Record<string, string> = {
    Accept: 'application/json',
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    })

    const rawText = await response.text()
    let parsed: unknown = null
    if (rawText.trim().length > 0) {
      try {
        parsed = JSON.parse(rawText)
      } catch {
        parsed = null
      }
    }

    if (!response.ok) {
      const errObj = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null
      const rawCode = typeof errObj?.error === 'string' ? (errObj.error as ApiErrorCode) : null
      const code = rawCode && KNOWN_CODES.has(rawCode) ? rawCode : statusToFallbackCode(response.status)
      const msg =
        typeof errObj?.mensaje === 'string' && errObj.mensaje.trim().length > 0
          ? errObj.mensaje
          : `HTTP ${response.status}`
      throw new SemaforoApiError(code, msg, response.status)
    }

    return parsed as T
  } catch (error) {
    if (error instanceof SemaforoApiError) {
      throw error
    }
    const message = error instanceof Error ? error.message : 'Network error'
    throw new SemaforoApiError('network', message, 0)
  } finally {
    clearTimeout(timeout)
  }
}

export const semaforoApi = {
  baseUrl: API_BASE_URL,

  salud() {
    return requestJson<SaludResponse>('/api/salud')
  },

  buscar(q: string, lang: AppLang) {
    const params = new URLSearchParams({ q: q.trim(), lang })
    return requestJson<BuscarResponse>(`/api/buscar?${params.toString()}`)
  },

  tendencias(lang: AppLang) {
    const params = new URLSearchParams({ lang })
    return requestJson<TendenciasResponse>(`/api/tendencias?${params.toString()}`)
  },

  proyecto(payload: { mint: string; perfil: PresetProfileId | CustomProfileNumbers; lang: AppLang }) {
    return requestJson<ProyectoResponse>('/api/proyecto', {
      method: 'POST',
      body: payload,
    })
  },

  investigar(payload: { mint: string; perfil: PresetProfileId | CustomProfileNumbers; lang: AppLang }) {
    return requestJson<InvestigarResponse>('/api/investigar', {
      method: 'POST',
      body: payload,
      timeoutMs: 30_000,
    })
  },

  cartera(dir: string, lang: AppLang) {
    const params = new URLSearchParams({ lang })
    return requestJson<CarteraResponse>(`/api/cartera/${encodeURIComponent(dir.trim())}?${params.toString()}`)
  },

  alertas(payload: {
    vigilancias: VigilanciaPayload[]
    perfil: PresetProfileId | CustomProfileNumbers
    lang: AppLang
    ultimos: Record<string, string>
  }) {
    return requestJson<AlertasResponse>('/api/alertas', {
      method: 'POST',
      body: payload,
    })
  },

  venderCotizar(payload: {
    mint: string
    cantidad: string
    direccion: string
    cluster: 'mainnet' | 'devnet' | string
  }) {
    return requestJson<VenderCotizarResponse>('/api/vender/cotizar', {
      method: 'POST',
      body: payload,
    })
  },
}
