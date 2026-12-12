import { View, type StyleProp, type ViewStyle } from 'react-native'
import { cn } from 'heroui-native/utils'

/** Bloque «esqueleto» del mismo tamaño que el contenido real, para que nada salte al llegar los datos. */
export function Skeleton({ className, style }: { className?: string; style?: StyleProp<ViewStyle> }) {
  return <View className={cn('rounded-md bg-tarjeta-alta', className)} style={style} />
}

/** Esqueleto de una pantalla de proyecto: avatar, barras y filas como las reales. */
export function ProjectSkeleton() {
  return (
    <View className="gap-4">
      <View className="flex-row items-center gap-3">
        <Skeleton className="h-12 w-12 rounded-full" />
        <View className="flex-1 gap-2">
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3 w-2/5" />
        </View>
      </View>
      <Skeleton className="h-20 rounded-2xl" />
      {[45, 35, 52, 30, 40, 48].map((width, index) => (
        <View className="gap-2" key={index}>
          <Skeleton className="h-3" style={{ width: `${width}%` }} />
          <Skeleton className="h-2 w-full" />
        </View>
      ))}
    </View>
  )
}
