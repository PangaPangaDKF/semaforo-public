import { useStore } from '@nanostores/react'
import { BookOpenText, CheckCircle, CircleIcon } from 'phosphor-react-native'
import { useRouter, type Href } from 'expo-router'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { cn } from 'heroui-native/utils'

import { leccion } from '@/features/glossary/glossary-data'
import { openLesson } from '@/features/glossary/glossary-store'
import { $lessonsSeen, $quizPassed, resetLessonsSeen } from '@/features/glossary/progress-store'
import { QuizSheet } from '@/features/glossary/quiz-sheet'
import { progresoRuta, REQUISITOS, RUTA, nivelDe, type Nivel } from '@/features/glossary/ruta'
import { DataButton } from '@/features/semaforo/ui/app-buttons'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { GeckoPose } from '@/features/tour/gecko-pose'
import { useI18n } from '@/i18n'

const MAX_FONT = 1.3

/**
 * The learning path (owner 2026-12-14): the 34 lessons in 3 levels for a user with zero Solana knowledge, what each
 * level unlocks, what each feature needs first, and which lessons were already read (kept on the phone only).
 */
export function LearningPathScreen() {
  const { lang, t } = useI18n()
  const router = useRouter()
  const seen = useStore($lessonsSeen)
  const quizOk = useStore($quizPassed)
  const [quizNivel, setQuizNivel] = useState<Nivel | null>(null)
  const l = lang === 'es' ? 'es' : 'en'
  const p = progresoRuta(seen)
  const seenSet = new Set(seen)
  const next = p.siguiente ? leccion(p.siguiente) : null
  const pct = p.total > 0 ? Math.round((p.leidas / p.total) * 100) : 0
  const levelName = (n: Nivel) => `${t.learn.levelLabel.replace('{n}', String(n))} · ${t.learn.levels[n].name}`

  return (
    <ShellUiPage>
      <View className="gap-3 rounded-2xl border border-dato-borde bg-dato-suave p-4">
        <View className="flex-row items-center gap-3">
          <GeckoPose pose="professor" size={88} />
          <View className="min-w-0 flex-1 gap-1">
            <Text className="font-titulo text-xl text-tinta" maxFontSizeMultiplier={MAX_FONT}>
              {t.learn.title}
            </Text>
            <Text className="font-texto text-[13px] leading-5 text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
              {t.learn.intro.replace('{total}', String(p.total))}
            </Text>
          </View>
        </View>
        <View
          accessibilityLabel={t.learn.progress.replace('{n}', String(p.leidas)).replace('{total}', String(p.total))}
          accessibilityRole="progressbar"
          className="h-2.5 overflow-hidden rounded-full bg-linea"
        >
          <View className="h-full rounded-full bg-dato-fuerte" style={{ width: `${pct}%` }} />
        </View>
        <Text className="font-texto-semi text-xs text-tinta" maxFontSizeMultiplier={MAX_FONT}>
          {t.learn.progress.replace('{n}', String(p.leidas)).replace('{total}', String(p.total))}
        </Text>
        {next ? (
          <DataButton
            icon="school-outline"
            label={t.learn.next.replace('{term}', next.term[l])}
            onPress={() => openLesson(next.id)}
          />
        ) : (
          <Text className="font-texto text-[13px] text-tinta" maxFontSizeMultiplier={MAX_FONT}>
            {t.learn.allDone}
          </Text>
        )}
      </View>

      <DataButton icon="book-outline" label={t.dictionary.open} onPress={() => router.push('/diccionario' as Href)} />

      {RUTA.map((r) => {
        const info = t.learn.levels[r.nivel]
        const prog = p.porNivel.find((x) => x.nivel === r.nivel)
        return (
          <View className="gap-2 rounded-2xl border border-linea bg-tarjeta p-4" key={r.nivel}>
            <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
              <Text className="font-titulo-semi text-base text-tinta" maxFontSizeMultiplier={MAX_FONT}>
                {levelName(r.nivel)}
              </Text>
              <Text className="ml-auto font-texto-semi text-xs text-dato" maxFontSizeMultiplier={MAX_FONT}>
                {quizOk.includes(r.nivel) ? `${t.learn.passed} · ` : ''}
                {prog?.leidas ?? 0}/{prog?.total ?? r.ids.length}
              </Text>
            </View>
            <Text className="font-texto text-[13px] leading-5 text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
              {info.goal}
            </Text>
            <Text className="font-texto-semi text-[12.5px] leading-5 text-dato" maxFontSizeMultiplier={MAX_FONT}>
              {info.unlocks}
            </Text>
            <View className="mt-1">
              {r.ids.map((id) => (
                <LessonRow id={id} key={id} lang={l} seen={seenSet.has(id)} />
              ))}
            </View>
            <DataButton icon="school-outline" label={t.learn.quizBtn} onPress={() => setQuizNivel(r.nivel)} />
          </View>
        )
      })}

      <View className="gap-2 rounded-2xl border border-linea bg-tarjeta p-4">
        <Text className="font-titulo-semi text-base text-tinta" maxFontSizeMultiplier={MAX_FONT}>
          {t.learn.featuresTitle}
        </Text>
        <Text className="font-texto text-[13px] leading-5 text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
          {t.learn.featuresHint}
        </Text>
        {Object.entries(REQUISITOS).map(([fid, req]) => {
          const f = leccion(fid)
          const n = nivelDe(fid)
          if (!f || !n) return null
          return (
            <View className="gap-1.5 border-t border-linea pt-2" key={fid}>
              <Pressable
                accessibilityRole="button"
                className="min-h-10 flex-row flex-wrap items-center gap-x-2"
                onPress={() => openLesson(fid)}
              >
                <Text className="font-texto-fuerte text-sm text-tinta" maxFontSizeMultiplier={MAX_FONT}>
                  {f.term[l]}
                </Text>
                <Text className="font-texto-semi text-[11px] text-tinta-suave" maxFontSizeMultiplier={MAX_FONT}>
                  {levelName(n)}
                </Text>
              </Pressable>
              <Text className="font-texto-semi text-[11px] uppercase text-tinta-suave" maxFontSizeMultiplier={MAX_FONT}>
                {t.learn.needsFirst}
              </Text>
              <PrereqChips ids={req} lang={l} seen={seenSet} />
            </View>
          )
        })}
      </View>

      {p.leidas > 0 ? (
        <Pressable
          accessibilityRole="button"
          className="min-h-11 items-center justify-center"
          onPress={resetLessonsSeen}
        >
          <Text className="font-texto-semi text-xs text-tinta-suave underline">{t.learn.reset}</Text>
        </Pressable>
      ) : null}
      <QuizSheet nivel={quizNivel} onClose={() => setQuizNivel(null)} />
    </ShellUiPage>
  )
}

