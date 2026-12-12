import { useStore } from '@nanostores/react'
import { atom } from 'nanostores'
import { createMMKV } from 'react-native-mmkv'

import type { VigilanciaPayload } from '@/features/semaforo/data-access/api'
import { isValidSolanaAddress, normalizeTrafficColor, type TrafficColor } from '@/features/semaforo/util/formatters'
import { resolverPreferenciaIdioma } from '@/features/semaforo/util/presentacion'
import {
  PROFILE_PRESETS,
  validateProfileNumbers,
  type CustomProfileNumbers,
  type RuleProfileId,
} from '@/features/semaforo/util/rules'

export type LangPreference = 'en' | 'es'

export interface SemaforoRulesState {
  selectedProfile: RuleProfileId
  customNumbers: CustomProfileNumbers
  alertRed: boolean
  alertYellow: boolean
  anchoredMemo: string | null
  anchoredTx: string | null
}

export interface WatchedProjectItem {
  mint: string
  nombre: string
  simbolo: string
  imagen?: string | null
  lastColor: string
  resumen?: string | null
  /* v3 health (0-100) when known: feeds the mini health bar. */
  salud?: number | null
  updatedAt: number
}

export interface WatchedWalletItem {
  dir: string
  nombre: string
  projectMint?: string | null
  lastColor: string
  updatedAt: number
  /* Snapshot from GET /api/cartera, fetched right after «Follow» so the card never says «no data». */
  totalUsd?: number | null
  topSimbolos?: string[]
  snapshotAt?: number | null
  /* Time of its latest trade in that snapshot (ms), null = none seen; shown as «Traded 3d ago». */
  ultimaOperacionAt?: number | null
}

export interface SemaforoWatchState {
  projects: WatchedProjectItem[]
  wallets: WatchedWalletItem[]
  ultimos: Record<string, string>
  alertsEnabled: boolean
  lastAlertCheckAt: number | null
}

const STORAGE_ID = 'semaforo-v1'
const KEY_LANG = 'semaforo:lang'
const KEY_RULES = 'semaforo:rules'
const KEY_WATCH = 'semaforo:watch'
const KEY_TOUR = 'semaforo:tour:v1'

const storage = createMMKV({ id: STORAGE_ID })

