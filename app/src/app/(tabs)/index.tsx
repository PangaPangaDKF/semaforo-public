import { SafeAreaView } from 'react-native-safe-area-context'

import { SemaforoSearchScreen } from '@/features/semaforo/semaforo-search-screen'

export default function SearchTabRoute() {
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <SemaforoSearchScreen />
    </SafeAreaView>
  )
}
