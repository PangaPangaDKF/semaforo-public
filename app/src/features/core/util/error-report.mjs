/**
 * Pure formatter for crash reports.
 * It only ever returns the error message and its stack: never app state,
 * wallet data or any other property of the error object (privacy rule).
 */

const MAX_MESSAGE = 400
const DEFAULT_STACK_LINES = 6

function messageOf(error) {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && typeof error.message === 'string' && error.message.trim()) {
    return error.message
  }
  try {
    return String(error)
  } catch {
    return 'Unknown error'
  }
}

function stackOf(error, message) {
  if (error && typeof error === 'object' && typeof error.stack === 'string' && error.stack.trim()) {
    return error.stack
  }
  return `Error: ${message}`
}

/**
 * @param {unknown} error
 * @param {{ stackLines?: number }} [opts]
 * @returns {{ message: string, stack: string, shortStack: string, summary: string, fullText: string }}
 */
export function formatErrorReport(error, opts = {}) {
  const stackLines =
    typeof opts.stackLines === 'number' && opts.stackLines > 0 ? Math.floor(opts.stackLines) : DEFAULT_STACK_LINES
  const message = messageOf(error).slice(0, MAX_MESSAGE)
  const stack = stackOf(error, message)
  const lines = stack
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line, index) => index === 0 || line.length > 0)
  const shortStack = lines.slice(0, stackLines).join('\n')
  return {
    message,
    stack,
    shortStack,
    summary: `${message}\n\n${shortStack}`,
    fullText: `${message}\n\n${stack}`,
  }
}