function readJson<T>(key: string, fallback: T): T {
  const raw = storage.getString(key)
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson<T>(key: string, value: T): void {
  if (value === null || value === undefined) {
    storage.remove(key)
    return
  }
  storage.set(key, JSON.stringify(value))
}

const DEFAULT_RULES: SemaforoRulesState = {
  selectedProfile: 'normal',
  customNumbers: { ...PROFILE_PRESETS.normal },
  alertRed: true,
  alertYellow: true,
  anchoredMemo: null,
  anchoredTx: null,
}

const DEFAULT_WATCH: SemaforoWatchState = {
  projects: [],
  wallets: [],
  ultimos: {},
  alertsEnabled: false,
  lastAlertCheckAt: null,
}

function loadInitialLang(): LangPreference {
  // English first (owner 2026-12-12); Spanish only when the user chose it.
  return resolverPreferenciaIdioma(storage.getString(KEY_LANG))
}

function loadInitialRules(): SemaforoRulesState {
  const stored = readJson<Partial<SemaforoRulesState> | null>(KEY_RULES, null)
  if (!stored || typeof stored !== 'object') return DEFAULT_RULES
  const profile: RuleProfileId =
    stored.selectedProfile === 'prudente' ||
    stored.selectedProfile === 'normal' ||
    stored.selectedProfile === 'arriesgado' ||
    stored.selectedProfile === 'mio'
      ? stored.selectedProfile
      : 'normal'
  const validated = stored.customNumbers ? validateProfileNumbers(stored.customNumbers) : null
  return {
    selectedProfile: profile,
    customNumbers: validated && validated.ok ? validated.value : { ...PROFILE_PRESETS.normal },
    alertRed: stored.alertRed !== false,
    alertYellow: stored.alertYellow !== false,
    anchoredMemo: typeof stored.anchoredMemo === 'string' ? stored.anchoredMemo : null,
    anchoredTx: typeof stored.anchoredTx === 'string' ? stored.anchoredTx : null,
  }
}

function loadInitialWatch(): SemaforoWatchState {
  const stored = readJson<Partial<SemaforoWatchState> | null>(KEY_WATCH, null)
  if (!stored || typeof stored !== 'object') return DEFAULT_WATCH
  return {
    projects: Array.isArray(stored.projects) ? stored.projects : [],
    wallets: Array.isArray(stored.wallets) ? stored.wallets : [],
    ultimos: stored.ultimos && typeof stored.ultimos === 'object' ? stored.ultimos : {},
    alertsEnabled: Boolean(stored.alertsEnabled),
    lastAlertCheckAt: typeof stored.lastAlertCheckAt === 'number' ? stored.lastAlertCheckAt : null,
  }
}

export const $langPreference = atom<LangPreference>(loadInitialLang())
export const $rulesState = atom<SemaforoRulesState>(loadInitialRules())
export const $watchState = atom<SemaforoWatchState>(loadInitialWatch())

export function setLangPreference(pref: LangPreference) {
  storage.set(KEY_LANG, pref)
  $langPreference.set(pref)
}

export function updateRulesState(patch: Partial<SemaforoRulesState>) {
  const next: SemaforoRulesState = {
    ...$rulesState.get(),
    ...patch,
  }
  writeJson(KEY_RULES, next)
  $rulesState.set(next)
}

function saveWatchState(next: SemaforoWatchState) {
  writeJson(KEY_WATCH, next)
  $watchState.set(next)
}

export type AddWatchResult =
  | { ok: true }
  | {
      ok: false
      reason: 'invalid_address' | 'limit_max_projects' | 'limit_max_wallets'
    }

export function upsertWatchedProject(item: {
  mint: string
  nombre: string
  simbolo: string
  imagen?: string | null
  lastColor?: string
  resumen?: string | null
  salud?: number | null
}): AddWatchResult {
  const mint = item.mint.trim()
  if (!isValidSolanaAddress(mint)) {
    return { ok: false, reason: 'invalid_address' }
  }
  const current = $watchState.get()
  const existingIdx = current.projects.findIndex((p) => p.mint === mint)

  if (existingIdx === -1 && current.projects.length >= 20) {
    return { ok: false, reason: 'limit_max_projects' }
  }

  const rawColor = item.lastColor ?? current.projects[existingIdx]?.lastColor ?? 'gris'
  const nextEntry: WatchedProjectItem = {
    mint,
    nombre: item.nombre || current.projects[existingIdx]?.nombre || mint.slice(0, 6),
    simbolo: item.simbolo || current.projects[existingIdx]?.simbolo || 'SPL',
    imagen: item.imagen ?? current.projects[existingIdx]?.imagen ?? null,
    lastColor: rawColor,
    resumen: item.resumen ?? current.projects[existingIdx]?.resumen ?? null,
    salud: item.salud ?? current.projects[existingIdx]?.salud ?? null,
    updatedAt: Date.now(),
  }

  const nextProjects =
    existingIdx >= 0
      ? current.projects.map((p, idx) => (idx === existingIdx ? nextEntry : p))
      : [nextEntry, ...current.projects]

  const clave = `proyecto:${mint}`
  const nextUltimos = {
    ...current.ultimos,
    ...(item.lastColor ? { [clave]: item.lastColor } : {}),
  }

  saveWatchState({
    ...current,
    projects: nextProjects,
    ultimos: nextUltimos,
  })
  return { ok: true }
}

export function syncCachedProjectVerdict(
  mint: string,
  rawColor: string,
  resumen?: string | null,
  salud?: number | null,
) {
  const current = $watchState.get()
  const idx = current.projects.findIndex((p) => p.mint === mint)
  if (idx === -1) return
  const nextProjects = current.projects.map((p, i) =>
    i === idx
      ? {
          ...p,
          lastColor: rawColor,
          resumen: resumen ?? p.resumen ?? null,
          salud: salud ?? p.salud ?? null,
          updatedAt: Date.now(),
        }
      : p,
  )
  saveWatchState({
    ...current,
    projects: nextProjects,
    ultimos: {
      ...current.ultimos,
      [`proyecto:${mint}`]: rawColor,
    },
  })
}

export function removeWatchedProject(mint: string) {
  const current = $watchState.get()
  const nextUltimos = { ...current.ultimos }
  delete nextUltimos[`proyecto:${mint}`]
  saveWatchState({
    ...current,
    projects: current.projects.filter((p) => p.mint !== mint),
    ultimos: nextUltimos,
  })
}

export function addWatchedWallet(item: { dir: string; nombre: string; projectMint?: string | null }): AddWatchResult {
  const dir = item.dir.trim()
  if (!isValidSolanaAddress(dir)) {
    return { ok: false, reason: 'invalid_address' }
  }
  const current = $watchState.get()
  const existingIdx = current.wallets.findIndex((w) => w.dir === dir)

  if (existingIdx === -1 && current.wallets.length >= 5) {
    return { ok: false, reason: 'limit_max_wallets' }
  }

  const label = item.nombre.trim() || dir.slice(0, 6)
  const nextEntry: WatchedWalletItem = {
    dir,
    nombre: label,
    projectMint: item.projectMint ?? current.wallets[existingIdx]?.projectMint ?? null,
    lastColor: current.wallets[existingIdx]?.lastColor ?? 'gris',
    updatedAt: Date.now(),
    totalUsd: current.wallets[existingIdx]?.totalUsd ?? null,
    topSimbolos: current.wallets[existingIdx]?.topSimbolos ?? [],
    snapshotAt: current.wallets[existingIdx]?.snapshotAt ?? null,
  }

  const nextWallets =
    existingIdx >= 0
      ? current.wallets.map((w, idx) => (idx === existingIdx ? nextEntry : w))
      : [nextEntry, ...current.wallets]

  saveWatchState({
    ...current,
    wallets: nextWallets,
  })
  return { ok: true }
}

export function removeWatchedWallet(dir: string) {
  const current = $watchState.get()
  const nextUltimos = { ...current.ultimos }
  delete nextUltimos[`cartera:${dir}`]
  saveWatchState({
    ...current,
    wallets: current.wallets.filter((w) => w.dir !== dir),
    ultimos: nextUltimos,
  })
}

export function setWalletSnapshot(
  dir: string,
  snapshot: { totalUsd: number | null; topSimbolos: string[]; ultimaOperacionAt: number | null },
) {
  const current = $watchState.get()
  if (!current.wallets.some((w) => w.dir === dir)) return
  saveWatchState({
    ...current,
    wallets: current.wallets.map((w) =>
      w.dir === dir
        ? {
            ...w,
            snapshotAt: Date.now(),
            topSimbolos: snapshot.topSimbolos,
            totalUsd: snapshot.totalUsd,
            ultimaOperacionAt: snapshot.ultimaOperacionAt,
          }
        : w,
    ),
  })
}

/** Gecko guided tour: shown once, until the user finishes or skips it; Settings can replay it. */
export function hasSeenTour(): boolean {
  return storage.getString(KEY_TOUR) === '1'
}

export function setTourSeen(seen: boolean) {
  if (seen) storage.set(KEY_TOUR, '1')
  else storage.remove(KEY_TOUR)
}

export function setAlertsEnabledFlag(enabled: boolean) {
  const current = $watchState.get()
  saveWatchState({
    ...current,
    alertsEnabled: enabled,
  })
}

export function applyAlertCheckSnapshot(params: {
  nextUltimos: Record<string, string>
  changedColorsByClave: Record<string, string>
}) {
  const current = $watchState.get()
  const now = Date.now()
  const nextProjects = current.projects.map((p) => {
    const clave = `proyecto:${p.mint}`
    const nextColor = params.changedColorsByClave[clave] ?? params.nextUltimos[clave]
    return nextColor ? { ...p, lastColor: nextColor, updatedAt: now } : { ...p, updatedAt: now }
  })
  const nextWallets = current.wallets.map((w) => {
    const clave = `cartera:${w.dir}`
    const changedColor = params.changedColorsByClave[clave]
    if (changedColor) {
      return { ...w, lastColor: changedColor, updatedAt: now }
    }
    if (params.nextUltimos[clave]) {
      return { ...w, lastColor: w.lastColor === 'gris' ? 'amarillo' : w.lastColor, updatedAt: now }
    }
    return w
  })
  saveWatchState({
    ...current,
    projects: nextProjects,
    wallets: nextWallets,
    ultimos: params.nextUltimos,
    lastAlertCheckAt: now,
  })
}

export function buildVigilanciasPayload(watch: SemaforoWatchState): VigilanciaPayload[] {
  const projectItems: VigilanciaPayload[] = watch.projects.slice(0, 20).map((p) => ({
    clave: `proyecto:${p.mint}`,
    tipo: 'proyecto',
    mint: p.mint,
  }))
  const walletItems: VigilanciaPayload[] = watch.wallets.slice(0, 5).map((w) => ({
    clave: `cartera:${w.dir}`,
    tipo: 'cartera',
    dir: w.dir,
    nombre: w.nombre,
  }))
  return [...projectItems, ...walletItems]
}

export function getWatchedItemColor(rawColor: string | undefined): TrafficColor {
  return normalizeTrafficColor(rawColor)
}

export function useSemaforoRules() {
  const rules = useStore($rulesState)
  return {
    rules,
    updateRulesState,
  }
}

export function useSemaforoWatch() {
  const watch = useStore($watchState)
  return {
    addWatchedWallet,
    removeWatchedProject,
    removeWatchedWallet,
    setAlertsEnabledFlag,
    syncCachedProjectVerdict,
    upsertWatchedProject,
    watch,
  }
}
