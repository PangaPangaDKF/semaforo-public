import { useStore } from '@nanostores/react'
import { usePathname, useRouter, type Href } from 'expo-router'
import { MagnifyingGlassPlus, PaperPlaneRight } from 'phosphor-react-native'
import { useRef, useState, type ComponentRef } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import {
  $assistantOpen,
  $assistantResearch,
  $assistantToken,
  closeAssistant,
  openAssistant,
  startResearch,
} from '@/features/assistant/assistant-store'
import { GeckoResearch } from '@/features/assistant/gecko-research'
import {
  accionesDe,
  buscarRespuesta,
  entradaPorId,
  resumenToken,
  sugerenciasPara,
  type GeckoAction,
  type GeckoKbEntry,
} from '@/features/assistant/gecko-kb'
import { openLesson } from '@/features/glossary/glossary-store'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { tokenDeLaRuta } from '@/features/assistant/token-ruta'
import { GeckoMascot, type GeckoTone } from '@/features/tour/gecko-mascot'
import { $tour, replayTour } from '@/features/tour/tour-store'
import { SheetCloseButton, sheetFooterPadding } from '@/features/shell/ui/sheet-close-button'
import { useI18n } from '@/i18n'

const TAB_ROUTES = ['/', '/watch', '/rules', '/carteras', '/settings']
/** Android native-stack title bar height (dp). */
const HEADER_HEIGHT = 56

interface Mensaje {
  id: number
  de: 'tu' | 'gecko'
  texto: string
  acciones?: GeckoAction[]
}

/**
 * The round gecko face that opens the assistant. On the tabs it sits in the page's title row (BrandHeader), on pushed
 * screens in the empty right corner of the title bar: it never floats over content (v29 review: above the tab bar it
 * still covered the Watch empty text, a Rules line and the «System» theme tile).
 */
export function AssistantFaceButton({ size = 42, tone }: { size?: number; tone?: GeckoTone }) {
  const { t } = useI18n()
  return (
    <Pressable
      accessibilityLabel={t.assistant.openA11y}
      accessibilityRole="button"
      className="items-center justify-center rounded-full border-2 border-dato-borde bg-tarjeta-solida"
      hitSlop={6}
      onPress={openAssistant}
      style={{
        elevation: 2,
        height: size,
        shadowColor: '#000',
        shadowOffset: { height: 3, width: 0 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
        width: size,
      }}
    >
      <GeckoMascot face mood="happy" size={size - 12} still tone={tone} />
    </Pressable>
  )
}

/** On pushed screens: the face in the title bar. On the tabs it lives in BrandHeader instead. Hidden during the tour. */
export function GeckoAssistantButton() {
  const insets = useSafeAreaInsets()
  const pathname = usePathname()
  const tour = useStore($tour)
  const open = useStore($assistantOpen)
  const token = tokenDeLaRuta(pathname, useStore($assistantToken))
  const onTabs = TAB_ROUTES.some((r) => pathname === r || (r !== '/' && pathname.startsWith(`${r}/`)))
  if (tour.active || open || onTabs) return null
  const tono = pathname.startsWith('/proyecto/') && token ? resumenToken(token, 'en').tono : undefined
  const size = 42
  const pos = { right: 10, top: insets.top + Math.round((HEADER_HEIGHT - size) / 2) }

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', ...pos }}>
      <AssistantFaceButton size={size} tone={tono} />
    </View>
  )
}

/**
 * The Gecko assistant (owner 2026-12-13): answers every feature of the app from the deterministic Q&A base
 * (gecko-kb.mjs, the same base the MCP server serves), explains the open token's colour from the server's report,
 * and takes the user to the right screen with one tap. No AI, no network, no keys: it cannot fail in a demo.
 */
