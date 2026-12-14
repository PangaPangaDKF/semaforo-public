import { AppIcon } from '@/features/semaforo/ui/app-icon'
import type { SolanaClusterId } from '@wallet-ui/react-native-kit'
import { useState } from 'react'
import { Input } from 'heroui-native/input'
import { Text, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { AppClusterSwitcher } from '@/features/core/ui/app-cluster-switcher'
import { NeutralButton, DataButton } from '@/features/semaforo/ui/app-buttons'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useAuroraVariante } from '@/features/shell/data-access/use-aurora-variante'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { useI18n } from '@/i18n'
import { LearnTerm } from '@/features/glossary/learn-term'

export function SettingsFeatureCluster() {
  useAuroraVariante(8)
  const { cluster, clusters, resetClusters, updateClusterUrl } = useAppCluster()
  const { tintColor } = useTheme()
  const { t } = useI18n()
  const [selectedClusterId, setSelectedClusterId] = useState<SolanaClusterId>(cluster.id)
  const selectedCluster = clusters.find((item) => item.id === selectedClusterId) ?? clusters[0]
  const [draftUrls, setDraftUrls] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<string | null>(null)
  const url = selectedCluster ? (draftUrls[selectedCluster.id] ?? selectedCluster.url) : ''

  return (
    <ShellUiPage>
      <View className="gap-4 rounded-2xl border border-linea bg-tarjeta p-4">
        <View className="gap-1">
          <View className="flex-row items-center gap-2">
            <AppIcon color={tintColor} name="server-outline" size={20} />
            <LearnTerm id="devnet">
              <Text className="font-cuerpo-fuerte text-lg text-tinta">{t.cluster.title}</Text>
            </LearnTerm>
          </View>
          <Text className="font-cuerpo text-sm text-tinta-media">{t.cluster.desc}</Text>
        </View>
        <AppClusterSwitcher
          onSelectCluster={(clusterId) => {
            setSelectedClusterId(clusterId)
            setStatus(null)
          }}
          selectedClusterId={selectedClusterId}
        />
      </View>
      {selectedCluster ? (
        <View className="gap-4 rounded-2xl border border-linea bg-tarjeta p-4">
          <View className="gap-1">
            <View className="flex-row items-center gap-2">
              <AppIcon color={tintColor} name="link-outline" size={20} />
              <Text className="font-cuerpo-fuerte text-lg text-tinta">
                {t.cluster.urlTitle} {selectedCluster.label}
              </Text>
            </View>
            <Text className="font-cuerpo text-sm text-tinta-media">{t.cluster.urlHint}</Text>
          </View>
          <Input
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            onChangeText={(value) => {
              setDraftUrls((current) => ({
                ...current,
                [selectedCluster.id]: value,
              }))
            }}
            placeholder={t.cluster.urlPlaceholder}
            value={url}
          />
          {status ? <Text className="font-cuerpo text-sm text-tinta-media">{status}</Text> : null}
          <View className="gap-2">
            <DataButton
              icon="save-outline"
              label={t.cluster.updateBtn}
              onPress={() => {
                try {
                  updateClusterUrl(selectedCluster.id, url)
                  setDraftUrls((current) => {
                    const next = { ...current }
                    delete next[selectedCluster.id]
                    return next
                  })
                  setStatus(t.cluster.updatedOk)
                } catch (error) {
                  setStatus(error instanceof Error ? error.message : t.cluster.updateFailed)
                }
              }}
            />
            <NeutralButton
              icon="refresh-outline"
              label={t.cluster.resetBtn}
              onPress={() => {
                resetClusters()
                setDraftUrls({})
                setStatus(t.cluster.resetOk)
              }}
            />
          </View>
        </View>
      ) : null}
    </ShellUiPage>
  )
}
