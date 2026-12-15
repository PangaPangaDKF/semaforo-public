import { AppIcon, type AppIconName } from '@/features/semaforo/ui/app-icon'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import type { SolanaClusterId } from '@wallet-ui/react-native-kit'
import * as Clipboard from 'expo-clipboard'
import Constants from 'expo-constants'
import * as Linking from 'expo-linking'
import { Link, useRouter, type Href } from 'expo-router'
import { Switch } from 'heroui-native/switch'
import { cn } from 'heroui-native/utils'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { clearLastError, getLastError } from '@/features/core/data-access/error-store'
import type { LangPreference } from '@/features/semaforo/data-access/semaforo-store'
import { describeAppError } from '@/features/semaforo/ui/api-error-banner'
import { BrandHeader } from '@/features/semaforo/ui/brand-header'
import { DataButton } from '@/features/semaforo/ui/app-buttons'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useAuroraVariante } from '@/features/shell/data-access/use-aurora-variante'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ShellUiThemeSwitcher } from '@/features/shell/ui/shell-ui-theme-switcher'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { WalletFeatureAccount } from '@/features/wallet/wallet-feature-account'
import { WalletFeatureBalance } from '@/features/wallet/wallet-feature-balance'
import { replayTour } from '@/features/tour/tour-store'
import { useI18n } from '@/i18n'
import packageJson from '../../../package.json'

const SOLANA_FAUCET_URL = 'https://faucet.solana.com'
const COINGECKO_API_URL = 'https://www.coingecko.com/en/api'

function SectionCard({ children, icon, title }: { children: ReactNode; icon: AppIconName; title: string }) {
  const { tintColor } = useTheme()
  return (
    <View className="gap-3 rounded-2xl border border-linea bg-tarjeta p-4">
      <View className="flex-row items-center gap-2">
        <AppIcon color={tintColor} name={icon} size={20} />
        <Text className="flex-1 font-cuerpo-fuerte text-base text-tinta">{title}</Text>
      </View>
      {children}
    </View>
  )
}

