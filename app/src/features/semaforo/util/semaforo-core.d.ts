export type PresetProfileId = 'prudente' | 'normal' | 'arriesgado'
export type RuleProfileId = PresetProfileId | 'mio'
export type TrafficColor = 'green' | 'yellow' | 'red' | 'grey'

export interface CustomProfileNumbers {
  top10Rojo: number
  top10Amarillo: number
  liquidezRoja: number
  liquidezAmarilla: number
  edadMinDias: number
  devMaxPct: number
  gtMin: number
  ventaMaxPct: number
}

export type ProfileNumberKey = keyof CustomProfileNumbers

export const PROFILE_PRESETS: Readonly<Record<PresetProfileId, Readonly<CustomProfileNumbers>>>
export const PROFILE_FIELD_LIMITS: Readonly<Record<ProfileNumberKey, Readonly<{ min: number; max: number }>>>
export const PROFILE_NUMBER_KEYS: readonly ProfileNumberKey[]

export function validateProfileNumbers(
  raw: Record<string, unknown> | CustomProfileNumbers,
): { ok: true; value: CustomProfileNumbers } | { ok: false; errors: Partial<Record<ProfileNumberKey, string>> }

export function resolveApiPerfil(
  selectedProfile: RuleProfileId,
  customNumbers: CustomProfileNumbers,
): PresetProfileId | CustomProfileNumbers

export function getEffectiveProfileNumbers(
  selectedProfile: RuleProfileId,
  customNumbers: CustomProfileNumbers,
): CustomProfileNumbers

export function canonicalizeJson(value: unknown): string
export function sha256Hex(text: string): Promise<string>

export function buildRulesMemo(rulesState: {
  selectedProfile: RuleProfileId
  customNumbers: CustomProfileNumbers
  alertRed: boolean
  alertYellow: boolean
}): Promise<{ canonicalJson: string; hash: string; memo: string }>

export function normalizeTrafficColor(raw: unknown): TrafficColor
export function healthBand(puntos: unknown): 'green' | 'yellow' | 'red' | null
export function decodeBase58(input: string): Uint8Array | null
export function isValidSolanaAddress(candidate: unknown): boolean

export function parseScannedSolanaTarget(raw: string): {
  address: string | null
  splTokenMint: string | null
  query: string
}

export interface RawAlertChange {
  clave: string
  titulo: string
  texto: string
  color?: string
  mint?: string
}

export interface FilteredNotificationItem {
  clave: string
  color: TrafficColor
  mint: string | null
  route: string
  texto: string
  titulo: string
}

export function filterAndMergeAlertChanges(input: {
  cambios?: RawAlertChange[]
  estados?: Record<string, string>
  prevUltimos?: Record<string, string>
  alertRed: boolean
  alertYellow: boolean
}): {
  nextUltimos: Record<string, string>
  notifications: FilteredNotificationItem[]
}

export function shortAddress(value: string | null | undefined, chars?: number): string
export function formatUsd(value: number | null | undefined): string
export function formatPct(value: number | null | undefined, opts?: { signed?: boolean; digits?: number }): string
export function formatUpdatedAgo(
  timestamp: string | number | null | undefined,
  lang?: 'en' | 'es',
  nowMs?: number,
): string
export function hasTooManyDecimals(humanAmount: string, decimals?: number): boolean
export function toRawTokenAmount(humanAmount: string, decimals?: number): string | null
export function extractParsedMintDecimals(accountInfoValue: unknown): number | null
export function formatCreatorSales(ventas: unknown): { status: 'sold' | 'none' | 'unknown'; count: number | null }
export function formatStoryLine(historia: unknown): string | null
export function encodeSystemTransferData(lamports: bigint): Uint8Array
export function encodeSplTransferCheckedData(amount: bigint, decimals: number): Uint8Array
