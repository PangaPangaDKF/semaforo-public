import { BookOpenText } from 'phosphor-react-native'
import type { ReactNode } from 'react'
import { Pressable } from 'react-native'

import { openLesson } from '@/features/glossary/glossary-store'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

/**
 * Tap-to-Learn trigger (owner 2026-12-14): wraps a chip, badge or label so a tap opens the Gecko lesson for `id`
 * (glossary-data.mjs). A small book icon tells the user it is tappable; the wrapped content keeps its own look.
 */
export function LearnTerm({
  children,
  className = '',
  id,
  iconSize = 13,
}: {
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
