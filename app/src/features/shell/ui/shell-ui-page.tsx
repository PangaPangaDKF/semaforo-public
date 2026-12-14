import { View, ScrollView, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native'
import { useMemo, useRef, type ComponentRef, type PropsWithChildren } from 'react'
import { cn } from 'heroui-native/utils'

import { TourScrollContext, type TourScroller } from '@/features/tour/tour-scroll'

type ShellUiPageProps = PropsWithChildren<{
  centered?: boolean
  contentClassName?: string
  contentContainerClassName?: string
}>

export function ShellUiPage({ centered, contentClassName, contentContainerClassName, children }: ShellUiPageProps) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const offsetRef = useRef(0)
  // pb-24: room under the last item for the floating Gecko assistant button.
  // Lets the gecko tour scroll a piece below the fold into view (features/tour/tour-target.tsx).
  const scroller = useMemo<TourScroller>(
    () => ({
      scrollBy: (dy) => {
        // Android often fires no onScroll for a non-animated scrollTo: keep the offset ourselves (Gemini review).
        const nextY = Math.max(0, offsetRef.current + dy)
        offsetRef.current = nextY
        scrollRef.current?.scrollTo({ animated: false, y: nextY })
      },
    }),
    [],
  )

  function onScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    offsetRef.current = e.nativeEvent.contentOffset.y
  }

  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{ flexGrow: 1 }}
      contentContainerClassName={cn(
        'gap-6 px-4 pt-2 pb-24',
        {
          'flex-grow justify-center ': centered,
        },
        contentContainerClassName,
      )}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      onScroll={onScroll}
      ref={scrollRef}
      scrollEventThrottle={32}
    >
      <TourScrollContext.Provider value={scroller}>
        <View className={cn('gap-6', contentClassName)}>{children}</View>
      </TourScrollContext.Provider>
    </ScrollView>
  )
}
