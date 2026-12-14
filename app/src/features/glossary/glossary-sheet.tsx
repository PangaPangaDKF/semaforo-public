import { useStore } from '@nanostores/react'
import { BookOpenText } from 'phosphor-react-native'
import { useEffect } from 'react'
import { Alert, Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { $activeLesson, closeLesson, openLesson } from '@/features/glossary/glossary-store'
import { leccion } from '@/features/glossary/glossary-data'
import { PrereqChips } from '@/features/glossary/learning-path-screen'
import { $lessonsSeen, markLessonSeen } from '@/features/glossary/progress-store'
import { nivelDe, requisitosDe } from '@/features/glossary/ruta'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { GeckoMascot } from '@/features/tour/gecko-mascot'
import { SheetCloseButton, sheetFooterPadding } from '@/features/shell/ui/sheet-close-button'
import { useI18n } from '@/i18n'

const MAX_FONT = 1.25

/**
 * The Gecko lesson sheet (Tap-to-Learn, owner 2026-12-14). Mounted once at the root, opened by <LearnTerm> or by the
 * assistant's «Open the lesson». Same text as the assistant's answer (glossary-data.mjs). Offline: the only network
 * action is the optional Coingecko Learn link, opened after a caution prompt.
 */
export function GlossarySheet() {
  const { lang, t } = useI18n()
  const { tintColor } = useTheme()
  const insets = useSafeAreaInsets()
  const id = useStore($activeLesson)
  const g = id ? leccion(id) : null
  const l = lang === 'es' ? 'es' : 'en'
  const seen = useStore($lessonsSeen)
  const nivel = g ? nivelDe(g.id) : null
  const previas = g ? requisitosDe(g.id) : []

  // Opening a lesson counts it as read on the learning path (kept on the phone only).
  useEffect(() => {
    if (id) markLessonSeen(id)
  }, [id])

  function abrirGuia(url: string) {
    Alert.alert(t.research.openTitle, t.research.openBody, [
      { style: 'cancel', text: t.research.cancelBtn },
      { onPress: () => void Linking.openURL(url).catch(() => {}), text: t.research.openBtn },
    ])
  }

  return (
    <Modal animationType="slide" onRequestClose={closeLesson} transparent visible={g !== null}>
      <View className="flex-1">
        <Pressable accessibilityLabel={t.common.close} className="flex-1 bg-black/50" onPress={closeLesson} />
        {g ? (
          <View
            className="max-h-[88%] rounded-t-3xl border border-linea bg-tarjeta-solida px-4 pt-3"
            style={{ paddingBottom: sheetFooterPadding(insets.bottom) }}
          >
            <View className="mb-2 h-1 w-10 self-center rounded-full bg-linea" />
            <View className="flex-row items-center gap-3 pb-2">
              <GeckoMascot pose="professor" size={56} still />
              <View className="min-w-0 flex-1">
                <Text
                  className="font-texto-semi text-[11px] uppercase tracking-wider text-tinta-suave"
                  maxFontSizeMultiplier={MAX_FONT}
                >
                  {t.glossary.lessonLabel}
                  {nivel
                    ? ` · ${t.learn.levelLabel.replace('{n}', String(nivel))} · ${t.learn.levels[nivel].name}`
                    : ''}
                </Text>
                <Text className="font-titulo text-xl text-tinta" maxFontSizeMultiplier={MAX_FONT}>
                  {g.term[l]}
                </Text>
              </View>
            </View>
            {/* key: a related-lesson chip swaps the lesson, so the new one starts at its top. */}
            <ScrollView
              bounces={false}
              contentContainerClassName="gap-3 pb-2"
              key={g.id}
              style={{ flexGrow: 0, flexShrink: 1 }}
            >
              <View className="rounded-2xl border border-dato-borde bg-dato-suave p-3">
                <Text
                  className="font-texto-semi text-[15px] leading-[22px] text-tinta"
                  maxFontSizeMultiplier={MAX_FONT}
                >
                  {g.summary[l]}
                </Text>
              </View>
              {previas.length > 0 ? (
                <View className="gap-1.5">
                  <Text
                    className="font-texto-semi text-[11px] uppercase tracking-wider text-tinta-suave"
                    maxFontSizeMultiplier={MAX_FONT}
                  >
                    {t.learn.needsFirst}
                  </Text>
                  <PrereqChips ids={previas} lang={l} seen={new Set(seen)} />
                </View>
              ) : null}
              <Seccion texto={g.how[l]} titulo={t.glossary.how} />
              <Seccion texto={g.why[l]} titulo={t.glossary.why} />
              <View className="gap-1 rounded-2xl border border-veredicto-ojo bg-veredicto-ojo-suave p-3">
                <Text className="font-texto-semi text-[13px] text-tinta" maxFontSizeMultiplier={MAX_FONT}>
                  {t.glossary.redFlag}
                </Text>
                <Text className="font-texto text-[13.5px] leading-5 text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
                  {g.redFlag[l]}
                </Text>
              </View>
              {g.url ? (
                <Pressable
                  accessibilityRole="link"
                  className="min-h-11 flex-row items-center justify-center gap-2 rounded-xl border border-dato-borde px-3 py-2"
                  onPress={() => abrirGuia(g.url as string)}
                >
                  <BookOpenText color={tintColor} size={18} />
                  <Text className="shrink font-texto-semi text-sm text-dato" maxFontSizeMultiplier={MAX_FONT}>
                    {t.glossary.readGuide.replace('{site}', sitioDeGuia(g.url))}
                  </Text>
                </Pressable>
              ) : null}
              <Relacionadas ids={g.related} lang={l} titulo={t.glossary.related} />
            </ScrollView>
            <View className="mt-2">
              <SheetCloseButton onPress={closeLesson} />
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  )
}

function Seccion({ texto, titulo }: { texto: string; titulo: string }) {
  return (
    <View className="gap-1">
      <Text className="font-titulo-semi text-base text-tinta" maxFontSizeMultiplier={MAX_FONT}>
        {titulo}
      </Text>
      <Text className="font-texto text-[14px] leading-[21px] text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
        {texto}
      </Text>
    </View>
  )
}

/** «Related lessons»: tappable chips that open the next lesson in this same sheet (no informational gaps). */
function Relacionadas({ ids, lang, titulo }: { ids: string[] | undefined; lang: 'en' | 'es'; titulo: string }) {
  const { tintColor } = useTheme()
  const lecciones = (ids ?? []).map((rid) => leccion(rid)).filter((x) => x !== null)
  if (lecciones.length === 0) return null
  return (
    <View className="gap-2 border-t border-linea pt-3">
      <Text
        className="font-texto-semi text-[11px] uppercase tracking-wider text-tinta-suave"
        maxFontSizeMultiplier={MAX_FONT}
      >
        {titulo}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {lecciones.map((r) => (
          <Pressable
            accessibilityHint={titulo}
            accessibilityRole="button"
            className="min-h-10 flex-row items-center gap-1.5 rounded-full border border-dato-borde bg-dato-suave px-3"
            hitSlop={4}
            key={r.id}
            onPress={() => openLesson(r.id)}
          >
            <BookOpenText color={tintColor} size={15} weight="bold" />
            <Text className="shrink font-texto-semi text-[13px] text-dato" maxFontSizeMultiplier={MAX_FONT}>
              {r.term[lang]}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

/** Who hosts the guide, named in the link so the user knows where it opens. */
function sitioDeGuia(url: string): string {
  return /^https:\/\/solana\.com\//.test(url) ? 'Solana Docs' : 'Coingecko Learn'
}
