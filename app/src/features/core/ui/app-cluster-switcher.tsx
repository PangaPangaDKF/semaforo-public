import { AppIcon } from '@/features/semaforo/ui/app-icon'
import type { SolanaClusterId } from '@wallet-ui/react-native-kit'
import { Description } from 'heroui-native/description'
import { Label } from 'heroui-native/label'
import { cn } from 'heroui-native/utils'
import { Pressable, Text, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

export function AppClusterSwitcher({
  onSelectCluster,
  selectedClusterId,
}: {
  onSelectCluster?: (clusterId: SolanaClusterId) => void
  selectedClusterId?: SolanaClusterId
}) {
  const { cluster: activeCluster, clusters, setCluster } = useAppCluster()
  const { tintColor } = useTheme()
  const { t } = useI18n()
  const selectedId = selectedClusterId ?? activeCluster.id

  return (
    <View className="gap-3">
      {clusters.map((cluster) => {
        const isActive = activeCluster.id === cluster.id
        const isSelected = selectedId === cluster.id

        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            className={cn(
              'min-h-12 w-full flex-row items-center justify-between gap-3 rounded-2xl border px-4 py-3',
              isSelected ? 'border-dato-borde bg-dato-suave' : 'border-linea bg-tarjeta',
            )}
            key={cluster.id}
            onPress={() => {
              onSelectCluster?.(cluster.id)

              if (cluster.isEnabled) {
                setCluster(cluster.id)
              }
            }}
          >
            <View className="flex-1 gap-1">
              <View className="flex-row items-center gap-2">
                <Label className={cn('font-cuerpo-semi text-base', isSelected ? 'text-dato' : 'text-tinta')}>
                  {cluster.label}
                </Label>
                {isActive ? <AppIcon color={tintColor} name="checkmark-circle" size={16} /> : null}
              </View>
              <Description>{cluster.url || t.cluster.noRpcUrl}</Description>
            </View>
            <ClusterStatusChip isActive={isActive} isEnabled={cluster.isEnabled} />
          </Pressable>
        )
      })}
    </View>
  )
}

function ClusterStatusChip({ isActive, isEnabled }: { isActive: boolean; isEnabled: boolean }) {
  const { t } = useI18n()
  const label = isActive ? t.cluster.statusActive : isEnabled ? t.cluster.statusReady : t.cluster.statusDisabled

  return (
    <View
      className={cn(
        'rounded-full px-2 py-1',
        isActive ? 'bg-dato-suave' : isEnabled ? 'bg-tarjeta-alta' : 'border border-linea',
      )}
    >
      <Text
        className={cn(
          'font-cuerpo-semi text-[10px]',
          isActive ? 'text-dato' : isEnabled ? 'text-tinta-media' : 'text-tinta-suave',
        )}
      >
        {label}
      </Text>
    </View>
  )
}
