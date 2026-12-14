import { useRouter, type Href } from 'expo-router'
import { Info, QrCode, UserCircle } from 'phosphor-react-native'
import { useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'

import type { ProyectoCarteras } from '@/features/semaforo/data-access/api'
import { useSemaforoWatch } from '@/features/semaforo/data-access/semaforo-store'
import { DataButton } from '@/features/semaforo/ui/app-buttons'
import { QrScannerModal } from '@/features/semaforo/ui/qr-scanner-modal'
import { QueMideSheet } from '@/features/semaforo/ui/que-mide-sheet'
import { VerdictBadge } from '@/features/semaforo/ui/verdict-badge'
import { WatchedWalletRow } from '@/features/semaforo/ui/watched-wallet-row'
import { followWallet, useWatchedWalletsHydration } from '@/features/semaforo/data-access/watch-sync'
import { formatCreatorSales, formatPct, formatUsd, shortAddress } from '@/features/semaforo/util/formatters'
import { mostrarVendiendo, type QueMidePreparado } from '@/features/semaforo/util/semaforo-v5'
import { prepararTipoCartera } from '@/features/semaforo/util/semaforo-v6'
import { avisoAlSeguir, nombreAlSeguir } from '@/features/semaforo/util/seguir'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { GeckoTip } from '@/features/tour/gecko-tip'
import { useI18n } from '@/i18n'
import { LearnHow, LearnTerm } from '@/features/glossary/learn-term'

const anchoBarra = (pct: number | null | undefined) => `${Math.max(0, Math.min(100, pct ?? 0))}%`

const SALES_CHIP = {
  ok: { box: 'bg-veredicto-ok-suave', text: 'text-veredicto-ok' },
  salir: { box: 'bg-veredicto-salir-suave', text: 'text-veredicto-salir' },
  gris: { box: 'bg-veredicto-gris-suave', text: 'text-veredicto-gris' },
  neutral: { box: 'bg-tarjeta-alta', text: 'text-tinta-media' },
} as const

/** Píldora pequeña de dato (no es un veredicto del semáforo). */
function MiniPill({ label, tone }: { label: string; tone: keyof typeof SALES_CHIP }) {
  return (
    <View className={`rounded-full px-2 py-0.5 ${SALES_CHIP[tone].box}`}>
      <Text className={`font-texto-semi text-[11px] ${SALES_CHIP[tone].text}`}>{label}</Text>
    </View>
  )
}

/** Contract v4 «Carteras del proyecto»: the creator (with % and sales), the 5 biggest holders (followable) and the
 * wallets you already follow. Data bars are neutral: they are data, not a verdict. No wallet connection anywhere. */
export function SemaforoProjectWallets({
  carteras,
  creatorLabel = null,
  mint,
  nativo = false,
  showOpenAll = true,
  simbolo = null,
}: {
  carteras?: ProyectoCarteras | null
  /** Name given to the creator wallet when followed (e.g. «Creator of JUP»). */
  creatorLabel?: string | null
  mint: string
  /** SOL (contract v10 `nativo`): its top holders are wrapped SOL accounts, explained above the list. */
  nativo?: boolean
  showOpenAll?: boolean
  /** Token symbol, added to the name of a followed liquidity pool («Liquidity pool (LP) · SOL»). */
  simbolo?: string | null
}) {
  const { lang, t } = useI18n()
  const { mutedColor, tintColor } = useTheme()
  const router = useRouter()
  const { watch } = useSemaforoWatch()
  useWatchedWalletsHydration(lang)

  const [walletDir, setWalletDir] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  // The notice of the latest Follow tap, shown under the block that was tapped (creator card or top holders).
  const [aviso, setAviso] = useState<(ReturnType<typeof avisoAlSeguir> & { donde: 'creador' | 'mayores' }) | null>(null)
  const [qrOpen, setQrOpen] = useState(false)
  const [queEs, setQueEs] = useState<QueMidePreparado | null>(null)

  const creador = carteras?.creador ?? null
  const mayores = carteras?.mayores ?? []
  const creadorSales = formatCreatorSales(creador?.ventas)
  const salesTone = creadorSales.status === 'sold' ? 'salir' : creadorSales.status === 'none' ? 'ok' : 'gris'
  const sigue = (dir: string | null | undefined) => Boolean(dir) && watch.wallets.some((w) => w.dir === dir)

  function abrirCartera(dir: string) {
    router.push(`/cartera/${encodeURIComponent(dir)}` as Href)
  }

  function abrirQueEs(contenido: string | null | undefined) {
    const body = typeof contenido === 'string' ? contenido.trim() : ''
    if (!body) return
    setQueEs({ fuentes: [], noVe: '', texto: body })
  }

  function seguir(
    dir: string | null,
    nombre: string | null | undefined,
    tipo: string | null,
    donde: 'creador' | 'mayores',
  ) {
    setFeedback(null)
    if (!dir) return
    const res = followWallet(
      {
        dir,
        nombre: nombreAlSeguir({
          dirCorta: shortAddress(dir, 4),
          etiqueta: nombre,
          lpNombre: t.carteras.lpWalletName,
          simbolo,
          tipo,
        }),
        projectMint: mint,
      },
      lang,
    )
    setAviso({ ...avisoAlSeguir(res, tipo), donde })
  }

  const avisoUi = (donde: 'creador' | 'mayores') =>
    aviso && aviso.donde === donde ? (
      <AvisoSeguir
        aviso={aviso}
        onWallets={() => router.push('/carteras' as Href)}
        onWatch={() => router.push('/watch' as Href)}
      />
    ) : null

  function agregar() {
    setFeedback(null)
    const res = followWallet({ dir: walletDir, nombre: '', projectMint: mint }, lang)
    if (!res.ok) {
      setFeedback(res.reason === 'limit_max_wallets' ? t.watch.limitMaxWallets : t.watch.invalidAddress)
      return
    }
    setWalletDir('')
  }

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="font-titulo text-xl text-tinta">{t.carteras.projectTitle}</Text>
        {showOpenAll ? (
          <Pressable
            accessibilityRole="button"
            className="min-h-11 justify-center"
            onPress={() => router.push(`/carteras/${encodeURIComponent(mint)}` as Href)}
          >
            <Text className="font-texto-semi text-xs text-dato underline">{t.carteras.openAll}</Text>
          </Pressable>
        ) : null}
      </View>

      <LearnTerm id="creator_wallet">
        <Text className="shrink font-titulo-semi text-base text-tinta">{t.carteras.creatorTitle}</Text>
      </LearnTerm>
      <GeckoTip mood="alert" text={t.gecko.creator} title={t.gecko.creatorTitle} />
      {creador?.direccion ? (
        <Pressable
          accessibilityRole="button"
          className="gap-2 rounded-2xl border border-linea bg-tarjeta p-3"
          onPress={() => abrirCartera(creador.direccion as string)}
        >
          <View className="flex-row items-center gap-2.5">
            <View className="h-10 w-10 items-center justify-center rounded-xl border border-linea bg-tarjeta-alta">
              <UserCircle color={mutedColor} size={20} weight="duotone" />
            </View>
            <View className="flex-1 gap-0.5">
              <View className="flex-row items-center justify-between gap-2">
                <Text className="font-mono text-[12.5px] text-tinta">{shortAddress(creador.direccion, 5)}</Text>
                <MiniPill
                  label={
                    creadorSales.status === 'sold'
                      ? t.carteras.creatorSold
                      : creadorSales.status === 'none'
                        ? t.carteras.creatorNoSales
                        : t.carteras.creatorSalesUnknown
                  }
                  tone={salesTone}
                />
              </View>
              <View className="h-1.5 overflow-hidden rounded-full bg-tarjeta-alta">
                <View className="h-full rounded-full bg-linea-fuerte" style={{ width: anchoBarra(creador.pct) }} />
              </View>
              <Text className="font-texto text-[11px] text-tinta-suave">
                {t.carteras.creatorHolds}{' '}
                <Text className="font-texto-semi text-tinta tabular-nums">{formatPct(creador.pct)}</Text>
                {creadorSales.status === 'sold'
                  ? ` · ${creadorSales.count ?? '?'} ${t.carteras.creatorSales}`
                  : creadorSales.status === 'none'
                    ? ` · 0 ${t.carteras.creatorSales}`
                    : ` · ${t.carteras.creatorSalesUnknown}`}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            className={`min-h-11 items-center justify-center rounded-xl border px-3 ${
              sigue(creador.direccion) ? 'border-linea bg-transparent' : 'border-dato-borde bg-dato-suave'
            }`}
            onPress={() => seguir(creador.direccion, creatorLabel, 'creador', 'creador')}
          >
            <Text
              className={`font-texto-semi text-[13px] ${sigue(creador.direccion) ? 'text-tinta-suave' : 'text-dato'}`}
            >
              {sigue(creador.direccion) ? t.carteras.followingBtn : t.project.followCreatorQuick}
            </Text>
          </Pressable>
        </Pressable>
      ) : (
        <View className="flex-row items-center gap-2 rounded-2xl border border-linea bg-tarjeta p-3">
          <VerdictBadge color="grey" size="sm" />
          <Text className="flex-1 font-texto text-xs text-tinta-suave">{t.carteras.creatorUnknown}</Text>
        </View>
      )}
      {avisoUi('creador')}

      <LearnHow className="self-start" id="feature_follow_wallet" />
      <LearnTerm className="mt-1" id="top_holders">
        <Text className="shrink font-titulo-semi text-base text-tinta">{t.carteras.topTitle}</Text>
      </LearnTerm>
      <GeckoTip mood="think" text={t.gecko.holders} title={t.gecko.holdersTitle} />
      {nativo ? (
        <View className="gap-1 rounded-xl border border-dato-borde bg-dato-suave p-3">
          <Text className="font-texto text-[12.5px] leading-[18px] text-tinta" maxFontSizeMultiplier={1.3}>
            {t.carteras.nativeHoldersNote}
          </Text>
          <LearnHow className="self-start px-0" id="wrapped_token" label={t.carteras.nativeHoldersLesson} />
        </View>
      ) : null}
      {mayores.length === 0 ? (
        <Text className="font-texto text-xs text-tinta-suave">{t.carteras.noHolders}</Text>
      ) : (
        <View className="gap-0.5 rounded-2xl border border-linea bg-tarjeta px-2.5 py-1">
          {mayores.map((h, idx) => {
            const tipoCartera = prepararTipoCartera(h.tipo)
            return (
              <View
                className="min-h-[50px] flex-row items-center gap-2 border-b border-linea py-1.5 last:border-b-0"
                key={`${h.direccion ?? 'sin-dir'}-${idx}`}
              >
                <Text className="w-4 text-center font-texto-semi text-xs text-tinta-suave">{idx + 1}</Text>
                <Pressable
                  accessibilityRole="button"
                  className="flex-1 gap-1"
                  onPress={() => (h.direccion ? abrirCartera(h.direccion) : undefined)}
                >
                  <View className="flex-row items-baseline justify-between gap-2">
                    <Text className="font-mono text-xs text-tinta">{shortAddress(h.direccion, 5)}</Text>
                    <Text className="font-texto-fuerte text-sm text-tinta tabular-nums">
                      {formatPct(h.pct, { digits: 2 })}
                    </Text>
                  </View>
                  <View className="h-1.5 overflow-hidden rounded-full bg-tarjeta-alta">
                    <View className="h-full rounded-full bg-linea-fuerte" style={{ width: anchoBarra(h.pct) }} />
                  </View>
                  <View className="flex-row flex-wrap items-center gap-1.5">
                    <Text
                      className="flex-shrink font-texto text-[11px] text-tinta-suave tabular-nums"
                      numberOfLines={1}
                    >
                      {formatUsd(h.valorUsd)}
                      {h.etiqueta ? ` · ${h.etiqueta}` : ''}
                    </Text>
                    {tipoCartera ? (
                      <Pressable
                        accessibilityRole="button"
                        className="rounded-full border border-linea bg-tarjeta-alta px-2 py-0.5"
                        onPress={() => abrirQueEs(h.queEs)}
                      >
                        <Text className="font-texto-semi text-[10px] text-tinta-media">
                          {t.carteras.tipos[tipoCartera]}
                        </Text>
                      </Pressable>
                    ) : null}
                    {mostrarVendiendo(h.vendiendo) ? <MiniPill label={t.carteras.selling} tone="neutral" /> : null}
                  </View>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  className={`min-h-11 min-w-[72px] items-center justify-center rounded-xl border px-2 ${
                    sigue(h.direccion) ? 'border-linea bg-transparent' : 'border-dato-borde bg-dato-suave'
                  }`}
                  disabled={!h.direccion}
                  onPress={() => seguir(h.direccion, h.etiqueta, tipoCartera, 'mayores')}
                >
                  <Text
                    className={`font-texto-semi text-[13px] ${sigue(h.direccion) ? 'text-tinta-suave' : 'text-dato'}`}
                  >
                    {sigue(h.direccion) ? t.carteras.followingBtn : t.carteras.followBtn}
                  </Text>
                </Pressable>
              </View>
            )
          })}
        </View>
      )}
      {avisoUi('mayores')}

      <View className="flex-row gap-2 rounded-xl border border-dashed border-linea-fuerte p-2.5">
        <Info color={mutedColor} size={16} />
        <Text className="flex-1 font-texto text-[11px] leading-4 text-tinta-media">
          {carteras?.nota ?? t.carteras.noteFallback}
        </Text>
      </View>

      <View className="flex-row items-center justify-between gap-2">
        <Text className="font-titulo-semi text-base text-tinta">
          {t.carteras.yourWallets} · {watch.wallets.length}/5
        </Text>
      </View>
      <GeckoTip mood="wink" text={t.gecko.follow} title={t.gecko.followTitle} />
      {watch.wallets.length === 0 ? (
        <Text className="font-texto text-xs text-tinta-suave">{t.carteras.emptyWallets}</Text>
      ) : (
        watch.wallets.map((wal) => (
          <WatchedWalletRow entrada={watch.ultimos[`cartera:${wal.dir}`]} key={wal.dir} wallet={wal} />
        ))
      )}

      <View className="flex-row items-center gap-2">
        <View className="h-12 flex-1 flex-row items-center rounded-xl border border-linea-fuerte bg-tarjeta px-3">
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            className="flex-1 font-texto text-sm text-tinta"
            onChangeText={setWalletDir}
            placeholder={t.watch.walletAddressPlaceholder}
            placeholderTextColor={mutedColor}
            value={walletDir}
          />
        </View>
        <Pressable
          accessibilityLabel={t.search.scanQr}
          accessibilityRole="button"
          className="h-12 w-12 items-center justify-center rounded-xl border border-dato-borde bg-dato-suave"
          onPress={() => setQrOpen(true)}
        >
          <QrCode color={tintColor} size={20} />
        </Pressable>
      </View>
      <DataButton icon="add-outline" label={t.carteras.addBtn} onPress={agregar} />
      <Text className="font-texto text-[11px] text-tinta-suave">{t.carteras.addHint}</Text>
      {feedback ? <Text className="font-texto text-xs text-veredicto-ojo">{feedback}</Text> : null}

      <QrScannerModal
        onClose={() => setQrOpen(false)}
        onScanned={(parsed) => {
          setWalletDir(parsed.address ?? parsed.query)
        }}
        visible={qrOpen}
      />
      <QueMideSheet data={queEs} onClose={() => setQueEs(null)} />
    </View>
  )
}

