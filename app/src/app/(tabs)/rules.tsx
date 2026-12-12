import { SafeAreaView } from 'react-native-safe-area-context'

import { SemaforoRulesScreen } from '@/features/semaforo/semaforo-rules-screen'

export default function RulesTabRoute() {
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <SemaforoRulesScreen />
    </SafeAreaView>
  )
}
