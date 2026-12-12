import { Tabs } from 'expo-router/js-tabs'

import { ShellUiTabBar } from '@/features/shell/ui/shell-ui-tab-bar'

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
      }}
      tabBar={(props) => <ShellUiTabBar {...props} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="watch" />
      <Tabs.Screen name="rules" />
      <Tabs.Screen name="carteras" />
      <Tabs.Screen name="settings" />
    </Tabs>
  )
}
