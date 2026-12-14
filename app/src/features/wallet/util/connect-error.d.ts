export type ConnectErrorKind = 'canceled' | 'not_found' | 'other'
export interface ConnectErrorState {
  kind: ConnectErrorKind
  message: string
}
export type ConnectErrorEvent =
  { type: 'start' } | { type: 'close' } | { type: 'fail'; error: unknown; message?: string }
export function connectErrorKind(error: unknown): ConnectErrorKind
export function connectErrorState(
  previous: ConnectErrorState | null,
  event: ConnectErrorEvent,
): ConnectErrorState | null