/** One lesson in a list, with a tick when it was read. Also used by the crypto dictionary. */
export function LessonRow({
  id,
  lang,
  seen,
  ultimo,
}: {
  id: string
  lang: 'en' | 'es'
  seen: boolean
  /** Last row of its card: no line under it (the dictionary's letter cards end on a row). */
  ultimo?: boolean
}) {
  const { t } = useI18n()
  const { tintColor } = useTheme()
  const g = leccion(id)
  if (!g) return null
  return (
    <Pressable
      accessibilityHint={seen ? t.learn.seen : t.learn.notSeen}
      accessibilityRole="button"
      className={cn('min-h-12 flex-row items-center gap-3 py-2', ultimo ? undefined : 'border-b border-linea')}
      onPress={() => openLesson(id)}
    >
      {seen ? <CheckCircle color={tintColor} size={20} weight="fill" /> : <CircleIcon color={tintColor} size={20} />}
      <View className="min-w-0 flex-1">
        <Text className="font-texto-semi text-sm text-tinta" maxFontSizeMultiplier={MAX_FONT}>
          {g.term[lang]}
        </Text>
        <Text className="font-texto text-xs text-tinta-suave" maxFontSizeMultiplier={MAX_FONT} numberOfLines={2}>
          {g.summary[lang]}
        </Text>
      </View>
      <BookOpenText color={tintColor} size={18} />
    </Pressable>
  )
}

/** «Read first» lesson chips, with a tick on the ones already read. Also used in the lesson sheet. */
export function PrereqChips({ ids, lang, seen }: { ids: string[]; lang: 'en' | 'es'; seen: Set<string> }) {
  const { tintColor } = useTheme()
  return (
    <View className="flex-row flex-wrap gap-2">
      {ids.map((rid) => {
        const r = leccion(rid)
        if (!r) return null
        const done = seen.has(rid)
        return (
          <Pressable
            accessibilityRole="button"
            className="min-h-9 flex-row items-center gap-1.5 rounded-full border border-dato-borde bg-dato-suave px-3"
            hitSlop={4}
            key={rid}
            onPress={() => openLesson(rid)}
          >
            {done ? (
              <CheckCircle color={tintColor} size={14} weight="fill" />
            ) : (
              <BookOpenText color={tintColor} size={14} weight="bold" />
            )}
            <Text className="shrink font-texto-semi text-[12.5px] text-dato" maxFontSizeMultiplier={MAX_FONT}>
              {r.term[lang]}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
