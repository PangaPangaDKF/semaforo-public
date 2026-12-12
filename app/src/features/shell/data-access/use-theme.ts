import * as SystemUI from 'expo-system-ui'
import { useEffect } from 'react'
import { createMMKV } from 'react-native-mmkv'
import { Uniwind, useCSSVariable, useUniwind } from 'uniwind'

export type Theme = 'dark' | 'light' | 'system'
export type ThemeOption = { label: string; name: Theme }

/** Font tokens of the design system (docs/MARCA.md §8.2), mirrored from `src/global.css`. */
export const fuente = {
  titulo: 'SpaceGrotesk_700Bold',
  tituloSemi: 'SpaceGrotesk_600SemiBold',
  texto: 'Manrope_400Regular',
  textoMedia: 'Manrope_500Medium',
  textoSemi: 'Manrope_600SemiBold',
  textoFuerte: 'Manrope_700Bold',
  mono: 'JetBrainsMono_500Medium',
} as const

/** Claro es el tema por defecto (docs/MARCA.md §10.3); la elección vive en el teléfono, en MMKV. */
const themeStorage = createMMKV({ id: 'semaforo-tema' })
const THEME_KEY = 'semaforo:tema'

const themes: ThemeOption[] = [
  { label: 'Claro', name: 'light' },
  { label: 'Oscuro', name: 'dark' },
  { label: 'Sistema', name: 'system' },
]

function loadSavedTheme(): Theme {
  const saved = themeStorage.getString(THEME_KEY)
  return saved === 'dark' || saved === 'light' || saved === 'system' ? saved : 'light'
}

// Se aplica antes del primer dibujo para no enseñar el tema del sistema un instante.
Uniwind.setTheme(loadSavedTheme())

export interface UseThemeResult {
  activeTheme: Theme
  backgroundColor: string
  borderColor: string
  foregroundColor: string
  fuente: typeof fuente
  iconColor: { default: string; selected: string }
  indicatorColor: string
  isDark: boolean
  isLight: boolean
  mutedColor: string
  navigationHeaderOptions: {
    headerShadowVisible: false
    headerStyle: { backgroundColor: string }
    headerTitleAlign: 'left'
    headerTintColor: string
    headerTitleStyle: { color: string }
  }
  theme: 'dark' | 'light'
  themes: ThemeOption[]
  tintColor: string
}

export function setTheme(theme: Theme) {
  themeStorage.set(THEME_KEY, theme)
  Uniwind.setTheme(theme)
}

/**
 * Brand-aware theme hook. Every colour comes from the single theme file
 * (`src/global.css`) by its semantic name, never from a literal in a screen.
 */
export function useTheme(): UseThemeResult {
  const { hasAdaptiveThemes, theme } = useUniwind()
  const isDark = theme === 'dark'
  const isLight = theme === 'light'

  const [backgroundColor, foregroundColor, mutedColor, tintColor, firmaColor, indicatorColor, borderColor] =
    useCSSVariable([
      '--color-lienzo',
      '--color-tinta',
      '--color-tinta-suave',
      '--color-dato',
      '--color-firma',
      '--color-dato-suave',
      '--color-linea',
    ]) as (string | undefined)[]

  const bg = backgroundColor ?? ''
  const fg = foregroundColor ?? ''
  const muted = mutedColor ?? ''
  const tint = tintColor ?? ''
  const firma = firmaColor ?? ''
  const indicator = indicatorColor ?? ''
  const border = borderColor ?? ''

  useEffect(() => {
    if (bg) void SystemUI.setBackgroundColorAsync(bg)
  }, [bg])

  return {
    activeTheme: hasAdaptiveThemes ? 'system' : theme,
    backgroundColor: bg,
    borderColor: border,
    foregroundColor: fg,
    fuente,
    iconColor: { default: muted, selected: firma },
    indicatorColor: indicator,
    isDark,
    isLight,
    mutedColor: muted,
    navigationHeaderOptions: {
      headerShadowVisible: false,
      headerStyle: { backgroundColor: 'transparent' },
      headerTitleAlign: 'left',
      headerTintColor: tint,
      headerTitleStyle: { color: fg },
    },
    theme,
    themes,
    tintColor: tint,
  }
}
