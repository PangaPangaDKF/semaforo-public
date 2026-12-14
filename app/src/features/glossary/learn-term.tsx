import { BookOpenText } from 'phosphor-react-native'
import type { ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'

import { leccion } from '@/features/glossary/glossary-data.mjs'
import { openLesson } from '@/features/glossary/glossary-store'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

/**
 * Tap-to-Learn trigger (owner 2026-12-14): wraps a chip, badge or label so a tap opens the Gecko lesson for `id`
 * (glossary-data.mjs). The book sits in a small tinted pill (Gemini 2026-12-14: a grey outline did not read as
 * tappable); the wrapped content keeps its own look and the pill stays centred on it.
 */
export function LearnTerm({
  accessibilityLabel,
  children,
  className = '',
  id,
  iconSize = 15,
}: {
  accessibilityLabel?: string
  children: ReactNode
  className?: string
  id: string
  iconSize?: number
}) {
  const { t } = useI18n()
  const { tintColor } = useTheme()
  return (
    <Pressable
      accessibilityHint={t.glossary.hint}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      // flex-wrap: the title is measured at its real width, so the 📖 pill sits right after the last word instead of
      // floating at the far right of a shrunk box (owner photos 2026-12-14: «The / developer      📖»).
      className={`flex-row flex-wrap items-center gap-1 ${className}`}
      hitSlop={8}
      onPress={() => openLesson(id)}
    >
      {children}
      <View
        className="items-center justify-center rounded-full border border-dato-borde bg-dato-suave"
        style={{ height: iconSize + 9, width: iconSize + 9 }}
      >
        <BookOpenText color={tintColor} size={iconSize} weight="bold" />
      </View>
    </Pressable>
  )
}

/** «How it works 📖» next to a feature button (a lesson link must never sit inside another button). */
export function LearnHow({ id, className = '', label }: { id: string; className?: string; label?: string }) {
  const { lang, t } = useI18n()
  const tema = leccion(id)?.term[lang === 'es' ? 'es' : 'en']
  return (
    <LearnTerm
      accessibilityLabel={tema ? `${t.glossary.howItWorks}: ${tema}` : t.glossary.howItWorks}
      className={`min-h-9 self-center px-2 ${className}`}
      iconSize={15}
      id={id}
    >
      <Text className="font-texto-semi text-[12.5px] text-tinta-media" maxFontSizeMultiplier={1.3}>
        {label ?? t.glossary.howItWorks}
      </Text>
    </LearnTerm>
  )
}
