import { CheckCircle, XCircle } from 'phosphor-react-native'
import { useState } from 'react'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { openLesson } from '@/features/glossary/glossary-store'
import { markQuizPassed } from '@/features/glossary/progress-store'
import { preguntasDe, puntaje } from '@/features/glossary/quiz'
import type { Nivel } from '@/features/glossary/ruta'
import { DataButton } from '@/features/semaforo/ui/app-buttons'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { SheetCloseButton, sheetFooterPadding } from '@/features/shell/ui/sheet-close-button'
import { GeckoPose } from '@/features/tour/gecko-pose'
import { useI18n } from '@/i18n'

const MAX_FONT = 1.3

/**
 * «Check yourself» for one level (owner 2026-12-14: more teaching): one question at a time, the answer explained at
 * once with a link to its lesson, then the score. 3 of 3 marks the level as checked on the learning path.
 */
export function QuizSheet({ nivel, onClose }: { nivel: Nivel | null; onClose: () => void }) {
  const { lang, t } = useI18n()
  const { mutedColor, tintColor } = useTheme()
  const insets = useSafeAreaInsets()
  const l = lang === 'es' ? 'es' : 'en'
  const [paso, setPaso] = useState(0)
  const [respuestas, setRespuestas] = useState<Record<string, number>>({})
  const preguntas = nivel ? preguntasDe(nivel) : []
  const fin = paso >= preguntas.length
  const p = fin ? null : preguntas[paso]
  const elegida = p ? respuestas[p.id] : undefined

  function cerrar() {
    setPaso(0)
    setRespuestas({})
    onClose()
  }

  function elegir(i: number) {
    if (!p || elegida !== undefined) return
    const next = { ...respuestas, [p.id]: i }
    setRespuestas(next)
    if (nivel && paso === preguntas.length - 1) {
      const r = puntaje(nivel, next)
      if (r.bien === r.total) markQuizPassed(nivel)
    }
  }

  const r = nivel ? puntaje(nivel, respuestas) : { bien: 0, total: 0 }

  return (
    <Modal animationType="slide" onRequestClose={cerrar} transparent visible={nivel !== null}>
      <View className="flex-1">
        <Pressable accessibilityLabel={t.common.close} className="flex-1 bg-black/50" onPress={cerrar} />
        <View
          className="max-h-[90%] rounded-t-3xl border border-linea bg-tarjeta-solida px-4 pt-3"
          style={{ paddingBottom: sheetFooterPadding(insets.bottom) }}
        >
          <View className="mb-2 h-1 w-10 self-center rounded-full bg-linea" />
          <View className="flex-row items-center gap-3 pb-2">
            <GeckoPose pose="professor" size={52} />
            <View className="min-w-0 flex-1">
              <Text className="font-titulo text-lg text-tinta" maxFontSizeMultiplier={MAX_FONT}>
                {t.learn.quizTitle.replace('{n}', String(nivel ?? ''))}
              </Text>
              {!fin ? (
                <Text className="font-texto-semi text-xs text-tinta-suave" maxFontSizeMultiplier={MAX_FONT}>
                  {t.learn.questionOf.replace('{n}', String(paso + 1)).replace('{total}', String(preguntas.length))}
                </Text>
              ) : null}
            </View>
          </View>

          <ScrollView bounces={false} contentContainerClassName="gap-3 pb-2" style={{ flexGrow: 0, flexShrink: 1 }}>
            {p ? (
              <>
                <Text
                  className="font-texto-fuerte text-[15px] leading-[22px] text-tinta"
                  maxFontSizeMultiplier={MAX_FONT}
                >
                  {p.q[l]}
                </Text>
                {p.opciones.map((o, i) => {
                  const respondida = elegida !== undefined
                  const esCorrecta = i === p.correcta
                  const marca = respondida && (esCorrecta || i === elegida)
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ disabled: respondida, selected: i === elegida }}
                      className={`min-h-12 flex-row items-center gap-2 rounded-xl border px-3 py-2 ${
                        marca
                          ? esCorrecta
                            ? 'border-veredicto-ok bg-veredicto-ok-suave'
                            : 'border-veredicto-salir bg-veredicto-salir-suave'
                          : 'border-linea bg-tarjeta'
                      }`}
                      key={o.en}
                      onPress={() => elegir(i)}
                    >
                      {marca ? (
                        esCorrecta ? (
                          <CheckCircle color={tintColor} size={20} weight="fill" />
                        ) : (
                          <XCircle color={mutedColor} size={20} weight="fill" />
                        )
                      ) : null}
                      <Text
                        className="min-w-0 flex-1 font-texto-semi text-sm text-tinta"
                        maxFontSizeMultiplier={MAX_FONT}
                      >
                        {o[l]}
                      </Text>
                    </Pressable>
                  )
                })}
                {elegida !== undefined ? (
                  <View className="gap-2 rounded-2xl border border-dato-borde bg-dato-suave p-3">
                    <Text className="font-texto-fuerte text-sm text-tinta" maxFontSizeMultiplier={MAX_FONT}>
                      {elegida === p.correcta ? t.learn.correct : t.learn.wrong}
                    </Text>
                    <Text
                      className="font-texto text-[13.5px] leading-5 text-tinta-media"
                      maxFontSizeMultiplier={MAX_FONT}
                    >
                      {p.explica[l]}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      className="min-h-10 justify-center self-start"
                      onPress={() => openLesson(p.leccion)}
                    >
                      <Text className="font-texto-semi text-sm text-dato underline">{t.learn.openLesson}</Text>
                    </Pressable>
                  </View>
                ) : null}
                {elegida !== undefined ? (
                  <DataButton
                    icon="chevron-forward"
                    label={paso === preguntas.length - 1 ? t.learn.seeScore : t.learn.nextQuestion}
                    onPress={() => setPaso(paso + 1)}
                  />
                ) : null}
              </>
            ) : (
              <View className="gap-3">
                <Text className="font-titulo text-xl text-tinta" maxFontSizeMultiplier={MAX_FONT}>
                  {t.learn.score.replace('{n}', String(r.bien)).replace('{total}', String(r.total))}
                </Text>
                <Text className="font-texto text-[13.5px] leading-5 text-tinta-media" maxFontSizeMultiplier={MAX_FONT}>
                  {r.bien === r.total ? t.learn.perfect : t.learn.almost}
                </Text>
                {r.bien < r.total ? (
                  <DataButton
                    icon="refresh-outline"
                    label={t.learn.retry}
                    onPress={() => {
                      setPaso(0)
                      setRespuestas({})
                    }}
                  />
                ) : null}
              </View>
            )}
          </ScrollView>
          <View className="mt-2">
            <SheetCloseButton onPress={cerrar} />
          </View>
        </View>
      </View>
    </Modal>
  )
}
