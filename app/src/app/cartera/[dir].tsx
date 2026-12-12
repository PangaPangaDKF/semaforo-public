import { useLocalSearchParams } from 'expo-router'

import { SemaforoWalletScreen } from '@/features/semaforo/semaforo-wallet-screen'

export default function CarteraRoute() {
  const { dir } = useLocalSearchParams<{ dir?: string }>()
  return <SemaforoWalletScreen dir={typeof dir === 'string' ? dir : ''} />
}