export function GeckoAssistantSheet() {
  const { lang, t } = useI18n()
  const { mutedColor, tintColor } = useTheme()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const pathname = usePathname()
  const open = useStore($assistantOpen)
  const token = tokenDeLaRuta(pathname, useStore($assistantToken))
  const research = useStore($assistantResearch)
  const [mensajes, setMensajes] = useState<Mensaje[]>([])
  const [texto, setTexto] = useState('')
  const nextId = useRef(1)
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)

  const enToken = pathname.startsWith('/proyecto/') && token !== null
  const resumen = enToken ? resumenToken(token, lang) : null
  const sugerencias = sugerenciasPara(pathname)
    .map((id) => entradaPorId(id))
    .filter((e): e is GeckoKbEntry => e !== null)

  function cerrar() {
    closeAssistant()
    setMensajes([])
    setTexto('')
  }

  function responder(pregunta: string, entrada: GeckoKbEntry | null) {
    const q = pregunta.trim()
    if (!q) return
    const yo: Mensaje = { de: 'tu', id: nextId.current++, texto: q }
    // «Why this colour?» on a token page answers with THAT token's reasons, then the general rule.
    const textoGecko =
      entrada?.id === 'por-que-color' && resumen
        ? `${resumen.texto} ${entrada.a[lang === 'es' ? 'es' : 'en']}`
        : entrada
          ? entrada.a[lang === 'es' ? 'es' : 'en']
          : t.assistant.noMatch
    const gecko: Mensaje = {
      acciones: entrada
        ? accionesDe(entrada, lang)
        : [{ action: 'replay_tour', id: 'repetir_tour', label: t.settings.replayTour, route: null }],
      de: 'gecko',
      id: nextId.current++,
      texto: textoGecko,
    }
    setMensajes((prev) => [...prev, yo, gecko])
    setTexto('')
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }))
  }

  function ejecutar(accion: GeckoAction) {
    cerrar()
    if (accion.action === 'open_lesson' && accion.leccion) {
      // One modal at a time on Android: the lesson opens once this sheet has closed.
      const id = accion.leccion
      requestAnimationFrame(() => openLesson(id))
      return
    }
    if (accion.action === 'replay_tour') {
      replayTour()
      return
    }
    if (!accion.route) return
    // Same clean-stack navigation as the tour: back to the tabs first, then open the screen.
    if (router.canDismiss()) {
      router.dismissAll()
      requestAnimationFrame(() => router.navigate(accion.route as Href))
    } else {
      router.navigate(accion.route as Href)
    }
  }

  return (
    <Modal animationType="slide" onRequestClose={cerrar} transparent visible={open}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
        <Pressable accessibilityLabel={t.common.close} className="flex-1 bg-black/50" onPress={cerrar} />
        <View
          className="max-h-[85%] gap-3 rounded-t-3xl border border-linea bg-tarjeta-solida px-4 pt-3"
          style={{ paddingBottom: sheetFooterPadding(insets.bottom) }}
        >
          <View className="h-1 w-10 self-center rounded-full bg-linea" />
          <View className="flex-row items-center gap-3">
            <GeckoMascot
              mood={resumen?.tono === 'salir' ? 'alert' : 'happy'}
              pose={resumen?.tono ? undefined : 'assistant'}
              size={52}
              tone={resumen?.tono}
            />
            <View className="min-w-0 flex-1">
              <Text className="font-titulo text-base text-tinta" maxFontSizeMultiplier={1.3}>
                {t.assistant.title}
              </Text>
              <Text className="font-texto text-[11.5px] text-tinta-suave" maxFontSizeMultiplier={1.3}>
                {t.assistant.subtitle}
              </Text>
            </View>
          </View>

          <ScrollView
            bounces={false}
            contentContainerClassName="gap-2.5 pb-1"
            keyboardShouldPersistTaps="handled"
            ref={scrollRef}
            style={{ flexGrow: 0, flexShrink: 1 }}
          >
            <Burbuja texto={resumen ? resumen.texto : t.assistant.hello} />

            {enToken && token?.mint ? (
              research ? (
                <GeckoResearch mint={token.mint} onAsk={(e) => responder(e.q[lang === 'es' ? 'es' : 'en'], e)} />
              ) : (
                <Pressable
                  accessibilityRole="button"
                  className="min-h-14 flex-row items-center gap-3 rounded-2xl border border-firma bg-firma-suave px-3 py-2"
                  onPress={startResearch}
                >
                  <MagnifyingGlassPlus color={tintColor} size={22} weight="bold" />
                  <View className="min-w-0 flex-1">
                    <Text className="font-texto-semi text-[15px] text-tinta" maxFontSizeMultiplier={1.3}>
                      {t.research.button}
                    </Text>
                    <Text className="font-texto text-[12px] text-tinta-media" maxFontSizeMultiplier={1.3}>
                      {t.research.buttonHint}
                    </Text>
                  </View>
                </Pressable>
              )
            ) : null}

            <View className="flex-row flex-wrap gap-1.5">
              {sugerencias.map((e) => (
                <Pressable
                  accessibilityRole="button"
                  className="min-h-9 justify-center rounded-full border border-dato-borde bg-dato-suave px-3"
                  key={e.id}
                  onPress={() => responder(e.q[lang === 'es' ? 'es' : 'en'], e)}
                >
                  <Text className="font-texto-semi text-xs text-dato" maxFontSizeMultiplier={1.3}>
                    {e.q[lang === 'es' ? 'es' : 'en']}
                  </Text>
                </Pressable>
              ))}
            </View>

            {mensajes.map((m) =>
              m.de === 'tu' ? (
                <View className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-firma-suave px-3 py-2" key={m.id}>
                  <Text className="font-texto text-[13px] leading-[18px] text-tinta">{m.texto}</Text>
                </View>
              ) : (
                <View className="gap-1.5" key={m.id}>
                  <Burbuja texto={m.texto} />
                  {m.acciones && m.acciones.length > 0 ? (
                    <View className="flex-row flex-wrap gap-1.5 pl-1">
                      {m.acciones.map((a) => (
                        <Pressable
                          accessibilityRole="button"
                          className="min-h-9 flex-row items-center justify-center rounded-xl border border-firma bg-tarjeta px-3"
                          key={a.id}
                          onPress={() => ejecutar(a)}
                        >
                          <Text className="font-texto-semi text-xs text-firma-texto" maxFontSizeMultiplier={1.3}>
                            {a.label} →
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                </View>
              ),
            )}
          </ScrollView>

          <View className="flex-row items-center gap-2">
            <View className="h-12 min-w-0 flex-1 flex-row items-center rounded-xl border border-linea-fuerte bg-tarjeta px-3">
              <TextInput
                className="flex-1 font-texto text-sm text-tinta"
                maxFontSizeMultiplier={1.3}
                onChangeText={setTexto}
                onSubmitEditing={() => responder(texto, buscarRespuesta(texto))}
                placeholder={t.assistant.placeholder}
                placeholderTextColor={mutedColor}
                returnKeyType="send"
                value={texto}
              />
            </View>
            <Pressable
              accessibilityLabel={t.assistant.send}
              accessibilityRole="button"
              className="h-12 w-12 items-center justify-center rounded-xl border border-dato-borde bg-dato-suave"
              onPress={() => responder(texto, buscarRespuesta(texto))}
            >
              <PaperPlaneRight color={tintColor} size={20} weight="fill" />
            </Pressable>
          </View>
          <Text className="text-center font-texto text-[10.5px] text-tinta-suave" maxFontSizeMultiplier={1.2}>
            {t.assistant.disclaimer}
          </Text>
          <SheetCloseButton onPress={cerrar} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

function Burbuja({ texto }: { texto: string }) {
  return (
    <View className="max-w-[92%] self-start rounded-2xl rounded-tl-sm border border-dato-borde bg-dato-suave px-3 py-2">
      <Text className="font-texto text-[13px] leading-[19px] text-tinta">{texto}</Text>
    </View>
  )
}
