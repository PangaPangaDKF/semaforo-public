import { SafeAreaView } from 'react-native-safe-area-context'

import { SemaforoWatchScreen } from '@/features/semaforo/semaforo-watch-screen'

export default function WatchTabRoute() {
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <SemaforoWatchScreen />
    </SafeAreaView>
  )
}
