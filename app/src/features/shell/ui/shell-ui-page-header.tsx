import { AppIcon, type AppIconName } from '@/features/semaforo/ui/app-icon'
import { fuente } from '@/features/shell/data-access/use-theme'
import type { ReactNode } from 'react'
import { Text, useWindowDimensions, View } from 'react-native'

export function ShellUiPageHeader({
  description = null,
  icon = null,
  title,
}: {
  description?: ReactNode | string
  icon?: ReactNode
  title: string
}) {
  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-3">
        {icon}
        <Text className="flex-1 font-titulo text-2xl text-tinta">{title}</Text>
      </View>
      {typeof description === 'string' ? (
        <Text className="font-cuerpo text-base leading-6 text-tinta-media">{description}</Text>
      ) : (
        description
      )}
    </View>
  )
}

export function ShellUiHeaderTitle({
  foregroundColor,
  icon,
  tintColor,
  title,
}: {
  foregroundColor: string
  icon: AppIconName
  tintColor: string
  title: string
}) {
  // Big system fonts pushed «Semáforo del proyecto» past the right edge: cap the width (back arrow + margins).
  const { width } = useWindowDimensions()
  return (
    <View style={{ alignItems: 'center', flexDirection: 'row', gap: 8, maxWidth: width - 96 }}>
      <AppIcon color={tintColor} name={icon} size={22} />
      <Text
        maxFontSizeMultiplier={1.2}
        numberOfLines={1}
        style={{ color: foregroundColor, flexShrink: 1, fontFamily: fuente.tituloSemi, fontSize: 19 }}
      >
        {title}
      </Text>
    </View>
  )
}
