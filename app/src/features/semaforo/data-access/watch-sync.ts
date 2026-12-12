// Connects the screens (owner 2026-12-12: «not every feature is connected»):
//  1. a wallet followed anywhere is fetched right away, so its card shows a value instead of «no data»;
//  2. a change in My rules re-judges every watched token and reports which ones changed colour.
// The server stays stateless: the app sends its rules on every call (docs/CONTRATO_API.md).

import { useStore } from '@nanostores/react'
import { atom } from 'nanostores'
import { useEffect, useRef } from 'react'

import { semaforoApi, type AppLang } from '@/features/semaforo/data-access/api'
import {
  $rulesState,
  $watchState,
  addWatchedWallet,
  setWalletSnapshot,
  syncCachedProjectVerdict,
  type AddWatchResult,
} from '@/features/semaforo/data-access/semaforo-store'
import { normalizeTrafficColor, type TrafficColor } from '@/features/semaforo/util/formatters'
import { resolveApiPerfil, type CustomProfileNumbers, type PresetProfileId } from '@/features/semaforo/util/rules'

const WALLET_STALE_MS = 10 * 60_000

/** Wallets being fetched right now (not persisted: a restart simply fetches again). */
export const $walletsLoading = atom<Record<string, boolean>>({})

export async function hydrateWatchedWallet(dir: string, lang: AppLang): Promise<void> {
  if ($walletsLoading.get()[dir]) return
  $walletsLoading.set({ ...$walletsLoading.get(), [dir]: true })
  try {
    const res = await semaforoApi.cartera(dir, lang)
    const filas = Array.isArray(res.filas) ? res.filas : []
    const topSimbolos = [...filas]
      .filter((f) => typeof f.simbolo === 'string' && f.simbolo.length > 0)
      .sort((a, b) => (b.usd ?? 0) - (a.usd ?? 0))
      .slice(0, 3)
      .map((f) => f.simbolo.toUpperCase())
    // Its latest trade time, for the row's «Traded 3d ago». NOT written into `ultimos`: that slot holds the tx hash
    // /api/alertas compares, and any other value there would fire a false «new trade» alert.
    const tiempos = (Array.isArray(res.ultimas) ? res.ultimas : [])
      .map((op) =>
        typeof op.cuando === 'number' ? (op.cuando < 1e12 ? op.cuando * 1000 : op.cuando) : Date.parse(op.cuando),
      )
      .filter((ms) => Number.isFinite(ms))
    setWalletSnapshot(dir, {
      topSimbolos,
      totalUsd: typeof res.totalUsd === 'number' && Number.isFinite(res.totalUsd) ? res.totalUsd : null,
      ultimaOperacionAt: tiempos.length > 0 ? Math.max(...tiempos) : null,
    })
  } catch {
    // The card falls back to «value unknown»; the next visit tries again.
  } finally {
    const next = { ...$walletsLoading.get() }
    delete next[dir]
    $walletsLoading.set(next)
  }
}

/** Fetches every watched wallet that has no snapshot yet or an old one (on screens that list them). */
export function useWatchedWalletsHydration(lang: AppLang) {
  const watch = useStore($watchState)
  // dir@snapshotAt: changes when a wallet is added or refreshed; the age check runs in the effect.
  const walletsKey = watch.wallets.map((w) => `${w.dir}@${w.snapshotAt ?? 0}`).join(',')

  useEffect(() => {
    if (!walletsKey) return
    const now = Date.now()
    for (const entry of walletsKey.split(',')) {
      const [dir, at] = entry.split('@')
      if (!Number(at) || now - Number(at) > WALLET_STALE_MS) void hydrateWatchedWallet(dir, lang)
    }
  }, [walletsKey, lang])
}

export function useWalletLoading(dir: string): boolean {
  return Boolean(useStore($walletsLoading)[dir])
}

export interface RuleImpactChange {
  mint: string
  nombre: string
  simbolo: string
  from: TrafficColor
  to: TrafficColor
  /** First reason of the worst area, so the user sees WHICH rule moved it. */
  motivo: string | null
}

const SEVERIDAD: Record<TrafficColor, number> = { green: 0, grey: 1, yellow: 2, red: 3 }

export function isWorse(from: TrafficColor, to: TrafficColor): boolean {
  return SEVERIDAD[to] > SEVERIDAD[from]
}

