import { AppIcon, type AppIconName } from '@/features/semaforo/ui/app-icon'
import { useId } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Defs, Ellipse, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg'
import { cn } from 'heroui-native/utils'
import { useCSSVariable } from 'uniwind'

import { usePressMotion } from '@/features/semaforo/ui/motion'

type IconName = AppIconName

const RING_OFFSETS = [0.08, 0.3, 0.5, 0.6, 0.72, 0.97]

/**
 * Nivel 1: la billetera firma. Relleno con el degradado vivo de §10, anillo con el
 * degradado oficial de Solana y brillo morado→cian dibujado (Android no tiene
 * sombras de color: §10.5). Máximo UN botón de firma por pantalla.
 * Al tocarlo, botón y brillo bajan juntos (usePressMotion): el dedo siente la respuesta.
 */
export function SignatureButton({
  className,
  disabled,
  icon = 'wallet-outline',
  label,
  loadingLabel,
  loading,
  onPress,
}: {
  className?: string
  disabled?: boolean
  icon?: IconName
  label: string
  loading?: boolean
  loadingLabel?: string
  onPress(): void
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [relleno1, relleno2, relleno3, brilloMorado] = useCSSVariable([
    '--color-firma-relleno-1',
    '--color-firma-relleno-2',
    '--color-firma-relleno-3',
    '--color-firma-alta',
  ]) as (string | undefined)[]
  const ring = useCSSVariable([
    '--color-solana-1',
    '--color-solana-2',
    '--color-solana-3',
    '--color-solana-4',
    '--color-solana-5',
    '--color-solana-6',
  ]) as (string | undefined)[]
  const ink = useCSSVariable('--color-firma-tinta') as string | undefined
  const press = usePressMotion(0.97)

  const fillId = `firma-relleno-${uid}`
  const ringId = `firma-anillo-${uid}`
  const glowId = `firma-brillo-${uid}`

  return (
    <View className={cn('relative', className)}>
      <Animated.View style={press.style}>
        <Svg
          height="100%"
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { transform: [{ scaleX: 1.02 }, { scaleY: 1.12 }] }]}
          width="100%"
        >
          <Defs>
            <RadialGradient id={glowId}>
              <Stop offset="0" stopColor={brilloMorado ?? 'currentColor'} stopOpacity={0.6} />
              <Stop offset="0.55" stopColor={brilloMorado ?? 'currentColor'} stopOpacity={0.25} />
              <Stop offset="1" stopColor={brilloMorado ?? 'currentColor'} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx="50%" cy="55%" fill={`url(#${glowId})`} rx="50%" ry="50%" />
        </Svg>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: Boolean(loading), disabled: Boolean(disabled) }}
          disabled={disabled}
          onPress={onPress}
          onPressIn={press.onPressIn}
          onPressOut={press.onPressOut}
          className={cn('overflow-hidden rounded-2xl', disabled ? 'opacity-50' : '')}
          style={{ minHeight: 52 }}
        >
          <Svg height="100%" pointerEvents="none" style={StyleSheet.absoluteFill} width="100%">
            <Defs>
              <LinearGradient id={fillId} x1="0" x2="1" y1="0" y2="0">
                <Stop offset="0" stopColor={relleno1 ?? 'currentColor'} />
                <Stop offset="0.55" stopColor={relleno2 ?? 'currentColor'} />
                <Stop offset="1" stopColor={relleno3 ?? 'currentColor'} />
              </LinearGradient>
              <LinearGradient id={ringId} x1="0" x2="1" y1="0" y2="1">
                {ring.map((color, index) => (
                  <Stop key={index} offset={RING_OFFSETS[index]} stopColor={color ?? 'currentColor'} />
                ))}
              </LinearGradient>
            </Defs>
            <Rect fill={`url(#${fillId})`} height="100%" width="100%" />
            <Rect fill="none" height="100%" rx={16} stroke={`url(#${ringId})`} strokeWidth={2.5} width="100%" />
          </Svg>
          <View className="min-h-12 flex-row items-center justify-center gap-2 px-4 py-3">
            <AppIcon color={ink ?? 'white'} name={icon} size={18} />
            <Text className="font-cuerpo-semi text-base text-firma-tinta">
              {loading ? (loadingLabel ?? label) : label}
            </Text>
          </View>
        </Pressable>
      </Animated.View>
    </View>
  )
}

/**
 * Nivel 2: acción de datos (Coingecko) que NO firma: buscar, vigilar, avisar.
 * Verde tonal con texto oscuro/verde; nunca se usa para el veredicto.
 */
export function DataButton({
  active,
  className,
  icon,
  label,
  onPress,
}: {
  active?: boolean
  className?: string
  icon?: IconName
  label: string
  onPress(): void
}) {
  const [dato, datoTinta] = useCSSVariable(['--color-dato', '--color-dato-tinta']) as (string | undefined)[]
  const press = usePressMotion(0.97)

  return (
    <View className={className}>
      <Animated.View style={[styles.grow, press.style]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: Boolean(active) }}
          onPress={onPress}
          onPressIn={press.onPressIn}
          onPressOut={press.onPressOut}
          className={cn(
            'min-h-12 grow flex-row items-center justify-center gap-2 rounded-xl border border-dato-borde px-4',
            active ? 'bg-dato-fuerte' : 'bg-dato-suave',
          )}
        >
          {icon ? <AppIcon color={active ? datoTinta : dato} name={icon} size={18} /> : null}
          <Text className={cn('font-cuerpo-semi text-sm', active ? 'text-dato-tinta' : 'text-dato')}>{label}</Text>
        </Pressable>
      </Animated.View>
    </View>
  )
}

/** Nivel 3: navegación o cancelar. Sin color de marca. */
export function NeutralButton({
  className,
  icon,
  label,
  onPress,
}: {
  className?: string
  icon?: IconName
  label: string
  onPress(): void
}) {
  const muted = useCSSVariable('--color-tinta-media') as string | undefined
  const press = usePressMotion(0.98)

  return (
    <View className={className}>
      <Animated.View style={[styles.grow, press.style]}>
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          onPressIn={press.onPressIn}
          onPressOut={press.onPressOut}
          className="min-h-11 grow flex-row items-center justify-center gap-2 rounded-xl px-4"
        >
          {icon ? <AppIcon color={muted ?? 'currentColor'} name={icon} size={18} /> : null}
          <Text className="font-cuerpo-semi text-sm text-tinta-media">{label}</Text>
        </Pressable>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  /** Capa animada que crece con la altura mínima que pida quien usa el botón (min-h-12, self-stretch…). */
  grow: { flexGrow: 1 },
})
