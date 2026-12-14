import { Pressable, Text } from 'react-native'

import { useI18n } from '@/i18n'

/**
 * The one «Close» of every bottom sheet (Gemini consistency pass 2026-12-14): full width, 48 px tall, bordered,
 * centered semibold label. Pair it with the sheet footer padding `Math.max(insets.bottom, 16) + 12` so it never sits
 * under Android's navigation buttons.
 */
export function SheetCloseButton({ onPress, label }: { onPress(): void; label?: string }) {
  const { t } = useI18n()
  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-[48px] items-center justify-center self-stretch rounded-2xl border border-linea bg-tarjeta px-4 active:opacity-70"
      onPress={onPress}
    >
      <Text className="text-center font-texto-semi text-base text-tinta" maxFontSizeMultiplier={1.3}>
        {label ?? t.common.close}
      </Text>
    </Pressable>
  )
}

/** Bottom padding of a sheet footer, so its last button clears Android's navigation buttons. */
export const sheetFooterPadding = (insetBottom: number) => Math.max(insetBottom, 16) + 12
