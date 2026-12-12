import { useQuery } from '@tanstack/react-query'
import { useRouter, type Href } from 'expo-router'
import { TrendUp } from 'phosphor-react-native'
import { Pressable, ScrollView, Text, View } from 'react-native'

import { semaforoApi } from '@/features/semaforo/data-access/api'
import { TokenAvatar } from '@/features/semaforo/ui/token-avatar'
import { formatPct } from '@/features/semaforo/util/formatters'
import { prepararTendencias, type TendenciaPreparada } from '@/features/semaforo/util/semaforo-v5'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

// Mints copied from the repo (never from memory, L-147):
// JUP and BONK: web/app/landing/proyecto.ts; SOL: web/core/precios.mjs.
// Logos: the local 128px PNGs from CoinGecko (commit 2a20926), so they show with no internet.
const EJEMPLOS: TendenciaPreparada[] = [
  {
    cambio24h: null,
    imagen: require('../../../assets/images/tokens/jup.png') as number,
    mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
    nombre: 'Jupiter',
    simbolo: 'JUP',
  },
  {
    cambio24h: null,
    imagen: require('../../../assets/images/tokens/bonk.png') as number,
    mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
    nombre: 'Bonk',
    simbolo: 'BONK',
  },
  {
    cambio24h: null,
    imagen: require('../../../assets/images/tokens/sol.png') as number,
    mint: 'So11111111111111111111111111111111111111112',
    nombre: 'Solana',
    simbolo: 'SOL',
  },
]

/** Home strip fed by GET /api/tendencias; the example chips keep the home from ever being empty. */
export function SemaforoTendencias() {
  const { lang, t } = useI18n()
  const { tintColor } = useTheme()
  const router = useRouter()

  const trendingQuery = useQuery({
    queryFn: () => semaforoApi.tendencias(lang),
    queryKey: ['semaforo-tendencias', lang],
    staleTime: 10 * 60_000,
  })

  const reales = prepararTendencias(trendingQuery.data?.resultados)
  const items = reales.length > 0 ? reales : EJEMPLOS
  const esEjemplo = reales.length === 0

  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-1.5">
        <TrendUp color={tintColor} size={15} weight="bold" />
        <Text className="font-texto-semi text-xs text-tinta-media">{t.search.trendingTitle}</Text>
      </View>
      <ScrollView contentContainerStyle={{ gap: 8 }} horizontal showsHorizontalScrollIndicator={false}>
        {items.map((item) => {
          const hasChange = typeof item.cambio24h === 'number'
          return (
            <Pressable
              accessibilityRole="button"
              className="min-h-11 flex-row items-center gap-2 rounded-full border border-linea bg-tarjeta py-1 pr-3 pl-1.5"
              key={item.mint}
              onPress={() => router.push(`/proyecto/${encodeURIComponent(item.mint)}` as Href)}
            >
              <TokenAvatar image={item.imagen} size={28} symbol={item.simbolo} />
              <View className="gap-0.5">
                <Text className="font-texto-semi text-xs text-tinta">{item.simbolo || item.nombre}</Text>
                {hasChange ? (
                  <Text className="font-texto text-[10.5px] text-dato tabular-nums">
                    {formatPct(item.cambio24h, { signed: true })}
                  </Text>
                ) : null}
              </View>
              {esEjemplo ? (
                <View className="rounded-full bg-tarjeta-alta px-1.5 py-0.5">
                  <Text className="font-texto text-[9.5px] text-tinta-suave">{t.search.exampleTag}</Text>
                </View>
              ) : null}
            </Pressable>
          )
        })}
      </ScrollView>
    </View>
  )
}
