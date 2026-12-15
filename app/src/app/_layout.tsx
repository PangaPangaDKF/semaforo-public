import '../global.css'

import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular'
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium'
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold'
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold'
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium'
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold'
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold'
import { useFonts } from 'expo-font'
import { Stack } from 'expo-router/stack'
import { useEffect } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { useCSSVariable } from 'uniwind'

import { GeckoAssistantButton, GeckoAssistantSheet } from '@/features/assistant/gecko-assistant'
import { GlossarySheet } from '@/features/glossary/glossary-sheet'
import { TourOverlay } from '@/features/tour/tour-overlay'
import { useRulesRejudge } from '@/features/semaforo/data-access/watch-sync'
import { AppProviders } from '@/features/core/data-access/app-providers'
import { ErrorBoundary } from '@/features/core/data-access/error-tracking'
import {
  syncBackgroundTaskIfAuthorized,
  notifyRuleChanges,
  useNotificationDeepLinkObserver,
} from '@/features/semaforo/data-access/alerts-task'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiHeaderTitle } from '@/features/shell/ui/shell-ui-page-header'
import { useI18n } from '@/i18n'

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    JetBrainsMono_500Medium,
  })

  if (!fontsLoaded && !fontError) return <LoadingScreen />

  return (
    <ErrorBoundary>
      <AppProviders>
        <RootStack />
      </AppProviders>
    </ErrorBoundary>
  )
}

function LoadingScreen() {
  const accent = useCSSVariable('--color-dato-fuerte') as string | undefined
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-lienzo">
      <ActivityIndicator color={accent} size="large" />
      <Text className="font-texto text-sm text-tinta-suave">Gecko Learn</Text>
    </View>
  )
}

function RootStack() {
  const { foregroundColor, navigationHeaderOptions, tintColor } = useTheme()
  const { lang, t } = useI18n()

  useNotificationDeepLinkObserver()
  useRulesRejudge(lang, notifyRuleChanges)

  useEffect(() => {
    void syncBackgroundTaskIfAuthorized()
  }, [])

  return (
    <>
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: 'transparent' },
          gestureEnabled: true,
          ...navigationHeaderOptions,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="proyecto/[mint]"
          options={{
            headerTitle: () => (
              <ShellUiHeaderTitle
                foregroundColor={foregroundColor}
                icon="pulse-outline"
                tintColor={tintColor}
                title={t.project.headerTitle}
              />
            ),
            title: t.project.headerTitle,
          }}
        />
        <Stack.Screen
          name="cartera/[dir]"
          options={{
            headerTitle: () => (
              <ShellUiHeaderTitle
                foregroundColor={foregroundColor}
                icon="wallet-outline"
                tintColor={tintColor}
                title={t.walletScreen.headerTitle}
              />
            ),
            title: t.walletScreen.headerTitle,
          }}
        />
        <Stack.Screen
          name="carteras/[mint]"
          options={{
            headerTitle: () => (
              <ShellUiHeaderTitle
                foregroundColor={foregroundColor}
                icon="wallet-outline"
                tintColor={tintColor}
                title={t.carteras.headerTitle}
              />
            ),
            title: t.carteras.headerTitle,
          }}
        />
        <Stack.Screen
          name="aprender"
          options={{
            headerTitle: () => (
              <ShellUiHeaderTitle
                foregroundColor={foregroundColor}
                icon="school-outline"
                tintColor={tintColor}
                title={t.learn.title}
              />
            ),
            title: t.learn.title,
          }}
        />
        <Stack.Screen
          name="diccionario"
          options={{
            headerTitle: () => (
              <ShellUiHeaderTitle
                foregroundColor={foregroundColor}
                icon="book-outline"
                tintColor={tintColor}
                title={t.dictionary.title}
              />
            ),
            title: t.dictionary.title,
          }}
        />
        <Stack.Screen
          name="vender/[mint]"
          options={{
            headerTitle: () => (
              <ShellUiHeaderTitle
                foregroundColor={foregroundColor}
                icon="swap-horizontal-outline"
                tintColor={tintColor}
                title={t.sell.headerTitle}
              />
            ),
            title: t.sell.headerTitle,
          }}
        />
      </Stack>
      <GeckoAssistantButton />
      <GeckoAssistantSheet />
      <GlossarySheet />
      <TourOverlay />
    </>
  )
}
