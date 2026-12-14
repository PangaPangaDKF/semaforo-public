import { GeckoMascot, type GeckoPoseName } from '@/features/tour/gecko-mascot'

export type { GeckoPoseName }

/**
 * The gecko in the pose of a feature (brand guide, owner 2026-12-14): Professor = lessons and the learning path,
 * Researcher = research, Assistant = Ask the Gecko, Signer = memo and prepare sale, Watcher = watchlist and alerts.
 * `size` is the height.
 */
export function GeckoPose({ pose, size = 72 }: { pose: GeckoPoseName; size?: number }) {
  return <GeckoMascot pose={pose} size={size} still />
}