export function SettingsFeatureEntry() {
  useAuroraVariante(8)
  const { preference, setPreference, t } = useI18n()
  const router = useRouter()
  const { tintColor } = useTheme()
  const wallet = useMobileWallet()
  const { cluster, clusters, setCluster } = useAppCluster()

  const [airdropFeedback, setAirdropFeedback] = useState<string | null>(null)
  const [lastError, setLastError] = useState<string | null>(() => getLastError())
  const [errorCopied, setErrorCopied] = useState(false)

  const appName = Constants.expoConfig?.name ?? t.brand.name
  const appVersion = packageJson.version
  const isDevnet = cluster.id === 'solana:devnet'

  function handleToggleDevnet(next: boolean) {
    const targetId = (next ? 'solana:devnet' : 'solana:mainnet') as SolanaClusterId
    if (!clusters.some((c) => c.id === targetId && c.isEnabled)) return
    setCluster(targetId)
  }

  async function handleAirdrop() {
    setAirdropFeedback(null)
    try {
      const addr = wallet.account?.address.toString() ?? null
      if (addr) {
        await Clipboard.setStringAsync(addr)
      }
      await Linking.openURL(SOLANA_FAUCET_URL)
      setAirdropFeedback(addr ? t.settings.airdropCopiedOk : t.settings.airdropOpenedNoWallet)
    } catch (err) {
      setAirdropFeedback(describeAppError(err, t.errors))
    }
  }

  const langOptions: { id: LangPreference; label: string }[] = [
    { id: 'en', label: t.settings.langEn },
    { id: 'es', label: t.settings.langEs },
  ]

  return (
    <ShellUiPage contentClassName="flex-1 justify-between gap-6">
      <View className="gap-5">
        <BrandHeader title={t.settings.title} />

        {wallet.account ? (
          <View className="gap-3">
            <WalletFeatureAccount account={wallet.account} disconnect={wallet.disconnect} />
            <WalletFeatureBalance account={wallet.account} />
          </View>
        ) : (
          <SectionCard icon="wallet-outline" title={t.settings.walletSection}>
            <Text className="font-cuerpo text-sm leading-5 text-tinta-media">{t.settings.walletOptionalDesc}</Text>
            <WalletUiConnectButton connect={wallet.connect} size="lg">
              {t.settings.connectWallet}
            </WalletUiConnectButton>
          </SectionCard>
        )}

        <SectionCard icon="server-outline" title={t.settings.networkTitle}>
          <View className="flex-row items-center justify-between gap-3">
            <Text className="flex-1 font-cuerpo text-sm text-tinta-media">{t.settings.devnetSwitch}</Text>
            {/* Border: in dark mode the off track blended into the card (emulator 2026-12-14); green only when on (v30
                review: a green outline made the off switch read as on). */}
            <Switch
              className={isDevnet ? 'border border-dato-borde' : 'border border-tinta-suave'}
              isSelected={isDevnet}
              onSelectedChange={handleToggleDevnet}
            />
          </View>
          <Link asChild href="/settings/cluster">
            <Pressable accessibilityRole="button" className="min-h-11 flex-row items-center justify-between gap-2">
              <Text className="flex-1 font-cuerpo text-sm text-tinta-media">{t.settings.clusterAdvanced}</Text>
              <Text className="font-cuerpo-semi text-sm text-dato">{cluster.label}</Text>
              <AppIcon color={tintColor} name="chevron-forward" size={16} />
            </Pressable>
          </Link>
          {isDevnet ? (
            <View className="gap-2">
              <Text className="font-cuerpo text-xs text-tinta-suave">{t.settings.devnetHint}</Text>
              <DataButton icon="water-outline" label={t.settings.airdropBtn} onPress={() => void handleAirdrop()} />
            </View>
          ) : null}
          {airdropFeedback ? <Text className="font-cuerpo text-xs text-tinta-media">{airdropFeedback}</Text> : null}
        </SectionCard>

        <SectionCard icon="language-outline" title={t.settings.languageTitle}>
          <View className="flex-row flex-wrap gap-2">
            {langOptions.map((opt) => {
              const selected = preference === opt.id
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  className={cn(
                    'min-h-11 justify-center rounded-full border px-4',
                    selected ? 'border-dato-borde bg-dato-suave' : 'border-linea',
                  )}
                  key={opt.id}
                  onPress={() => setPreference(opt.id)}
                >
                  <Text className={cn('font-cuerpo-semi text-sm', selected ? 'text-dato' : 'text-tinta-media')}>
                    {opt.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </SectionCard>

        <DataButton icon="school-outline" label={t.learn.open} onPress={() => router.push('/aprender' as Href)} />

        <DataButton icon="book-outline" label={t.dictionary.open} onPress={() => router.push('/diccionario' as Href)} />

        <DataButton
          icon="hand-left-outline"
          label={t.settings.replayTour}
          onPress={() => {
            router.navigate('/' as Href)
            setTimeout(replayTour, 600)
          }}
        />

        <View className="gap-3">
          <Text className="font-titulo-semi text-base text-tinta">{t.settings.themeTitle}</Text>
          <ShellUiThemeSwitcher />
        </View>

        <SectionCard icon="information-circle-outline" title={t.settings.lastErrorTitle}>
          {lastError ? (
            <>
              <Text className="font-mono text-xs leading-5 text-tinta-media" selectable>
                {lastError}
              </Text>
              <View className="flex-row gap-2">
                <Pressable
                  accessibilityRole="button"
                  className="min-h-11 flex-1 items-center justify-center rounded-xl border border-linea px-3"
                  onPress={() => {
                    void Clipboard.setStringAsync(lastError).then(() => setErrorCopied(true))
                  }}
                >
                  <Text className="font-cuerpo-semi text-sm text-tinta-media">
                    {errorCopied ? t.common.copied : t.settings.lastErrorCopyBtn}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  className="min-h-11 flex-1 items-center justify-center rounded-xl border border-linea px-3"
                  onPress={() => {
                    clearLastError()
                    setLastError(null)
                    setErrorCopied(false)
                  }}
                >
                  <Text className="font-cuerpo-semi text-sm text-tinta-media">{t.settings.lastErrorClearBtn}</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <Text className="font-cuerpo text-sm text-tinta-suave">{t.settings.lastErrorEmpty}</Text>
          )}
        </SectionCard>

        <SectionCard icon="information-circle-outline" title={t.settings.aboutTitle}>
          <Text className="font-cuerpo text-sm leading-5 text-tinta-media">{t.settings.aboutBody}</Text>
          <Pressable
            accessibilityRole="link"
            className="min-h-11 justify-center"
            onPress={() => {
              void Linking.openURL(COINGECKO_API_URL).catch(() => {})
            }}
          >
            <Text className="font-cuerpo text-sm text-dato underline">{t.brand.footerAttribution}</Text>
          </Pressable>
          <Text className="font-cuerpo text-xs text-tinta-suave">{t.brand.nonAffiliated}</Text>
        </SectionCard>
      </View>

      <Text className="w-full py-3 text-center font-cuerpo text-xs text-tinta-suave">{`${appName} v${appVersion}`}</Text>
    </ShellUiPage>
  )
}
