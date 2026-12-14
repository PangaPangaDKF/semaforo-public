import { AppIcon } from '@/features/semaforo/ui/app-icon'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Input } from 'heroui-native/input'
import { useState } from 'react'
import { Text, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { semaforoApi, type VenderCotizarResponse } from '@/features/semaforo/data-access/api'
import { fetchMintDecimalsOnMainnet, signAndSendUnsignedSwapTx } from '@/features/semaforo/data-access/solana-actions'
import { describeAppError } from '@/features/semaforo/ui/api-error-banner'
import { DataButton, SignatureButton } from '@/features/semaforo/ui/app-buttons'
import { BrandHairline } from '@/features/semaforo/ui/brand-header'
import { ConfirmSignSheet } from '@/features/semaforo/ui/confirm-sign-sheet'
import { TokenAvatar } from '@/features/semaforo/ui/token-avatar'
import { hasTooManyDecimals, shortAddress, toRawTokenAmount } from '@/features/semaforo/util/formatters'
import { formatCantidad, formatImpacto, nivelImpacto } from '@/features/semaforo/util/presentacion'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useAuroraVariante } from '@/features/shell/data-access/use-aurora-variante'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { GeckoMascot } from '@/features/tour/gecko-mascot'
import { TourTarget } from '@/features/tour/tour-target'
import { GeckoPose } from '@/features/tour/gecko-pose'
import { useI18n } from '@/i18n'
import { LearnHow, LearnTerm } from '@/features/glossary/learn-term'

const PLACEHOLDER_DEVNET_DIRECCION = '11111111111111111111111111111111'

