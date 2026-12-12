import { useContext, useEffect, useRef, type ComponentRef, type PropsWithChildren } from 'react'
import { Dimensions, View, type StyleProp, type ViewStyle } from 'react-native'

import { TourScrollContext } from '@/features/tour/tour-scroll'
import { registerTourTarget, type TourRect } from '@/features/tour/tour-store'

const SCROLL_SETTLE_MS = 220

/**
 * Marks a piece of the screen the gecko can point at; it only measures itself, it changes nothing. When the piece is
 * below (or above) the visible part of its page, it scrolls the page first so the spotlight is on screen.
 */
export function TourTarget({
  children,
  className,
  id,
  style,
}: PropsWithChildren<{ className?: string; id: string; style?: StyleProp<ViewStyle> }>) {
  const ref = useRef<ComponentRef<typeof View>>(null)
  const scroller = useContext(TourScrollContext)

  useEffect(() => {
    function measureOnce(): Promise<TourRect | null> {
      return new Promise((resolve) => {
        const node = ref.current
        if (!node) {
          resolve(null)
          return
        }
        node.measureInWindow((x: number, y: number, width: number, height: number) =>
          resolve(width > 0 && height > 0 ? { height, width, x, y } : null),
        )
      })
    }

    return registerTourTarget(id, async () => {
      const first = await measureOnce()
      if (!first || !scroller) return first
      const H = Dimensions.get('window').height
      const visible = first.y >= 56 && first.y + Math.min(first.height, H * 0.45) <= H - 150
      if (visible) return first
      scroller.scrollBy(first.y - H * 0.24)
      await new Promise((r) => setTimeout(r, SCROLL_SETTLE_MS))
      return measureOnce()
    })
  }, [id, scroller])

  return (
    <View className={className} collapsable={false} ref={ref} style={style}>
      {children}
    </View>
  )
}
