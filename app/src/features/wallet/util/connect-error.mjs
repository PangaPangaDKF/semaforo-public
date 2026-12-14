/**
 * What went wrong when connecting a wallet, in 3 kinds the screen can explain in plain words:
 * - 'canceled': the user closed the wallet before approving;
 * - 'not_found': no installed app answers the Mobile Wallet Adapter link (Android ActivityNotFoundException);
 * - 'other': anything else (shown with its own message).
 */
export function connectErrorKind(error) {
  const code = error !== null && typeof error === 'object' && 'code' in error ? String(error.code) : ''
  const message =
    error instanceof Error
      ? error.message
      : error !== null && typeof error === 'object' && 'message' in error
        ? String(error.message)
        : typeof error === 'string'
          ? error
          : ''
  if (
    code === 'ERROR_ASSOCIATION_CANCELLED' ||
    code === 'Session not established: Local association cancelled by user' ||
    message.includes('CancellationException') ||
    message.includes('Local association cancelled by user')
  ) {
    return 'canceled'
  }
  if (code === 'ERROR_WALLET_NOT_FOUND' || /ActivityNotFoundException|no installed wallet/i.test(message)) {
    return 'not_found'
  }
  return 'other'
}

/** The inline error box state: showing a failure, or nothing. Closing always clears it. */
export function connectErrorState(previous, event) {
  if (event.type === 'start' || event.type === 'close') return null
  if (event.type === 'fail') return { kind: connectErrorKind(event.error), message: event.message ?? '' }
  return previous
}