export function SemaforoSellScreen({ mint, symbol }: { mint: string; symbol?: string }) {
  useAuroraVariante(7)
  const { t } = useI18n()
  const { tintColor } = useTheme()
  const wallet = useMobileWallet()
  const queryClient = useQueryClient()
  const { client, cluster, clusters } = useAppCluster()

  const [amount, setAmount] = useState('10')
  const [quote, setQuote] = useState<VenderCotizarResponse | null>(null)
  const [isQuoting, setIsQuoting] = useState(false)
  const [isSigning, setIsSigning] = useState(false)
  const [txSignature, setTxSignature] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const isMainnet = cluster.id === 'solana:mainnet'
  const clusterName = isMainnet ? 'mainnet' : 'devnet'
  const mainnetRpcUrl = clusters.find((c) => c.id === 'solana:mainnet')?.url || undefined

  const decimalsQuery = useQuery({
    enabled: mint.trim().length > 0,
    queryFn: () => fetchMintDecimalsOnMainnet(mint, mainnetRpcUrl),
    queryKey: ['semaforo-mint-decimals', mint.trim(), mainnetRpcUrl ?? 'default'],
    retry: 1,
    staleTime: 30 * 60_000,
  })

  async function handleGetQuote() {
    setFeedback(null)
    setTxSignature(null)

    let mintDecimals = decimalsQuery.data
    if (mintDecimals === undefined) {
      setIsQuoting(true)
      try {
        mintDecimals = await queryClient.fetchQuery({
          queryFn: () => fetchMintDecimalsOnMainnet(mint, mainnetRpcUrl),
          queryKey: ['semaforo-mint-decimals', mint.trim(), mainnetRpcUrl ?? 'default'],
          staleTime: 30 * 60_000,
        })
      } catch (err) {
        setIsQuoting(false)
        setFeedback(describeAppError(err, t.errors))
        return
      }
    }

    if (hasTooManyDecimals(amount, mintDecimals)) {
      setIsQuoting(false)
      setFeedback(t.sell.tooManyDecimals)
      return
    }

    const rawAmount = toRawTokenAmount(amount, mintDecimals)
    if (!rawAmount) {
      setIsQuoting(false)
      setFeedback(t.sell.invalidAmount)
      return
    }

    let userAddress = wallet.account?.address.toString() ?? ''
    if (!userAddress) {
      if (isMainnet) {
        try {
          const acct = await wallet.connect()
          userAddress = acct.address.toString()
        } catch (err) {
          setIsQuoting(false)
          setFeedback(describeAppError(err, t.errors))
          return
        }
      } else {
        userAddress = PLACEHOLDER_DEVNET_DIRECCION
      }
    }

    setIsQuoting(true)
    try {
      const res = await semaforoApi.venderCotizar({
        cantidad: rawAmount,
        cluster: clusterName,
        direccion: userAddress,
        mint: mint.trim(),
      })
      setQuote(res)
    } catch (err) {
      setFeedback(describeAppError(err, t.errors))
    } finally {
      setIsQuoting(false)
    }
  }

  async function handleSignSwap() {
    if (!quote || !isMainnet || quote.simulacion || !quote.tx) return
    setIsSigning(true)
    setFeedback(null)
    try {
      const sig = await signAndSendUnsignedSwapTx({
        client,
        clusterId: cluster.id,
        txBase64: quote.tx,
        wallet,
      })
      setTxSignature(sig)
    } catch (err) {
      setFeedback(describeAppError(err, t.errors))
    } finally {
      setIsSigning(false)
      setConfirmOpen(false)
    }
  }

  const routeDisplay = Array.isArray(quote?.cotizacion?.ruta)
    ? quote.cotizacion.ruta.join(' → ')
    : quote?.cotizacion?.ruta
      ? String(quote.cotizacion.ruta)
      : 'Jupiter'

  const salidaTexto = formatCantidad(quote?.cotizacion?.salidaUsdc, 4)
  const impactoTexto = formatImpacto(quote?.cotizacion?.impactoPct ?? 0)
  const impactoNivel = nivelImpacto(quote?.cotizacion?.impactoPct)

  const canSign = Boolean(quote) && isMainnet && !quote?.simulacion && Boolean(quote?.tx)

  return (
    <ShellUiPage>
      <BrandHairline />

      <TourTarget className="gap-2 rounded-2xl border border-firma bg-firma-suave p-4" id="sell-quote-area">
        <View className="flex-row items-center gap-2">
          <GeckoPose pose="signer" size={46} />
          <Text className="flex-1 font-cuerpo-semi text-sm leading-5 text-tinta">{t.sell.neverAloneBanner}</Text>
        </View>
        <LearnHow className="self-start" id="feature_prepare_sale" />
      </TourTarget>

      <View className="gap-4 rounded-2xl border border-linea bg-tarjeta p-4">
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-1 gap-0.5">
            <Text className="font-cuerpo text-xs text-tinta-suave">{t.sell.mintLabel}</Text>
            <Text className="font-mono text-sm text-tinta" numberOfLines={1}>
              {symbol ? `${symbol} · ` : ''}
              {shortAddress(mint, 6)}
            </Text>
          </View>
          <View className="rounded-full bg-tarjeta-alta px-2 py-1">
            <Text className="font-cuerpo-semi text-[10px] text-tinta-media">{cluster.label}</Text>
          </View>
        </View>

        <View className="gap-1.5">
          <Text className="font-cuerpo text-sm text-tinta-media">{t.sell.amountLabel}</Text>
          <Input
            keyboardType="decimal-pad"
            onChangeText={(val) => {
              setAmount(val)
              setQuote(null)
            }}
            placeholder={t.sell.amountPlaceholder}
            value={amount}
          />
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="font-cuerpo text-xs text-tinta-suave">{t.sell.decimalsLabel}</Text>
          <Text className="font-cuerpo-semi text-xs text-tinta-media">
            {decimalsQuery.data !== undefined
              ? `${decimalsQuery.data}`
              : decimalsQuery.isLoading
                ? t.sell.decimalsLoading
                : '—'}
          </Text>
        </View>

        <DataButton
          icon="search-outline"
          label={isQuoting ? t.sell.quotingBtn : t.sell.getQuoteBtn}
          onPress={() => void handleGetQuote()}
        />

        {feedback ? <Text className="font-cuerpo text-xs text-veredicto-salir">{feedback}</Text> : null}
      </View>

      {quote ? (
        <View className="gap-3 rounded-2xl border border-linea bg-tarjeta p-4">
          <View className="flex-row items-center gap-2">
            <TokenAvatar size={32} symbol={symbol ?? 'SPL'} />
            <Text className="flex-1 font-texto-fuerte text-base text-tinta">{t.sell.quoteTitle}</Text>
          </View>

          {/* flex-wrap + shrink-0 (owner photo 2026-12-14): with big fonts the label wraps, the number never clips. */}
          <View className="flex-row flex-wrap items-center justify-between gap-x-3 border-b border-linea pb-2">
            <Text className="min-w-0 flex-1 font-cuerpo text-sm text-tinta-suave">{t.sell.estimatedOut}</Text>
            <Text
              className="shrink-0 font-titulo text-lg text-veredicto-ok tabular-nums"
              maxFontSizeMultiplier={1.3}
              numberOfLines={1}
            >
              {salidaTexto} USDC
            </Text>
          </View>

          <View className="flex-row flex-wrap items-center justify-between gap-x-3 border-b border-linea pb-2">
            <LearnTerm className="min-w-0 flex-1" id="slippage">
              <Text className="shrink font-cuerpo text-sm text-tinta-suave">{t.sell.priceImpact}</Text>
            </LearnTerm>
            <Text
              className={`shrink-0 font-cuerpo-semi text-sm tabular-nums ${impactoNivel === 'rojo' ? 'text-veredicto-salir' : impactoNivel === 'amarillo' ? 'text-veredicto-ojo' : 'text-tinta'}`}
              maxFontSizeMultiplier={1.3}
              numberOfLines={1}
            >
              {impactoTexto}
            </Text>
          </View>

          {impactoNivel ? (
            <View
              className={`flex-row gap-3 rounded-2xl border p-3 ${impactoNivel === 'rojo' ? 'border-veredicto-salir bg-veredicto-salir-suave' : 'border-veredicto-ojo bg-veredicto-ojo-suave'}`}
            >
              <GeckoMascot
                mood={impactoNivel === 'rojo' ? 'alert' : 'happy'}
                size={40}
                still
                tone={impactoNivel === 'rojo' ? 'salir' : 'ojo'}
              />
              <View className="min-w-0 flex-1 gap-1">
                <Text className="font-cuerpo-semi text-sm text-tinta">
                  {impactoNivel === 'rojo' ? t.sell.impactHighTitle : t.sell.impactMidTitle}
                </Text>
                <Text className="font-cuerpo text-xs leading-5 text-tinta-media">
                  {(impactoNivel === 'rojo' ? t.sell.impactHigh : t.sell.impactMid).replace(
                    '{n}',
                    impactoTexto.replace('%', ''),
                  )}
                </Text>
              </View>
            </View>
          ) : null}

          <View className="flex-row items-center justify-between gap-3">
            <Text className="font-cuerpo text-sm text-tinta-suave">{t.sell.routeLabel}</Text>
            <Text className="flex-1 text-right font-cuerpo text-xs text-tinta-media" numberOfLines={1}>
              {routeDisplay}
            </Text>
          </View>

          {quote.simulacion || !isMainnet || !quote.tx ? (
            <View className="gap-2 rounded-2xl border border-veredicto-ojo bg-veredicto-ojo-suave p-3">
              <View className="flex-row items-center gap-2">
                <AppIcon color={tintColor} name="information-circle" size={18} />
                <Text className="flex-1 font-cuerpo-semi text-sm text-tinta">{t.sell.devnetSimBadge}</Text>
              </View>
              <Text className="font-cuerpo text-xs leading-5 text-tinta-media">
                {quote.texto || t.sell.devnetSimDefault}
              </Text>
            </View>
          ) : (
            <SignatureButton
              icon="swap-horizontal-outline"
              label={t.sell.signSwapBtn}
              onPress={() => setConfirmOpen(true)}
            />
          )}

          {txSignature ? (
            <View className="gap-1 rounded-xl bg-veredicto-ok-suave p-3">
              <View className="flex-row items-center gap-2">
                <AppIcon color={tintColor} name="checkmark-circle" size={18} />
                <Text className="font-cuerpo-semi text-xs text-veredicto-ok">{t.sell.swapSentTitle}</Text>
              </View>
              <Text className="font-mono text-xs text-tinta-media" numberOfLines={1}>
                {txSignature}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <ConfirmSignSheet
        body={`${t.sell.confirmBody} ${t.common.neverAlone}`}
        busy={isSigning}
        confirmLabel={t.sell.confirmSignBtn}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void handleSignSwap()}
        rows={[
          { label: t.sell.amountLabel, value: amount },
          { label: t.sell.estimatedOut, value: `${salidaTexto} USDC` },
          { label: t.sell.priceImpact, value: impactoTexto },
          { label: t.sell.routeLabel, value: routeDisplay },
          { label: t.sell.networkFee, value: t.rules.networkFeeHint },
          { label: t.sell.quoteSource, value: 'Jupiter · Solana' },
          { label: t.sell.mintLabel, mono: true, value: shortAddress(mint, 6) },
        ]}
        title={t.sell.confirmTitle}
        visible={confirmOpen && canSign}
      />
    </ShellUiPage>
  )
}
