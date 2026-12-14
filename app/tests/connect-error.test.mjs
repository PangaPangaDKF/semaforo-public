import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { connectErrorKind, connectErrorState } from '../src/features/wallet/util/connect-error.mjs'

// Owner photo 2026-12-13: «Could not connect the wallet» covered the tab bar and could not be closed.
describe('wallet connect error (inline, dismissible)', () => {
  it('classifies cancel, no wallet installed and other errors', () => {
    assert.equal(connectErrorKind({ code: 'ERROR_ASSOCIATION_CANCELLED' }), 'canceled')
    assert.equal(connectErrorKind(new Error('Local association cancelled by user')), 'canceled')
    assert.equal(connectErrorKind({ code: 'ERROR_WALLET_NOT_FOUND', message: 'x' }), 'not_found')
    assert.equal(
      connectErrorKind(new Error('Found no installed wallet that supports the mobile wallet protocol')),
      'not_found',
    )
    assert.equal(connectErrorKind(new Error('timeout')), 'other')
    assert.equal(connectErrorKind(null), 'other')
  })

  it('a failure shows the box; Close and a new attempt clear it', () => {
    const shown = connectErrorState(null, { error: { code: 'ERROR_WALLET_NOT_FOUND' }, message: 'm', type: 'fail' })
    assert.deepEqual(shown, { kind: 'not_found', message: 'm' })
    assert.equal(connectErrorState(shown, { type: 'close' }), null)
    assert.equal(connectErrorState(shown, { type: 'start' }), null)
  })
})
