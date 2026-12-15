import { useStore } from '@nanostores/react'
import { MagnifyingGlass, XCircle } from 'phosphor-react-native'
import { useMemo, useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'
import { cn } from 'heroui-native/utils'

import {
  buscarTerminos,
  leccionesDeLaApp,
  porLetra,
  terminosCripto,
  type DictionaryItem,
} from '@/features/glossary/diccionario'
import { LessonRow, PrereqChips } from '@/features/glossary/learning-path-screen'
import { $lessonsSeen } from '@/features/glossary/progress-store'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { GeckoPose } from '@/features/tour/gecko-pose'
import { useI18n } from '@/i18n'

const MAX_FONT = 1.3

/**
 * The crypto dictionary (owner 2026-12-15): every lesson plus the short terms, A–Z, with a search box. A lesson row
 * opens the same lesson sheet as a 📖; a short term shows its whole definition in place.
 */
export function DictionaryScreen() {
  const { lang, t } = useI18n()
  const { mutedColor, tintColor } = useTheme()
  const seen = useStore($lessonsSeen)
  const [query, setQuery] = useState('')
  const l = lang === 'es' ? 'es' : 'en'
  const seenSet = useMemo(() => new Set(seen), [seen])
  const cripto = useMemo(() => terminosCripto(l), [l])
  const app = useMemo(() => leccionesDeLaApp(l), [l])
  const grupos = useMemo(() => porLetra(cripto, l), [cripto, l])
  const q = query.trim()
  const resultados = useMemo(() => (q ? buscarTerminos(l, q) : []), [l, q])

  return (
    <ShellUiPage>
      <View className="gap-3 rounded-2xl border border-dato-borde bg-dato-suave p-4">
        <View className="flex-row items-center gap-3">
          <GeckoPose pose="professor" size={72} />
          <View className="min-w-0 flex-1 gap-1">
            <Text className="font-titulo text-xl text-tinta" maxFontSizeMultiplier={MAX_FONT}>
              {t.dictionary.title}
            </Text>
            <Text className="font-texto text-[13px] leading-5 text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
              {t.dictionary.intro}
            </Text>
          </View>
        </View>
        <View className="h-[50px] flex-row items-center gap-2 rounded-xl border-[1.5px] border-dato bg-tarjeta pr-1 pl-3">
          <MagnifyingGlass color={tintColor} size={20} />
          <TextInput
            accessibilityLabel={t.dictionary.placeholder}
            autoCapitalize="none"
            autoCorrect={false}
            className="h-full min-w-0 flex-1 py-0 font-texto text-base text-tinta"
            numberOfLines={1}
            onChangeText={setQuery}
            placeholder={t.dictionary.placeholder}
            placeholderTextColor={mutedColor}
            value={query}
          />
          {query.length > 0 ? (
            <Pressable
              accessibilityLabel={t.dictionary.clear}
              accessibilityRole="button"
              className="h-11 w-11 items-center justify-center"
              onPress={() => setQuery('')}
            >
              <XCircle color={mutedColor} size={20} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {q ? (
        <View className="gap-1 rounded-2xl border border-linea bg-tarjeta px-4 pt-3 pb-1">
          <Text className="font-texto-semi text-xs uppercase text-tinta-suave" maxFontSizeMultiplier={MAX_FONT}>
            {resultados.length === 1
              ? t.dictionary.resultsOne
              : t.dictionary.results.replace('{n}', String(resultados.length))}
          </Text>
          {resultados.length === 0 ? (
            <Text className="pb-3 font-texto text-[13px] leading-5 text-tinta" maxFontSizeMultiplier={MAX_FONT}>
              {t.dictionary.empty.replace('{q}', q)}
            </Text>
          ) : (
            <View>
              {resultados.map((item, i) => (
                <DictionaryRow item={item} key={item.id} lang={l} seen={seenSet} ultimo={i === resultados.length - 1} />
              ))}
            </View>
          )}
        </View>
      ) : (
        <>
          <View className="gap-3">
            <Text className="font-titulo-semi text-base text-tinta" maxFontSizeMultiplier={MAX_FONT}>
              {t.dictionary.cryptoTitle.replace('{n}', String(cripto.length))}
            </Text>
            {grupos.map((g) => (
              <View className="gap-1 rounded-2xl border border-linea bg-tarjeta px-4 pt-3 pb-1" key={g.letra}>
                <Text
                  accessibilityRole="header"
                  className="font-titulo text-lg text-dato"
                  maxFontSizeMultiplier={MAX_FONT}
                >
                  {g.letra}
                </Text>
                <View>
                  {g.items.map((item, i) => (
                    <DictionaryRow
                      item={item}
                      key={item.id}
                      lang={l}
                      seen={seenSet}
                      ultimo={i === g.items.length - 1}
                    />
                  ))}
                </View>
              </View>
            ))}
          </View>
          <View className="gap-3">
            <Text className="font-titulo-semi text-base text-tinta" maxFontSizeMultiplier={MAX_FONT}>
              {t.dictionary.appTitle.replace('{n}', String(app.length))}
            </Text>
            <View className="rounded-2xl border border-linea bg-tarjeta px-4 py-1">
              {app.map((item, i) => (
                <DictionaryRow item={item} key={item.id} lang={l} seen={seenSet} ultimo={i === app.length - 1} />
              ))}
            </View>
          </View>
        </>
      )}
    </ShellUiPage>
  )
}

/** A lesson opens its sheet; a short term reads in place, with a chip to the full lesson when there is one. */
function DictionaryRow({
  item,
  lang,
  seen,
  ultimo,
}: {
  item: DictionaryItem
  lang: 'en' | 'es'
  seen: Set<string>
  ultimo: boolean
}) {
  if (item.tipo === 'leccion') {
    return <LessonRow id={item.id} lang={lang} seen={seen.has(item.id)} ultimo={ultimo} />
  }
  return (
    <View className={cn('gap-1.5 py-2.5 pl-8', ultimo ? undefined : 'border-b border-linea')}>
      <Text className="font-texto-semi text-sm text-tinta" maxFontSizeMultiplier={MAX_FONT}>
        {item.term[lang]}
      </Text>
      <Text className="font-texto text-[13px] leading-5 text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
        {item.texto[lang]}
      </Text>
      {item.ver ? <PrereqChips ids={[item.ver]} lang={lang} seen={seen} /> : null}
    </View>
  )
}
