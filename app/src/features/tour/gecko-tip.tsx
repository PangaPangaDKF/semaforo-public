import { Text, View } from 'react-native'

import { GeckoMascot, type GeckoMood, type GeckoTone } from '@/features/tour/gecko-mascot'

/**
 * A small gecko that explains the thing next to it, in plain words (owner 2026-12-12: «a little gecko
 * explaining, more educational, not like the tour»). It never dims the screen and never blocks a tap.
 */
export function GeckoTip({
  mood = 'happy',
  text,
  title,
  tone,
}: {
  mood?: GeckoMood
  text: string
  title?: string
  tone?: GeckoTone
}) {
  return (
    <View className="flex-row items-start gap-2">
      <GeckoMascot mood={mood} size={40} still tone={tone} />
      <View className="min-w-0 flex-1 gap-0.5 rounded-2xl rounded-tl-sm border border-dato-borde bg-dato-suave px-3 py-2">
        {title ? <Text className="font-texto-fuerte text-[13px] text-dato">{title}</Text> : null}
        <Text className="font-texto text-[13.5px] leading-[19px] text-tinta-media">{text}</Text>
      </View>
    </View>
  )
}