/**
 * Re-judges every watched token with the given rules (3 calls at a time; the server answers from its cache)
 * and stores the new colour, health and summary. Returns only the tokens whose colour changed.
 */
export async function rejudgeWatchedProjects(
  perfil: PresetProfileId | CustomProfileNumbers,
  lang: AppLang,
  /** Colour of each token BEFORE the rules changed (a token page may have stored the new colour meanwhile). */
  before?: Record<string, string>,
): Promise<RuleImpactChange[]> {
  const projects = $watchState.get().projects.slice(0, 20)
  const changes: RuleImpactChange[] = []
  let cursor = 0

  async function worker() {
    while (cursor < projects.length) {
      const proj = projects[cursor++]
      try {
        const res = await semaforoApi.proyecto({ lang, mint: proj.mint, perfil })
        const informe = res.informe
        const from = normalizeTrafficColor(before?.[proj.mint] ?? proj.lastColor)
        const to = normalizeTrafficColor(informe?.global)
        const salud = typeof informe?.salud === 'number' ? informe.salud : null
        syncCachedProjectVerdict(proj.mint, informe?.global ?? 'gris', informe?.resumen ?? null, salud)
        if (from !== to) {
          const peor = (informe?.areas ?? []).find((a) => normalizeTrafficColor(a.color) === to)
          changes.push({
            from,
            mint: proj.mint,
            motivo: peor?.razones?.[0] ?? null,
            nombre: proj.nombre,
            simbolo: proj.simbolo,
            to,
          })
        }
      } catch {
        // One failed token keeps its last colour; the others still update.
      }
    }
  }

  await Promise.all([worker(), worker(), worker()])
  return changes
}

/** «Follow» from any screen: store the wallet AND fetch it at once (no «no data» card). */
export function followWallet(
  item: { dir: string; nombre: string; projectMint?: string | null },
  lang: AppLang,
): AddWatchResult {
  const res = addWatchedWallet(item)
  if (res.ok) void hydrateWatchedWallet(item.dir.trim(), lang)
  return res
}

/** Last re-judge of the watchlist after a rules change: read by the rules screen panel. */
export const $ruleImpact = atom<{ checking: boolean; changes: RuleImpactChange[] | null }>({
  changes: null,
  checking: false,
})

const REJUDGE_DEBOUNCE_MS = 1200

/**
 * Colours of the watchlist taken the moment the rules first change, kept until a re-judge finishes. Without it, an
 * open token page (which re-judges in ~300 ms) overwrote its colour before this 1.2 s re-judge compared, so that
 * token never warned (Gemini review 2026-12-12).
 */
let colorsBeforeChange: Record<string, string> | null = null

/**
 * Mounted ONCE at the app root: whenever the rules change (from My rules OR from a token page's profile switch),
 * every watched token is re-judged and a worse colour warns like an alert. `onChanges` sends the notifications
 * (kept outside this module so it does not import the alerts task).
 */
export function useRulesRejudge(lang: AppLang, onChanges: (changes: RuleImpactChange[]) => Promise<unknown>) {
  const rules = useStore($rulesState)
  const perfilKey = JSON.stringify(resolveApiPerfil(rules.selectedProfile, rules.customNumbers))
  const firstKey = useRef(perfilKey)
  const onChangesRef = useRef(onChanges)
  useEffect(() => {
    onChangesRef.current = onChanges
  }, [onChanges])

  useEffect(() => {
    // Opening the app is not a rules change: nothing to re-judge until the key moves.
    if (perfilKey === firstKey.current) return
    firstKey.current = perfilKey
    const projects = $watchState.get().projects
    if (projects.length === 0) return
    colorsBeforeChange ??= Object.fromEntries(projects.map((p) => [p.mint, p.lastColor]))
    let active = true
    const timer = setTimeout(() => {
      $ruleImpact.set({ changes: $ruleImpact.get().changes, checking: true })
      void rejudgeWatchedProjects(JSON.parse(perfilKey), lang, colorsBeforeChange ?? undefined)
        .then(async (changes) => {
          if (!active) return
          colorsBeforeChange = null
          $ruleImpact.set({ changes, checking: false })
          await onChangesRef.current(changes)
        })
        .catch(() => {
          if (!active) return
          colorsBeforeChange = null
          $ruleImpact.set({ changes: $ruleImpact.get().changes, checking: false })
        })
    }, REJUDGE_DEBOUNCE_MS)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [perfilKey, lang])
}
