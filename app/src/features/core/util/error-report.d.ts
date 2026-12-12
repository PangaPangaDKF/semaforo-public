export interface ErrorReport {
  message: string
  stack: string
  shortStack: string
  summary: string
  fullText: string
}

export function formatErrorReport(error: unknown, opts?: { stackLines?: number }): ErrorReport