/** Right under the tapped Follow: where the wallet went (with links), the pool lesson for an LP, or why not saved. */
function AvisoSeguir({
  aviso,
  onWallets,
  onWatch,
}: {
  aviso: ReturnType<typeof avisoAlSeguir>
  onWallets: () => void
  onWatch: () => void
}) {
  const { t } = useI18n()
  if (aviso.tono === 'error')
    return (
      <Text accessibilityLiveRegion="polite" className="font-texto text-xs text-veredicto-ojo">
        {aviso.clave === 'limitMaxWallets' ? t.watch.limitMaxWallets : t.watch.invalidAddress}
      </Text>
    )
  return (
    <View
      accessibilityLiveRegion="polite"
      className="gap-2 rounded-xl border border-veredicto-ok bg-veredicto-ok-suave p-3"
    >
      <Text className="font-texto-semi text-[12.5px] leading-[18px] text-tinta" maxFontSizeMultiplier={1.3}>
        {t.carteras.followSaved}
      </Text>
      {aviso.lp ? (
        <View className="gap-1">
          <Text className="font-texto text-[12px] leading-[17px] text-tinta-media" maxFontSizeMultiplier={1.3}>
            {t.carteras.lpFollowNote}
          </Text>
          <LearnHow className="self-start px-0" id="liquidity_pool" label={t.carteras.lpLesson} />
        </View>
      ) : null}
      <View className="flex-row flex-wrap gap-2">
        <Pressable
          accessibilityRole="button"
          className="min-h-10 justify-center rounded-full border border-dato-borde bg-dato-suave px-3.5"
          onPress={onWatch}
        >
          <Text className="font-texto-semi text-[12.5px] text-dato" maxFontSizeMultiplier={1.3}>
            {t.carteras.openWatch}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          className="min-h-10 justify-center rounded-full border border-dato-borde bg-dato-suave px-3.5"
          onPress={onWallets}
        >
          <Text className="font-texto-semi text-[12.5px] text-dato" maxFontSizeMultiplier={1.3}>
            {t.carteras.openWallets}
          </Text>
        </Pressable>
      </View>
    </View>
  )
}
