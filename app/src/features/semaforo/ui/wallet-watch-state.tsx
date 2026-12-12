import { Eye } from 'phosphor-react-native'
import { Text, View } from 'react-native'

import { estadoCarteraVigilada } from '@/features/semaforo/util/presentacion'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

/**
 * Neutral state of a watched wallet, never a traffic-light colour: it shows that the
 * wallet is watched and whether a trade was seen. `entrada` is the stored wallet state
 * (the last trade hash, or null: web/lib/alertas.mjs stores no colour for wallets).
 */
export function WalletWatchState({ entrada }: { entrada: unknown }) {
  const { t } = useI18n()
  const { mutedColor } = useTheme()
  const sawTrade = estadoCarteraVigilada(entrada) === 'vio_operacion'

  return (
    <View className="flex-row items-center gap-1 self-start rounded-full bg-tarjeta-alta px-2 py-1">
      <Eye color={mutedColor} size={12} />
      <Text className="font-texto-semi text-[10.5px] text-tinta-media">
        {sawTrade ? t.watch.walletStateNewTrade : t.watch.walletStateNoTrades}
      </Text>
    </View>
  )
}
