import { SafeAreaView } from 'react-native-safe-area-context'

import { SettingsFeatureEntry } from '@/features/settings/settings-feature-entry'

// Same shell as the other tabs: the screen draws its own BrandHeader, so the stack header is hidden for this route
// (it showed «Ajustes» twice). `style`, not `className`: Uniwind only maps className on react-native's own components.
export default function Settings() {
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <SettingsFeatureEntry />
    </SafeAreaView>
  )
}
