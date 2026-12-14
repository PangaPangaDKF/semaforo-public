import * as Linking from 'expo-linking'
import { cn } from 'heroui-native/utils'
import { DiscordLogo, Globe, TelegramLogo, XLogo } from 'phosphor-react-native'
import { Alert, Pressable, Text, View } from 'react-native'

import type { ProyectoAlertaRug, ProyectoHistoriaDetalle, ProyectoRed } from '@/features/semaforo/data-access/api'
import { VerdictBadge } from '@/features/semaforo/ui/verdict-badge'
import { formatUsd } from '@/features/semaforo/util/formatters'
import { apilarFila } from '@/features/semaforo/util/presentacion'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { GeckoTip } from '@/features/tour/gecko-tip'
import { useI18n } from '@/i18n'
import { LearnTerm } from '@/features/glossary/learn-term'

const NIVEL_COLOR = { amarillo: 'yellow', gris: 'grey', rojo: 'red' } as const
const MAX_FONT = 1.3

/**
 * Rug-pull / abandoned warning, shown at the top of the token page BEFORE anything else (owner 2026-12-12).
 * It comes from the server (web/core/historia.mjs) and never changes the verdict; no signals = nothing shown.
 */
export function RugWarningBanner({ alerta }: { alerta: ProyectoAlertaRug | null | undefined }) {
  const { t } = useI18n()
  if (!alerta) return null
  const box =
    alerta.nivel === 'rojo'
      ? 'border-veredicto-salir bg-veredicto-salir-suave'
      : alerta.nivel === 'amarillo'
        ? 'border-veredicto-ojo bg-veredicto-ojo-suave'
        : 'border-linea bg-tarjeta'
  const titleColor =
    alerta.nivel === 'rojo' ? 'text-veredicto-salir' : alerta.nivel === 'amarillo' ? 'text-veredicto-ojo' : 'text-tinta'

  return (
    <View accessibilityRole="alert" className={cn('gap-2 rounded-2xl border p-3.5', box)}>
      <View className="flex-row items-center gap-2">
        <VerdictBadge color={NIVEL_COLOR[alerta.nivel]} size="sm" />
        <LearnTerm className="min-w-0 flex-1" id="rugpull">
          <Text className={cn('min-w-0 shrink font-texto-fuerte text-sm', titleColor)}>{alerta.titulo}</Text>
        </LearnTerm>
      </View>
      {alerta.senales.map((s) => (
        <View className="flex-row items-start gap-1.5" key={s.id}>
          <Text className={cn('font-texto-fuerte text-xs', s.fuerte ? 'text-veredicto-salir' : 'text-veredicto-ojo')}>
            {s.fuerte ? '✕' : '!'}
          </Text>
          <Text className="min-w-0 flex-1 font-texto text-[12.5px] leading-[18px] text-tinta">{s.texto}</Text>
        </View>
      ))}
      {alerta.nivel === 'rojo' ? (
        <GeckoTip mood="alert" text={t.history.geckoTip} title={t.history.rugGecko} tone="salir" />
      ) : null}
    </View>
  )
}

const RED_LABEL: Record<ProyectoRed['tipo'], string> = {
  discord: 'Discord',
  telegram: 'Telegram',
  web: 'Web',
  x: 'X (Twitter)',
}

const MESES = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
} as const

/** «2026-02-14» -> «Feb 2026» / «feb 2026» (big fonts cut the full date); anything else is shown as it came. */
export function mesAnio(fecha: string | null | undefined, lang: string): string {
  const m = typeof fecha === 'string' ? /^(\d{4})-(\d{2})/.exec(fecha) : null
  if (!m) return fecha ?? '…'
  const mes = MESES[lang === 'es' ? 'es' : 'en'][Number(m[2]) - 1]
  return mes ? `${mes} ${m[1]}` : (fecha ?? '…')
}

