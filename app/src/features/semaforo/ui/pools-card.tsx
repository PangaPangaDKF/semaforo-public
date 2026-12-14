import { CaretDown, CaretUp } from 'phosphor-react-native'
import { useState } from 'react'
import { Alert, Linking, Pressable, Text, View } from 'react-native'

import type { ProyectoPools } from '@/features/semaforo/data-access/api'
import { LearnTerm } from '@/features/glossary/learn-term'
import { leccion } from '@/features/glossary/glossary-data'
import { usdCompacto } from '@/features/semaforo/util/presentacion'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

const MAX_FONT = 1.3

/**
 * «Where it trades» (contract v9, Gemini «Solana Token Professor» 2026-12-14): the top pools by CREDIBLE liquidity
 * (web/core/pools.mjs), each one's share, the slippage tier of the best pool with a plain-words $500 example, and the
 * Professor explainer. Pools with impossible numbers are shown struck out as «Not counted». Education only.
 */
export function PoolsCard({ pools }: { pools: ProyectoPools | null | undefined }) {
  const { t } = useI18n()
  const { mutedColor } = useTheme()
  const [abierto, setAbierto] = useState(false)
  if (!pools) return null
  const nivel = pools.slippage.nivel
  const guias = [
    { label: t.pools.learnMorePools, url: leccion('liquidity_pool')?.url },
    { label: t.pools.learnMoreSlippage, url: leccion('slippage')?.url },
    { label: t.pools.learnMoreConcentrated, url: leccion('concentrated_liquidity')?.url },
  ].filter((g): g is { label: string; url: string } => typeof g.url === 'string')

  function abrir(url: string) {
    Alert.alert(t.research.openTitle, t.research.openBody, [
      { style: 'cancel', text: t.research.cancelBtn },
      { onPress: () => void Linking.openURL(url).catch(() => {}), text: t.research.openBtn },
    ])
  }

  return (
    <View className="gap-3 rounded-2xl bg-tarjeta p-4">
      <View className="gap-0.5">
        <LearnTerm id="liquidity_pool">
          <Text className="font-titulo-semi text-base text-tinta" maxFontSizeMultiplier={MAX_FONT}>
            {t.pools.title}
          </Text>
        </LearnTerm>
        <Text className="font-texto text-[12.5px] text-tinta-suave" maxFontSizeMultiplier={MAX_FONT}>
          {t.pools.subtitle}
        </Text>
      </View>

      <View
        className={`gap-1.5 rounded-xl border p-3 ${nivel === 'rojo' ? 'border-veredicto-salir bg-veredicto-salir-suave' : nivel === 'amarillo' ? 'border-veredicto-ojo bg-veredicto-ojo-suave' : 'border-linea bg-tarjeta-alta'}`}
      >
        <View className="flex-row flex-wrap items-center gap-2">
          <LearnTerm id="slippage">
            <Text className="font-texto-semi text-[13px] text-tinta" maxFontSizeMultiplier={MAX_FONT}>
              {t.pools.slippageTitle}
            </Text>
          </LearnTerm>
          <View
            className={`h-2.5 w-2.5 rounded-full ${nivel === 'rojo' ? 'bg-veredicto-salir' : nivel === 'amarillo' ? 'bg-veredicto-ojo' : nivel === 'verde' ? 'bg-veredicto-ok' : 'bg-veredicto-gris'}`}
          />
          <Text className="font-texto-semi text-[12px] text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
            {t.pools.tier[nivel]}
          </Text>
        </View>
        <Text className="font-texto text-[13px] leading-[19px] text-tinta" maxFontSizeMultiplier={MAX_FONT}>
          {pools.slippage.nota}
        </Text>
        {pools.reparto ? (
          <Text className="font-texto text-[12.5px] leading-[18px] text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
            {pools.reparto}
          </Text>
        ) : null}
      </View>

      {pools.lista.length === 0 ? (
        <Text className="font-texto text-[13px] text-tinta-suave" maxFontSizeMultiplier={MAX_FONT}>
          {t.pools.noPools}
        </Text>
      ) : (
        pools.lista.map((p, i) => {
          const reserva = usdCompacto(p.reservaUsd)
          const vol = usdCompacto(p.volumen24hUsd)
          return (
            <View
              className={`gap-1 ${i < pools.lista.length - 1 ? 'border-b border-linea pb-2.5' : ''}`}
              key={p.direccion ?? `${p.par}-${i}`}
            >
              <View className="flex-row flex-wrap items-baseline justify-between gap-x-2">
                <Text
                  className={`min-w-0 shrink font-texto-semi text-[14px] text-tinta ${p.sospecha ? 'line-through' : ''}`}
                  maxFontSizeMultiplier={MAX_FONT}
                  numberOfLines={1}
                >
                  {[p.dex, p.par].filter(Boolean).join(' · ')}
                </Text>
                {reserva ? (
                  <Text
                    className="shrink-0 font-texto-semi text-[14px] text-tinta tabular-nums"
                    maxFontSizeMultiplier={MAX_FONT}
                  >
                    {reserva}
                  </Text>
                ) : null}
              </View>
              {p.sospecha ? (
                <Text
                  className="font-texto text-[12px] leading-[17px] text-veredicto-salir"
                  maxFontSizeMultiplier={MAX_FONT}
                >
                  {t.pools.suspicious}: {p.sospechaTexto}
                </Text>
              ) : (
                <>
                  {typeof p.partePct === 'number' ? (
                    <View className="h-1.5 overflow-hidden rounded-full bg-tarjeta-alta">
                      <View className="h-full rounded-full bg-dato" style={{ width: `${Math.max(2, p.partePct)}%` }} />
                    </View>
                  ) : null}
                  <Text
                    className="font-texto text-[11.5px] text-tinta-suave tabular-nums"
                    maxFontSizeMultiplier={MAX_FONT}
                  >
                    {[
                      typeof p.partePct === 'number' ? t.pools.share.replace('{n}', String(p.partePct)) : null,
                      vol ? `${t.pools.volume} ${vol}` : null,
                      typeof p.compras24h === 'number' && typeof p.ventas24h === 'number'
                        ? t.pools.buysSells.replace('{b}', String(p.compras24h)).replace('{s}', String(p.ventas24h))
                        : null,
                      typeof p.edadDias === 'number'
                        ? (p.edadMinima ? t.pools.ageMin : t.pools.age).replace('{n}', String(p.edadDias))
                        : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                </>
              )}
            </View>
          )
        })
      )}

      {pools.sospechosos > 0 ? (
        <Text className="font-texto text-[12px] text-tinta-suave" maxFontSizeMultiplier={MAX_FONT}>
          {pools.sospechosos === 1
            ? t.pools.suspiciousCountOne
            : t.pools.suspiciousCount.replace('{n}', String(pools.sospechosos))}
        </Text>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
        className="min-h-11 flex-row items-center justify-between gap-2 rounded-xl border border-dato-borde bg-dato-suave px-3 py-2"
        onPress={() => setAbierto((v) => !v)}
      >
        <Text className="min-w-0 flex-1 font-texto-semi text-[13.5px] text-dato" maxFontSizeMultiplier={MAX_FONT}>
          {t.pools.learnToggle}
        </Text>
        {abierto ? <CaretUp color={mutedColor} size={16} /> : <CaretDown color={mutedColor} size={16} />}
      </Pressable>
      {abierto ? (
        <View className="gap-2">
          <Text className="font-texto text-[13.5px] leading-5 text-tinta" maxFontSizeMultiplier={MAX_FONT}>
            {t.pools.learnPool}
          </Text>
          <Text className="font-texto text-[13.5px] leading-5 text-tinta" maxFontSizeMultiplier={MAX_FONT}>
            {t.pools.learnWhyDeeper}
          </Text>
          <Text className="font-texto text-[13.5px] leading-5 text-tinta" maxFontSizeMultiplier={MAX_FONT}>
            {t.pools.learnSlippage}
          </Text>
          <LearnTerm className="self-start" id="concentrated_liquidity">
            <Text
              className="shrink font-texto text-[12px] leading-[17px] text-tinta-suave"
              maxFontSizeMultiplier={MAX_FONT}
            >
              {t.pools.learnEstimate}
            </Text>
          </LearnTerm>
          {guias.map((g) => (
            <Pressable
              accessibilityRole="link"
              className="min-h-10 justify-center"
              key={g.url}
              onPress={() => abrir(g.url)}
            >
              <Text className="font-texto-semi text-[13px] text-dato underline" maxFontSizeMultiplier={MAX_FONT}>
                {g.label} ↗
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  )
}
