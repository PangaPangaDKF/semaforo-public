import { BookOpenText } from 'phosphor-react-native'
import type { ReactNode } from 'react'
import { Pressable, Text } from 'react-native'

import { leccion } from '@/features/glossary/glossary-data.mjs'
import { openLesson } from '@/features/glossary/glossary-store'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

/**
 * Tap-to-Learn trigger (owner 2026-12-14): wraps a chip, badge or label so a tap opens the Gecko lesson for `id`
 * (glossary-data.mjs). A small book icon tells the user it is tappable; the wrapped content keeps its own look.
 */
export function LearnTerm({
  accessibilityLabel,
  children,
  className = '',
  id,
  iconSize = 13,
}: {
  accessibilityLabel?: string
  children: ReactNode
  className?: string
  id: string
  iconSize?: number
}) {
  const { t } = useI18n()
  const { mutedColor } = useTheme()
  return (
    <Pressable
      accessibilityHint={t.glossary.hint}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      className={`flex-row items-center gap-1 ${className}`}
      hitSlop={6}
      onPress={() => openLesson(id)}
    >
      {children}
      <BookOpenText color={mutedColor} size={iconSize} weight="bold" />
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
      iconSize={14}
      id={id}
    >
      <Text className="font-texto-semi text-[12.5px] text-tinta-media" maxFontSizeMultiplier={1.3}>
        {label ?? t.glossary.howItWorks}
      </Text>
    </LearnTerm>
  )
}
