import { useQuery } from '@tanstack/react-query'
import { CheckCircle, MinusCircle, XCircle } from 'phosphor-react-native'
import type { ReactNode } from 'react'
import { ActivityIndicator, Alert, Linking, Pressable, Text, View } from 'react-native'

import { entradaPorId, type GeckoKbEntry } from '@/features/assistant/gecko-kb'
import { LearnTerm } from '@/features/glossary/learn-term'
import { GeckoPose, type GeckoPoseName } from '@/features/tour/gecko-pose'
import { semaforoApi, type InvestigarArticulo, type InvestigarCadena } from '@/features/semaforo/data-access/api'
import { useSemaforoRules } from '@/features/semaforo/data-access/semaforo-store'
import { resolveApiPerfil } from '@/features/semaforo/util/rules'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

const MAX_FONT = 1.3

/**
 * The Gecko research agent on the phone (contract v9, owner 2026-12-14: «¿dónde está la parte agéntica?»). The
 * server reads the coin page, Coingecko news and guides, finds the official X account and plans what to learn; this
 * panel shows each step it took, then the findings. Every outside link opens only after a caution prompt.
 */
export function GeckoResearch({ mint, onAsk }: { mint: string; onAsk: (entrada: GeckoKbEntry) => void }) {
  const { lang, t } = useI18n()
  const { mutedColor, tintColor } = useTheme()
  const { rules } = useSemaforoRules()
  const perfil = resolveApiPerfil(rules.selectedProfile, rules.customNumbers)
  const l = lang === 'es' ? 'es' : 'en'

  const q = useQuery({
    queryFn: () => semaforoApi.investigar({ lang, mint, perfil }),
    queryKey: ['gecko-investigar', mint, JSON.stringify(perfil), lang],
    retry: 0,
    staleTime: 10 * 60_000,
  })

  function abrir(url: string) {
    Alert.alert(t.research.openTitle, t.research.openBody, [
      { style: 'cancel', text: t.research.cancelBtn },
      { onPress: () => void Linking.openURL(url).catch(() => {}), text: t.research.openBtn },
    ])
  }

  if (q.isPending) {
    return (
      <View className="gap-2 rounded-2xl border border-dato-borde bg-dato-suave p-3">
        <View className="flex-row items-center gap-2">
          <GeckoPose pose="researcher" size={40} />
          <ActivityIndicator color={tintColor} size="small" />
          <Text className="font-texto-semi text-sm text-tinta" maxFontSizeMultiplier={MAX_FONT}>
            {t.research.working}
          </Text>
        </View>
        {[t.research.plan1, t.research.planChain, t.research.plan2, t.research.plan3, t.research.plan4].map((p) => (
          <Text className="pl-7 font-texto text-[13px] text-tinta-media" key={p} maxFontSizeMultiplier={MAX_FONT}>
            {p}
          </Text>
        ))}
      </View>
    )
  }

  if (q.isError || !q.data) {
    return (
      <View className="gap-2 rounded-2xl border border-veredicto-ojo bg-veredicto-ojo-suave p-3">
        <Text className="font-texto text-[13px] text-tinta" maxFontSizeMultiplier={MAX_FONT}>
          {t.research.failed}
        </Text>
        <Pressable
          accessibilityRole="button"
          className="min-h-10 items-center justify-center self-start rounded-xl border border-linea-fuerte bg-tarjeta px-3"
          onPress={() => void q.refetch()}
        >
          <Text className="font-texto-semi text-sm text-tinta">{t.research.retry}</Text>
        </Pressable>
      </View>
    )
  }

  const d = q.data
  const h = d.historia
  const aprender = d.aprender.map((id) => entradaPorId(id)).filter((e): e is GeckoKbEntry => e !== null)

  return (
    <View className="gap-3">
      <Bloque pose="researcher" titulo={t.research.stepsTitle}>
        {d.pasos.map((p) => (
          <View className="flex-row gap-2" key={p.id}>
            {p.estado === 'ok' ? (
              <CheckCircle color={tintColor} size={17} weight="fill" />
            ) : p.estado === 'vacio' ? (
              <MinusCircle color={mutedColor} size={17} />
            ) : (
              <XCircle color={mutedColor} size={17} />
            )}
            <Text
              className="min-w-0 flex-1 font-texto text-[13px] leading-[19px] text-tinta"
              maxFontSizeMultiplier={MAX_FONT}
            >
              {p.texto}
            </Text>
          </View>
        ))}
      </Bloque>

      {d.cadena ? <BloqueCadena cadena={d.cadena} /> : null}

      {h && (h.descripcion || h.categorias.length > 0 || h.maximoFecha) ? (
        <Bloque titulo={t.research.storyTitle}>
          {h.descripcion ? (
            <Text className="font-texto text-[13.5px] leading-5 text-tinta" maxFontSizeMultiplier={MAX_FONT}>
              {h.descripcion}
            </Text>
          ) : null}
          {h.categorias.length > 0 ? (
            <View className="flex-row flex-wrap gap-1.5">
              {h.categorias.map((c) => (
                <View className="rounded-full border border-linea bg-tarjeta px-2.5 py-1" key={c}>
                  <Text className="font-texto text-[11.5px] text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
                    {c}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
          {h.maximoFecha ? (
            <Text className="font-texto text-[12.5px] text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
              {t.research.athDate}: {h.maximoFecha}
              {typeof h.desdeMaximoPct === 'number'
                ? ` · ${t.research.fromAth.replace('{n}', String(h.desdeMaximoPct))}`
                : ''}
            </Text>
          ) : null}
          {typeof h.seguidores === 'number' ? (
            <Text className="font-texto text-[12.5px] text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
              {t.research.watchers.replace('{n}', h.seguidores.toLocaleString('en-US'))}
            </Text>
          ) : null}
        </Bloque>
      ) : null}

      {d.noticias.length > 0 ? (
        <Bloque titulo={t.research.newsTitle}>
          {d.noticias.map((a) => (
            <Articulo
              a={a}
              etiqueta={a.sobreEste ? t.research.aboutThis : t.research.mentions}
              key={a.url}
              onPress={() => abrir(a.url)}
            />
          ))}
        </Bloque>
      ) : null}

      {d.guias.length > 0 ? (
        <Bloque titulo={t.research.guidesTitle}>
          {d.guias.map((a) => (
            <Articulo a={a} etiqueta={null} key={a.url} onPress={() => abrir(a.url)} />
          ))}
        </Bloque>
      ) : null}

      {d.x.length > 0 ? (
        <Bloque titulo={t.research.xTitle}>
          <View className="flex-row flex-wrap gap-1.5">
            {d.x.map((x) => (
              <Pressable
                accessibilityRole="link"
                className="min-h-9 justify-center rounded-xl border border-linea-fuerte bg-tarjeta px-3"
                key={x.id}
                onPress={() => abrir(x.url)}
              >
                <Text className="font-texto-semi text-xs text-tinta" maxFontSizeMultiplier={MAX_FONT}>
                  {x.etiqueta} ↗
                </Text>
              </Pressable>
            ))}
          </View>
        </Bloque>
      ) : null}

      {d.verificar && d.verificar.length > 0 ? (
        <Bloque titulo={t.research.verifyTitle}>
          <View className="flex-row flex-wrap gap-1.5">
            {d.verificar.map((v) => (
              <Pressable
                accessibilityRole="link"
                className="min-h-9 justify-center rounded-xl border border-linea-fuerte bg-tarjeta px-3"
                key={v.id}
                onPress={() => abrir(v.url)}
              >
                <Text className="font-texto-semi text-xs text-tinta" maxFontSizeMultiplier={MAX_FONT}>
                  {v.etiqueta} ↗
                </Text>
              </Pressable>
            ))}
          </View>
        </Bloque>
      ) : null}

      {aprender.length > 0 ? (
        <Bloque titulo={t.research.learnTitle}>
          <View className="flex-row flex-wrap gap-1.5">
            {aprender.map((e) => (
              <Pressable
                accessibilityRole="button"
                className="min-h-9 justify-center rounded-full border border-dato-borde bg-dato-suave px-3"
                key={e.id}
                onPress={() => onAsk(e)}
              >
                <Text className="font-texto-semi text-xs text-dato" maxFontSizeMultiplier={MAX_FONT}>
                  {e.q[l]}
                </Text>
              </Pressable>
            ))}
          </View>
        </Bloque>
      ) : null}

      {d.consejos.length > 0 ? (
        <Bloque titulo={t.research.tipsTitle}>
          {d.consejos.map((c) => (
            <Text className="font-texto text-[13px] leading-[19px] text-tinta" key={c} maxFontSizeMultiplier={MAX_FONT}>
              • {c}
            </Text>
          ))}
        </Bloque>
      ) : null}

      <Text className="font-texto text-[10.5px] text-tinta-suave" maxFontSizeMultiplier={1.2}>
        {t.research.source}
      </Text>
    </View>
  )
}

const RIESGO_CLASES = {
  alto: { chip: 'bg-veredicto-salir-suave', word: 'text-veredicto-salir' },
  info: { chip: 'bg-veredicto-gris-suave', word: 'text-veredicto-gris' },
  medio: { chip: 'bg-veredicto-ojo-suave', word: 'text-veredicto-ojo' },
} as const

/** Contract v10: what the Gecko read on the Solana chain itself (word + colour, never colour alone). */
function BloqueCadena({ cadena }: { cadena: InvestigarCadena }) {
  const { t } = useI18n()
  const programa =
    cadena.programa === 'token2022'
      ? t.research.program2022
      : cadena.programa === 'spl'
        ? t.research.programSpl
        : t.research.programOther
  const acuerdo = (c: 'coincide' | 'difiere' | 'sin-dato') =>
    c === 'coincide' ? t.research.cgAgrees : c === 'difiere' ? t.research.cgDiffers : t.research.cgUnknown
  const fila = (etiqueta: string, valor: string, nota: string | null, alerta: boolean) => (
    <View className="flex-row flex-wrap items-baseline justify-between gap-x-2" key={etiqueta}>
      <Text className="min-w-0 flex-1 font-texto text-[13px] text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
        {etiqueta}
      </Text>
      <Text
        className={`shrink-0 font-texto-semi text-[13px] ${alerta ? 'text-veredicto-ojo' : 'text-tinta'}`}
        maxFontSizeMultiplier={MAX_FONT}
      >
        {valor}
        {nota ? <Text className="font-texto text-[11.5px] text-tinta-suave"> · {nota}</Text> : null}
      </Text>
    </View>
  )
  return (
    <View className="gap-2 rounded-2xl border border-linea bg-tarjeta p-3">
      <LearnTerm id="token_2022">
        <Text className="font-titulo-semi text-[15px] text-tinta" maxFontSizeMultiplier={MAX_FONT}>
          {t.research.chainTitle}
        </Text>
      </LearnTerm>
      <Text className="font-texto text-[11.5px] text-tinta-suave" maxFontSizeMultiplier={MAX_FONT}>
        {t.research.chainHint}
      </Text>
      {fila(t.research.program, programa, null, false)}
      {fila(
        t.research.mintAuth,
        cadena.mintAuthority ? t.research.active : t.research.revoked,
        acuerdo(cadena.coincide.mint),
        cadena.mintAuthority || cadena.coincide.mint === 'difiere',
      )}
      {fila(
        t.research.freezeAuth,
        cadena.freezeAuthority ? t.research.active : t.research.revoked,
        acuerdo(cadena.coincide.freeze),
        cadena.freezeAuthority || cadena.coincide.freeze === 'difiere',
      )}
      {cadena.extensiones.length === 0 ? (
        <Text className="font-texto text-[13px] text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
          {t.research.noRiskyPowers}
        </Text>
      ) : (
        cadena.extensiones.map((e) => (
          <View className="flex-row items-start gap-2" key={e.id}>
            <View className={`mt-0.5 rounded-full px-2 py-0.5 ${RIESGO_CLASES[e.riesgo].chip}`}>
              <Text
                className={`font-texto-semi text-[10.5px] ${RIESGO_CLASES[e.riesgo].word}`}
                maxFontSizeMultiplier={MAX_FONT}
              >
                {e.riesgo === 'alto'
                  ? t.research.riskHigh
                  : e.riesgo === 'medio'
                    ? t.research.riskMid
                    : t.research.riskInfo}
              </Text>
            </View>
            <Text
              className="min-w-0 flex-1 font-texto text-[13px] leading-[18px] text-tinta"
              maxFontSizeMultiplier={MAX_FONT}
            >
              {e.texto}
            </Text>
          </View>
        ))
      )}
    </View>
  )
}

function Bloque({ children, pose, titulo }: { children: ReactNode; pose?: GeckoPoseName; titulo: string }) {
  return (
    <View className="gap-2 rounded-2xl border border-linea bg-tarjeta p-3">
      <View className="flex-row items-center gap-2">
        <Text className="min-w-0 flex-1 font-titulo-semi text-[15px] text-tinta" maxFontSizeMultiplier={MAX_FONT}>
          {titulo}
        </Text>
        {pose ? <GeckoPose pose={pose} size={44} /> : null}
      </View>
      {children}
    </View>
  )
}

function Articulo({ a, etiqueta, onPress }: { a: InvestigarArticulo; etiqueta: string | null; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" className="gap-0.5 border-b border-linea pb-2" onPress={onPress}>
      <Text
        className="font-texto-semi text-[13.5px] leading-[19px] text-tinta"
        maxFontSizeMultiplier={MAX_FONT}
        numberOfLines={3}
      >
        {a.titulo}
      </Text>
      <Text className="font-texto text-[11.5px] text-tinta-suave" maxFontSizeMultiplier={MAX_FONT} numberOfLines={1}>
        {[a.fuente, a.fecha, etiqueta].filter(Boolean).join(' · ')} ↗
      </Text>
    </Pressable>
  )
}
