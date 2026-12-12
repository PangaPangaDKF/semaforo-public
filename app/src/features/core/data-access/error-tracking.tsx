import * as Clipboard from 'expo-clipboard'
import { Component, useState, type ReactNode } from 'react'
import { Alert, Pressable, ScrollView, Text, View } from 'react-native'

import { saveLastError } from '@/features/core/data-access/error-store'
import { formatErrorReport } from '@/features/core/util/error-report'
import { getTranslations, useI18n } from '@/i18n'

type GlobalErrorHandler = (error: unknown, isFatal?: boolean) => void

interface ErrorUtilsLike {
  getGlobalHandler?: () => GlobalErrorHandler | undefined
  setGlobalHandler: (handler: GlobalErrorHandler) => void
}

type RuntimeWithErrorUtils = typeof globalThis & { ErrorUtils?: ErrorUtilsLike }

/** Saves the crash (message + stack only) and shows it in a native alert. */
export function reportError(error: unknown): void {
  const t = getTranslations()
  const report = formatErrorReport(error)
  try {
    saveLastError(report.fullText)
  } catch {
    // Storage must never hide the original error.
  }
  Alert.alert(t.brand.errorTitle, report.summary, [{ text: t.common.close }])
}

/**
 * Installs the global JS error handler at the entry point, before the app mounts.
 * The previous handler is preserved and still runs after ours.
 */
export function installGlobalErrorHandler(): void {
  const runtime = globalThis as RuntimeWithErrorUtils
  const errorUtils = runtime.ErrorUtils
  if (!errorUtils || typeof errorUtils.setGlobalHandler !== 'function') return
  const previous = typeof errorUtils.getGlobalHandler === 'function' ? errorUtils.getGlobalHandler() : undefined
  errorUtils.setGlobalHandler((error, isFatal) => {
    try {
      reportError(error)
    } catch {
      // Never mask the original error.
    }
    if (previous) previous(error, isFatal)
  })
}

function ErrorScreen({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)
  const report = formatErrorReport(error)

  return (
    <View className="flex-1 bg-lienzo px-5 py-10">
      <Text className="font-titulo text-xl text-tinta">{t.brand.errorTitle}</Text>
      <Text className="mt-2 font-cuerpo-semi text-sm text-veredicto-salir">{report.message}</Text>
      <ScrollView className="mt-4 flex-1 rounded-2xl border border-linea bg-tarjeta p-3">
        <Text className="font-mono text-xs leading-5 text-tinta-media">{report.stack}</Text>
      </ScrollView>
      <View className="mt-4 flex-row gap-2">
        <Pressable
          accessibilityRole="button"
          className="min-h-12 flex-1 items-center justify-center rounded-xl border border-linea-fuerte px-4"
          onPress={() => {
            void Clipboard.setStringAsync(report.fullText).then(() => setCopied(true))
          }}
        >
          <Text className="font-cuerpo-semi text-sm text-tinta-media">{copied ? t.common.copied : t.common.copy}</Text>
        </Pressable>
        {onRetry ? (
          <Pressable
            accessibilityRole="button"
            className="min-h-12 flex-1 items-center justify-center rounded-xl border border-dato-borde bg-dato-suave px-4"
            onPress={onRetry}
          >
            <Text className="font-cuerpo-semi text-sm text-dato">{t.common.retry}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  )
}

interface ErrorBoundaryState {
  error: unknown
  hasError: boolean
}

/** Catches render errors and shows the same screen as the global handler (message + stack, copyable). */
export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null, hasError: false }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error, hasError: true }
  }

  componentDidCatch(error: unknown): void {
    try {
      saveLastError(formatErrorReport(error).fullText)
    } catch {
      // Storage must never hide the original error.
    }
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return <ErrorScreen error={this.state.error} onRetry={() => this.setState({ error: null, hasError: false })} />
    }
    return this.props.children
  }
}
