import { AppIcon, type AppIconName } from '@/features/semaforo/ui/app-icon'
import { BrandHairline } from '@/features/semaforo/ui/brand-header'
import type { BottomTabBarProps } from 'expo-router/js-tabs'
import { useEffect, useId } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg'
import { useCSSVariable } from 'uniwind'

import { splitAlpha } from '@/features/shell/ui/svg-color'
import { TourTarget } from '@/features/tour/tour-target'
import { useI18n } from '@/i18n'

type Significado = 'verde' | 'morado' | 'cian' | 'neutro'

type TabConfig = {
  icon: AppIconName
  label: string
  significado: Significado
}

type TabColors = Record<Significado, { brillo?: string; icono?: string; pildora: string }>

/**
 * Barra de pestañas de vidrio sobre la Aurora (§10 y ajustes del dueño):
 * línea de fusión de 2 px arriba, ícono Phosphor en «fill» sobre una píldora
 * con el brillo del color de SU significado y una transición corta (160 ms).
 */
export function ShellUiTabBar({ emitter, insets, navigateToTab, state }: BottomTabBarProps) {
  const { t } = useI18n()
  const [dato, firma, cian, neutro, texto2] = useCSSVariable([
    '--color-dato',
    '--color-firma-texto',
    '--color-cian',
    '--color-tinta-suave',
    '--color-tinta-media',
  ]) as (string | undefined)[]
  const [verdeBrillo, moradoBrillo, cianBrillo] = useCSSVariable([
    '--color-dato-fuerte',
    '--color-firma-alta',
    '--color-fusion-3',
  ]) as (string | undefined)[]

  const colors: TabColors = {
    cian: { brillo: cianBrillo, icono: cian, pildora: 'bg-cian-suave' },
    morado: { brillo: moradoBrillo, icono: firma, pildora: 'bg-firma-suave' },
    neutro: { brillo: neutro, icono: neutro, pildora: 'bg-tarjeta-alta' },
    verde: { brillo: verdeBrillo, icono: dato, pildora: 'bg-dato-suave' },
  }

  const config: Record<string, TabConfig> = {
    carteras: { icon: 'wallet-outline', label: t.carteras.title, significado: 'cian' },
    index: { icon: 'search', label: t.tabs.search, significado: 'verde' },
    rules: { icon: 'options', label: t.tabs.rules, significado: 'morado' },
    settings: { icon: 'settings', label: t.tabs.settings, significado: 'neutro' },
    watch: { icon: 'eye', label: t.tabs.watch, significado: 'verde' },
  }

  return (
    <View className="bg-barra-vidrio" style={{ paddingBottom: insets.bottom }}>
      <BrandHairline />
      <View className="h-[62px] flex-row items-center px-1">
        {state.routes.map((route, index) => {
          const active = state.index === index
          const tab = config[route.name] ?? { icon: 'search', label: route.name, significado: 'neutro' as const }

          return (
            <TourTarget className="flex-1" id={`tab-${route.name}`} key={route.key}>
              <TabItem
                active={active}
                colors={colors[tab.significado]}
                icon={tab.icon}
                inactiveColor={texto2}
                label={tab.label}
                onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
                onPress={() => {
                  const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
                  if (!active && !event.defaultPrevented) navigateToTab(route.key)
                }}
              />
            </TourTarget>
          )
        })}
      </View>
    </View>
  )
}

function TabItem({
  active,
  colors,
  icon,
  inactiveColor,
  label,
  onLongPress,
  onPress,
}: {
  active: boolean
  colors: TabColors[Significado]
  icon: AppIconName
  inactiveColor?: string
  label: string
  onLongPress(): void
  onPress(): void
}) {
  const progress = useSharedValue(active ? 1 : 0)

  useEffect(() => {
    progress.value = withTiming(active ? 1 : 0, { duration: 160 })
  }, [active, progress])

  const glowStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.9 + progress.value * 0.1 }],
  }))

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      className="flex-1 items-center justify-center gap-0.5 self-stretch"
      onLongPress={onLongPress}
      onPress={onPress}
    >
      <View
        className={`h-[30px] w-[46px] items-center justify-center overflow-hidden rounded-full ${
          active ? colors.pildora : 'bg-transparent'
        }`}
      >
        <Animated.View style={[StyleSheet.absoluteFill, glowStyle]}>
          <TabGlow color={colors.brillo} />
        </Animated.View>
        <AppIcon
          color={active ? colors.icono : inactiveColor}
          name={icon}
          size={22}
          weight={active ? 'fill' : 'regular'}
        />
      </View>
      <Text
        className={
          active ? 'font-cuerpo-fuerte text-[10.5px] text-tinta' : 'font-cuerpo text-[10.5px] text-tinta-media'
        }
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.15}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  )
}

function TabGlow({ color }: { color?: string }) {
  const { color: stopColor, opacity } = splitAlpha(color, 'currentColor')
  const id = `pildora-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <Svg height="100%" width="100%">
      <Defs>
        <RadialGradient id={id}>
          <Stop offset="0" stopColor={stopColor} stopOpacity={0.5 * opacity} />
          <Stop offset="0.6" stopColor={stopColor} stopOpacity={0.22 * opacity} />
          <Stop offset="1" stopColor={stopColor} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={23} cy={15} fill={`url(#${id})`} rx={23} ry={15} />
    </Svg>
  )
}
