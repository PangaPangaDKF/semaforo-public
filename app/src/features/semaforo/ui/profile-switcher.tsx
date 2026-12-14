import { cn } from 'heroui-native/utils'
import { Pressable, Text, View } from 'react-native'

import { useSemaforoRules } from '@/features/semaforo/data-access/semaforo-store'
import { PROFILE_PRESETS, type RuleProfileId } from '@/features/semaforo/util/rules'
import { useI18n } from '@/i18n'

const PRESETS: readonly Exclude<RuleProfileId, 'mio'>[] = ['prudente', 'normal', 'arriesgado']

/**
 * One switch for the rule profile, the same store as My rules: picking a profile here re-judges the token on
 * screen at once (the project query is keyed by the profile). «Mine» shows only when the user made his own numbers.
 */
export function ProfileSwitcher({ className }: { className?: string }) {
  const { t } = useI18n()
  const { rules, updateRulesState } = useSemaforoRules()
  const options: RuleProfileId[] = rules.selectedProfile === 'mio' ? [...PRESETS, 'mio'] : [...PRESETS]

  function select(profile: RuleProfileId) {
    if (profile === rules.selectedProfile) return
    if (profile === 'mio') return
    updateRulesState({ customNumbers: { ...PROFILE_PRESETS[profile] }, selectedProfile: profile })
  }

  return (
    <View className={cn('flex-row flex-wrap items-center gap-1.5', className)}>
      <Text className="font-texto text-[11px] text-tinta-suave">{t.sync.judgedWith}</Text>
      {options.map((profile) => {
        const selected = rules.selectedProfile === profile
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected }}
            className={cn(
              'min-h-8 justify-center rounded-full border px-2.5',
              selected ? 'border-dato-borde bg-dato-suave' : 'border-linea bg-transparent',
            )}
            hitSlop={6}
            key={profile}
            onPress={() => select(profile)}
          >
            {/* One line: Android measured «Risky» a hair short and broke it as «Risk/y» (owner photo 2026-12-14). */}
            <Text
              className={cn('font-texto-semi text-[11px]', selected ? 'text-dato' : 'text-tinta-media')}
              numberOfLines={1}
            >
              {t.profiles[profile]}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
