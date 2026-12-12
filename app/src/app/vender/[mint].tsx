import { useLocalSearchParams } from 'expo-router'

import { SemaforoSellScreen } from '@/features/semaforo/semaforo-sell-screen'

export default function VenderRoute() {
  const { mint, symbol } = useLocalSearchParams<{ mint?: string; symbol?: string }>()
  return (
    <SemaforoSellScreen
      mint={typeof mint === 'string' ? mint : ''}
      symbol={typeof symbol === 'string' ? symbol : undefined}
    />
  )
}
