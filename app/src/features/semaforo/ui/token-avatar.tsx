import { Text, View, Image } from 'react-native'
import { useState } from 'react'
import { cn } from 'heroui-native/utils'

import { NetworkSeal } from '@/features/semaforo/ui/network-seal'
import { inicialesToken } from '@/features/semaforo/util/presentacion'
import { useI18n } from '@/i18n'

const SOL_SYMBOLS = new Set(['SOL', 'WSOL'])

/**
 * Avatar del token con su imagen original (la que manda el servidor, campo `imagen`)
 * y el sello de red genérico abajo a la derecha (docs/MARCA.md §8.4).
 * Acepta una URL remota o un PNG local (`require(...)`). SOL no lleva sello: su imagen
 * ya es la marca de Solana. Sin imagen (o si la URL falla al cargar): iniciales cortas,
 * centradas y nunca recortadas, en un círculo gris con el sello.
 */
export function TokenAvatar({
  className,
  image,
  ringClassName = 'border-tarjeta',
  size = 40,
  symbol,
}: {
  className?: string
  image?: string | number | null
  ringClassName?: string
  size?: number
  symbol?: string | null
}) {
  const { t } = useI18n()
  const sealSize = Math.round(size * 0.4)
  const isSol = SOL_SYMBOLS.has((symbol ?? '').trim().toUpperCase())
  const showSeal = size >= 28 && !isSol
  const initials = inicialesToken(symbol)
  const fontSize = initials.length === 1 ? Math.round(size * 0.42) : Math.round(size * 0.3)
  const label = isSol ? 'SOL' : `${symbol ?? ''}, ${t.brand.networkSolana}`
  const imageKey = image === null || image === undefined ? null : String(image)
  const [failedKey, setFailedKey] = useState<string | null>(null)
  const showImage = imageKey !== null && failedKey !== imageKey

  return (
    <View
      accessibilityLabel={label}
      className={cn('items-center justify-center rounded-full border border-linea bg-tarjeta-alta', className)}
      style={{ height: size, width: size }}
    >
      {showImage ? (
        <Image
          accessibilityIgnoresInvertColors
          onError={() => setFailedKey(imageKey)}
          source={typeof image === 'number' ? image : { uri: String(image) }}
          style={{ borderRadius: size / 2, height: size, width: size }}
        />
      ) : (
        <Text
          allowFontScaling={false}
          className="text-center font-texto-fuerte text-tinta-media"
          numberOfLines={1}
          style={{ fontSize, includeFontPadding: false }}
        >
          {initials}
        </Text>
      )}
      {showSeal ? (
        <View
          className={cn('absolute items-center justify-center rounded-full border-2 bg-sello-fondo', ringClassName)}
          style={{ bottom: -2, height: sealSize + 4, right: -2, width: sealSize + 4 }}
        >
          <NetworkSeal size={sealSize} />
        </View>
      ) : null}
    </View>
  )
}
