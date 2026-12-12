import { useEffect, useRef, type ComponentRef, type PropsWithChildren } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'

import { registerTourTarget } from '@/features/tour/tour-store'

/** Marks a piece of the screen the gecko can point at; it only measures itself, it changes nothing. */
export function TourTarget({
  children,
  className,
  id,
  style,
}: PropsWithChildren<{ className?: string; id: string; style?: StyleProp<ViewStyle> }>) {
  const ref = useRef<ComponentRef<typeof View>>(null)

  useEffect(
    () =>
      registerTourTarget(
        id,
        () =>
          new Promise((resolve) => {
            const node = ref.current
            if (!node) {
              resolve(null)
              return
            }
            node.measureInWindow((x: number, y: number, width: number, height: number) =>
              resolve(width > 0 && height > 0 ? { height, width, x, y } : null),
            )
          }),
      ),
    [id],
  )

  return (
    <View className={className} collapsable={false} ref={ref} style={style}>
      {children}
    </View>
  )
}