/** Short label for an official link; when two links share a type, the domain or handle tells them apart. */
export function etiquetaRed(red: ProyectoRed, repetido: boolean): string {
  const base = RED_LABEL[red.tipo] ?? RED_LABEL.web
  if (!repetido) return base
  const m = /^[a-z]+:\/\/(?:www\.)?([^/?#]+)(\/[^?#]*)?/i.exec(red.url)
  if (!m) return base
  const ruta = (m[2] ?? '').split('/').filter(Boolean)
  if (red.tipo === 'web') return m[1]
  return ruta.length > 0 ? `${base} @${ruta[ruta.length - 1]}` : `${base} ${m[1]}`
}

function Fila({ label, leccionId, value, warn }: { label: string; leccionId?: string; value: string; warn?: boolean }) {
  const apilada = apilarFila(label, value)
  const etiqueta = (
    <Text
      className="min-w-0 shrink font-texto text-sm text-tinta-media"
      maxFontSizeMultiplier={MAX_FONT}
      numberOfLines={apilada ? undefined : 2}
    >
      {label}
    </Text>
  )
  const valor = (
    <Text
      className={cn(
        'font-texto-semi text-sm tabular-nums',
        apilada ? '' : 'shrink-0',
        warn ? 'text-veredicto-salir' : 'text-tinta',
      )}
      maxFontSizeMultiplier={MAX_FONT}
      numberOfLines={apilada ? 2 : 1}
    >
      {value}
    </Text>
  )
  if (apilada)
    // Wide value: label on top, value below, so no word is ever cut in half.
    return (
      <View className="gap-0.5 border-b border-linea py-1.5 last:border-b-0">
        {leccionId ? (
          <LearnTerm className="self-start" id={leccionId}>
            {etiqueta}
          </LearnTerm>
        ) : (
          etiqueta
        )}
        {valor}
      </View>
    )
  return (
    <View className="flex-row items-center justify-between gap-3 border-b border-linea py-1.5 last:border-b-0">
      {leccionId ? (
        <LearnTerm className="min-w-0 flex-1" id={leccionId}>
          {etiqueta}
        </LearnTerm>
      ) : (
        <View className="min-w-0 flex-1">{etiqueta}</View>
      )}
      {valor}
    </View>
  )
}

/** «Token history» numbers + the story line + official links (opened only after a caution prompt). */
export function TokenHistoryCard({
  alerta,
  detalle,
  redes,
  storyLine,
}: {
  alerta: ProyectoAlertaRug | null | undefined
  detalle: ProyectoHistoriaDetalle | null | undefined
  redes: ProyectoRed[] | null | undefined
  storyLine: string | null
}) {
  const { lang, t } = useI18n()
  const { tintColor } = useTheme()
  const d = detalle
  const links = Array.isArray(redes) ? redes : null
  const porTipo = new Map<string, number>()
  for (const red of links ?? []) porTipo.set(red.tipo, (porTipo.get(red.tipo) ?? 0) + 1)

  function abrir(red: ProyectoRed) {
    Alert.alert(t.history.openTitle, alerta?.nivel === 'rojo' ? t.history.openBodyRug : t.history.openBody, [
      { style: 'cancel', text: t.history.cancelBtn },
      { onPress: () => void Linking.openURL(red.url).catch(() => {}), text: t.history.openBtn },
    ])
  }

  if (!d && !storyLine && !links) return null

  const caida = d?.caidaDesdeMaximoPct
  const dias = d?.diasSinOperar

  return (
    <View className="gap-2 rounded-2xl bg-tarjeta p-4">
      <Text className="font-titulo-semi text-base text-tinta">{t.history.title}</Text>
      {storyLine ? <Text className="font-texto text-sm leading-5 text-tinta-media">{storyLine}</Text> : null}

      {d ? (
        <View>
          <Fila
            label={t.history.fromAth}
            leccionId="ath"
            value={caida != null ? `${caida.toFixed(1)}%` : t.history.unknown}
            warn={caida != null && caida <= -90}
          />
          {d.duenosAntes != null && d.duenosAhora != null ? (
            <Fila
              label={t.history.holders.replace('{date}', mesAnio(d.duenosDesde, lang))}
              value={`${Math.round(d.duenosAntes).toLocaleString('en-US')} → ${Math.round(d.duenosAhora).toLocaleString('en-US')}`}
              warn={d.duenosCambioPct != null && d.duenosCambioPct <= -50}
            />
          ) : null}
          <Fila
            label={t.history.pools}
            value={d.liquidezUsd != null ? formatUsd(d.liquidezUsd) : t.history.unknown}
            warn={d.liquidezUsd != null && d.liquidezUsd < 10_000}
          />
          <Fila
            label={t.history.lastTrade}
            value={
              dias == null
                ? t.history.unknown
                : dias === 0
                  ? t.history.today
                  : t.history.daysAgo.replace('{n}', String(dias))
            }
            warn={dias != null && dias >= 7}
          />
          <Fila
            label={t.history.creatorSold}
            value={
              d.creadorVentas == null
                ? t.history.unknown
                : d.creadorVentas > 0
                  ? t.history.yes.replace('{n}', String(d.creadorVentas))
                  : t.history.no
            }
            warn={d.creadorVentas != null && d.creadorVentas > 0}
          />
        </View>
      ) : null}

      {links ? (
        <View className="gap-1.5 border-t border-linea pt-2">
          <Text className="font-texto-semi text-[11px] uppercase tracking-wider text-tinta-suave">
            {t.history.socialsTitle}
          </Text>
          {links.length === 0 ? (
            <Text className="font-texto text-xs leading-4 text-tinta-suave">{t.history.noSocials}</Text>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {links.map((red) => (
                <Pressable
                  accessibilityRole="link"
                  className="min-h-10 flex-row items-center gap-1.5 rounded-full border border-dato-borde bg-dato-suave px-3.5"
                  key={red.url}
                  onPress={() => abrir(red)}
                >
                  <RedIcon color={tintColor} tipo={red.tipo} />
                  <Text className="font-texto-semi text-[12.5px] text-dato" numberOfLines={1}>
                    {etiquetaRed(red, (porTipo.get(red.tipo) ?? 0) > 1)}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      ) : null}
    </View>
  )
}

function RedIcon({ color, tipo }: { color?: string; tipo: ProyectoRed['tipo'] }) {
  if (tipo === 'x') return <XLogo color={color} size={14} weight="bold" />
  if (tipo === 'telegram') return <TelegramLogo color={color} size={14} />
  if (tipo === 'discord') return <DiscordLogo color={color} size={14} />
  return <Globe color={color} size={14} />
}
