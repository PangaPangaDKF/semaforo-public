import { Text, View } from 'react-native'

import { SemaforoApiError } from '@/features/semaforo/data-access/api'
import { isWalletCanceledError } from '@/features/semaforo/data-access/solana-actions'
import { formatError } from '@/features/wallet/util/format-error'
import { useI18n } from '@/i18n'

export function describeAppError(error: unknown, errorsDict: ReturnType<typeof useI18n>['t']['errors']): string {
  if (isWalletCanceledError(error)) {
    return errorsDict.walletCanceled
  }
  if (error instanceof SemaforoApiError) {
    const localized = errorsDict[error.code]
    if (error.message && !error.message.startsWith('HTTP ')) {
      return `${localized} (${error.message})`
    }
    return localized
  }
  return formatError(error)
}

/** Error = contorno + texto (el rojo del veredicto no se reutiliza como relleno). */
export function ApiErrorBanner({ error }: { error: unknown }) {
  const { t } = useI18n()
  if (!error) return null
  const text = describeAppError(error, t.errors)

  return (
    <View accessibilityRole="alert" className="rounded-2xl border border-veredicto-salir bg-tarjeta px-4 py-3">
      <Text className="font-cuerpo-semi text-xs text-veredicto-salir">{t.brand.errorTitle}</Text>
      <Text className="mt-1 font-cuerpo text-sm text-tinta">{text}</Text>
    </View>
  )
}
