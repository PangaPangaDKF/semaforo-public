import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { formatErrorReport } from '../src/features/core/util/error-report.mjs'

function makeError(message, stackLines = 10) {
  const error = new Error(message)
  const lines = [`Error: ${message}`]
  for (let i = 0; i < stackLines; i += 1) lines.push(`    at frame${i} (file${i}.ts:${i + 1}:1)`)
  error.stack = lines.join('\n')
  return error
}

describe('formatErrorReport', () => {
  it('keeps the message and the full stack, and shortens to 6 stack lines', () => {
    const report = formatErrorReport(makeError('boom'))
    assert.equal(report.message, 'boom')
    assert.match(report.stack, /frame9/)
    const shortLines = report.shortStack.split('\n')
    assert.equal(shortLines.length, 6)
    assert.equal(shortLines[0], 'Error: boom')
    assert.match(report.summary, /^boom\n\nError: boom/)
    assert.match(report.fullText, /frame9/)
  })

  it('accepts a plain string and non-Error values', () => {
    assert.equal(formatErrorReport('algo falló').message, 'algo falló')
    const report = formatErrorReport({ message: 'objeto con mensaje' })
    assert.equal(report.message, 'objeto con mensaje')
    assert.equal(report.stack, 'Error: objeto con mensaje')
    assert.equal(formatErrorReport(undefined).message, 'undefined')
  })

  it('never leaks other properties of the error (privacy)', () => {
    const error = makeError('sin datos privados')
    error.walletSecret = 'SUPER-SECRET-VALUE'
    error.context = { address: 'PrivateAddress1111111111111111111111111' }
    const report = formatErrorReport(error)
    for (const text of [report.message, report.stack, report.shortStack, report.summary, report.fullText]) {
      assert.doesNotMatch(text, /SUPER-SECRET-VALUE/)
      assert.doesNotMatch(text, /PrivateAddress/)
    }
  })

  it('truncates a huge message', () => {
    const report = formatErrorReport(makeError('x'.repeat(5000)))
    assert.equal(report.message.length, 400)
  })

  it('honours a custom stack line count', () => {
    const report = formatErrorReport(makeError('boom'), { stackLines: 2 })
    assert.equal(report.shortStack.split('\n').length, 2)
  })
})
