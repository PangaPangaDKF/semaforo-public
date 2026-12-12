import { useQuery } from '@tanstack/react-query'
import { Text, View } from 'react-native'

import { semaforoApi } from '@/features/semaforo/data-access/api'
import { useSemaforoRules } from '@/features/semaforo/data-access/semaforo-store'
import { SemaforoProjectWallets } from '@/features/semaforo/semaforo-project-wallets'
import { ProviderErrorState } from '@/features/semaforo/ui/error-state'
import { SemaforoFooter } from '@/features/semaforo/ui/semaforo-footer'
import { ProjectSkeleton } from '@/features/semaforo/ui/skeleton'
import { TokenAvatar } from '@/features/semaforo/ui/token-avatar'
import { shortAddress } from '@/features/semaforo/util/formatters'
import { resolveApiPerfil } from '@/features/semaforo/util/rules'
import { useAuroraVariante } from '@/features/shell/data-access/use-aurora-variante'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { useI18n } from '@/i18n'

/** The project wallets screen of the mockup (screen 3): the same block as the project screen, on its own page. */
export function SemaforoProjectWalletsScreen({ mint }: { mint: string }) {
  useAuroraVariante(3)
  const { lang, t } = useI18n()
  const { rules } = useSemaforoRules()
  const perfil = resolveApiPerfil(rules.selectedProfile, rules.customNumbers)

  const projectQuery = useQuery({
    enabled: mint.trim().length > 0,
    queryFn: () =>
      semaforoApi.proyecto({
        lang,
        mint: mint.trim(),
        perfil,
      }),
    queryKey: ['semaforo-proyecto', mint.trim(), JSON.stringify(perfil), lang],
  })

  const data = projectQuery.data

  return (
    <ShellUiPage>
      <View className="flex-row items-center gap-3 pt-2">
        <TokenAvatar image={data?.imagen} size={44} symbol={data?.simbolo} />
        <View className="flex-1 gap-0.5">
          <Text className="font-titulo text-xl text-tinta" numberOfLines={1}>
            {data?.nombre ?? shortAddress(mint, 5)}
          </Text>
          <Text className="font-mono text-xs text-tinta-suave">{shortAddress(mint, 6)}</Text>
        </View>
      </View>
      <Text className="font-texto text-sm text-tinta-media">{t.carteras.projectSubtitle}</Text>

      {projectQuery.isLoading ? <ProjectSkeleton /> : null}

      {projectQuery.isError ? <ProviderErrorState onRetry={() => void projectQuery.refetch()} /> : null}

      {data ? <SemaforoProjectWallets carteras={data.carteras} mint={mint.trim()} showOpenAll={false} /> : null}

      {data ? <SemaforoFooter atribucion={data.atribucion} atribucionOnchain={data.atribucionOnchain} /> : null}
    </ShellUiPage>
  )
}
