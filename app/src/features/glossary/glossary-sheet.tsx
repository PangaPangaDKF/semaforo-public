import { useStore } from '@nanostores/react'
import { BookOpenText } from 'phosphor-react-native'
import { Alert, Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { $activeLesson, closeLesson } from '@/features/glossary/glossary-store'
import { leccion } from '@/features/glossary/glossary-data'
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
              <GeckoMascot mood={g.tone === 'salir' ? 'alert' : 'think'} size={52} tone={g.tone} />
              <View className="min-w-0 flex-1">
                <Text
                  className="font-texto-semi text-[11px] uppercase tracking-wider text-tinta-suave"
                  maxFontSizeMultiplier={MAX_FONT}
                >
                  {t.glossary.lessonLabel}
                </Text>
                <Text className="font-titulo text-xl text-tinta" maxFontSizeMultiplier={MAX_FONT}>
                  {g.term[l]}
                </Text>
              </View>
            </View>
            <ScrollView bounces={false} contentContainerClassName="gap-3 pb-2" style={{ flexGrow: 0, flexShrink: 1 }}>
              <View className="rounded-2xl border border-dato-borde bg-dato-suave p-3">
                <Text
                  className="font-texto-semi text-[15px] leading-[22px] text-tinta"
                  maxFontSizeMultiplier={MAX_FONT}
                >
                  {g.summary[l]}
                </Text>
              </View>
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

/** Who hosts the guide, named in the link so the user knows where it opens. */
function sitioDeGuia(url: string): string {
  return /^https:\/\/solana\.com\//.test(url) ? 'Solana Docs' : 'Coingecko Learn'
}
