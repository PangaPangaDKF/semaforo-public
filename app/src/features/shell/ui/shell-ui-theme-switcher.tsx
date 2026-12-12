import { AppIcon, type AppIconName } from '@/features/semaforo/ui/app-icon'
import { cn } from 'heroui-native/utils'
import { Pressable, Text, View } from 'react-native'

import type { Theme } from '@/features/shell/data-access/use-theme'
import { setTheme, useTheme } from '@/features/shell/data-access/use-theme'
import { useI18n } from '@/i18n'

type ThemeIcon = AppIconName

const themeIcons: Record<Theme, ThemeIcon> = {
  dark: 'moon-outline',
  light: 'sunny-outline',
  system: 'phone-portrait-outline',
}

/** Apariencia: Claro (por defecto) · Oscuro · Sistema. La elección se guarda en MMKV. */
export function ShellUiThemeSwitcher() {
  const { activeTheme, themes } = useTheme()
  const { t } = useI18n()
  const labels: Record<Theme, string> = {
    dark: t.settings.themeDark,
    light: t.settings.themeLight,
    system: t.settings.themeSystem,
  }

  return (
    <View className="flex-row rounded-2xl border border-linea bg-tarjeta p-1">
      {themes.map((theme) => (
        <ThemeSwitcherItem
          icon={themeIcons[theme.name]}
          isSelected={activeTheme === theme.name}
          key={theme.name}
          label={labels[theme.name]}
          onPress={() => setTheme(theme.name)}
        />
      ))}
    </View>
  )
}

function ThemeSwitcherItem({
  icon,
  isSelected,
  label,
  onPress,
}: {
  icon: ThemeIcon
  isSelected: boolean
  label: string
  onPress(): void
}) {
  const { tintColor } = useTheme()

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      className={cn(
        'min-h-12 flex-1 items-center justify-center gap-1 rounded-xl px-2 py-2',
        isSelected ? 'border border-dato bg-dato-suave' : 'border border-transparent bg-transparent',
      )}
      onPress={onPress}
    >
      <AppIcon color={tintColor} name={icon} size={22} weight={isSelected ? 'fill' : 'regular'} />
      <Text className={cn('font-cuerpo-semi text-sm', isSelected ? 'text-dato' : 'text-tinta-suave')}>{label}</Text>
    </Pressable>
  )
}
