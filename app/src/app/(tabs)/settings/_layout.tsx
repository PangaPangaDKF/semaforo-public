import { Stack } from 'expo-router/stack'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiHeaderTitle } from '@/features/shell/ui/shell-ui-page-header'
import { useI18n } from '@/i18n'

export default function SettingsLayout() {
  const { foregroundColor, navigationHeaderOptions, tintColor } = useTheme()
  const { t } = useI18n()

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: 'transparent' },
        gestureEnabled: true,
        ...navigationHeaderOptions,
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
          headerTitle: () => (
            <ShellUiHeaderTitle
              foregroundColor={foregroundColor}
              icon="settings-outline"
              tintColor={tintColor}
              title={t.settings.title}
            />
          ),
          title: t.settings.title,
        }}
      />
      <Stack.Screen
        name="cluster"
        options={{
          headerTitle: () => (
            <ShellUiHeaderTitle
              foregroundColor={foregroundColor}
              icon="server-outline"
              tintColor={tintColor}
              title={t.settings.clusterTitle}
            />
          ),
          title: t.settings.clusterTitle,
        }}
      />
    </Stack>
  )
}
