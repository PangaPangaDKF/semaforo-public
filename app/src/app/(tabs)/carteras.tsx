import { SafeAreaView } from 'react-native-safe-area-context'

import { SemaforoWalletsScreen } from '@/features/semaforo/semaforo-wallets-screen'

export default function CarterasTabRoute() {
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <SemaforoWalletsScreen />
    </SafeAreaView>
  )
}
