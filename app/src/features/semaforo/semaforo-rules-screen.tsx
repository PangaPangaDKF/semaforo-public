import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Input } from 'heroui-native/input'
import { cn } from 'heroui-native/utils'
import { useStore } from '@nanostores/react'
import { CaretDown, CaretUp, Check } from 'phosphor-react-native'
import { useEffect, useState } from 'react'
import { Modal, Pressable, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { requestAlertsPermissionAndRegisterTask } from '@/features/semaforo/data-access/alerts-task'
import { useSemaforoRules, useSemaforoWatch } from '@/features/semaforo/data-access/semaforo-store'
import { saveRulesOnSolana } from '@/features/semaforo/data-access/solana-actions'
import { describeAppError } from '@/features/semaforo/ui/api-error-banner'
import { DataButton, SignatureButton } from '@/features/semaforo/ui/app-buttons'
import { BrandHeader } from '@/features/semaforo/ui/brand-header'
import { ConfirmSignSheet } from '@/features/semaforo/ui/confirm-sign-sheet'
import { RulesImpactPanel } from '@/features/semaforo/ui/rules-impact-panel'
import { buildRulesMemo } from '@/features/semaforo/util/memo'
import {
  PROFILE_FIELD_LIMITS,
  PROFILE_PRESETS,
  getEffectiveProfileNumbers,
  validateProfileNumbers,
  type ProfileNumberKey,
  type RuleProfileId,
} from '@/features/semaforo/util/rules'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useAuroraVariante } from '@/features/shell/data-access/use-aurora-variante'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { $tour, TOUR_STEPS } from '@/features/tour/tour-store'
import { TourTarget } from '@/features/tour/tour-target'
import { GeckoPose } from '@/features/tour/gecko-pose'
import { useI18n } from '@/i18n'
import { LearnHow, LearnTerm } from '@/features/glossary/learn-term'

const PROFILE_TABS: readonly RuleProfileId[] = ['prudente', 'normal', 'arriesgado', 'mio']

const ORDERED_RULE_FIELDS: readonly ProfileNumberKey[] = [
  'devMaxPct',
  'top10Amarillo',
  'top10Rojo',
  'liquidezAmarilla',
  'liquidezRoja',
  'edadMinDias',
  'gtMin',
  'ventaMaxPct',
]

/** Rule field -> its Tap-to-Learn lesson (glossary-data.mjs). */
const LECCION_DE_REGLA: Partial<Record<string, string>> = {
  devMaxPct: 'creator_wallet',
  edadMinDias: 'market_age',
  gtMin: 'gt_score',
  liquidezAmarilla: 'liquidity',
  liquidezRoja: 'liquidity',
  top10Amarillo: 'top_holders',
  top10Rojo: 'top_holders',
  ventaMaxPct: 'sell_pressure',
}

export function SemaforoRulesScreen() {
  useAuroraVariante(5)
  const { t } = useI18n()
  const { mutedColor, tintColor } = useTheme()
  const wallet = useMobileWallet()
  // The 8 numbers sit in a closed «Advanced» section (Gemini 2026-12-14: beginners see the profiles first). The
  // gecko tour step «rules» points at the first number, so the section opens by itself while that step is shown.
  const [avanzadoAbierto, setAvanzadoAbierto] = useState(false)
  const tour = useStore($tour)
  const tourEnReglas = tour.active && TOUR_STEPS[tour.index]?.id === 'rules'
  const { client, cluster } = useAppCluster()
  const { rules, updateRulesState } = useSemaforoRules()
  const { watch } = useSemaforoWatch()

  const effectiveNumbers = getEffectiveProfileNumbers(rules.selectedProfile, rules.customNumbers)
  const [drafts, setDrafts] = useState<Record<ProfileNumberKey, string>>(
    () =>
      Object.fromEntries(ORDERED_RULE_FIELDS.map((k) => [k, String(effectiveNumbers[k])])) as Record<
        ProfileNumberKey,
        string
      >,
  )
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ProfileNumberKey, string>>>({})
  const [memoPreview, setMemoPreview] = useState<string>('')
  const [isSavingChain, setIsSavingChain] = useState(false)
  const [chainFeedback, setChainFeedback] = useState<string | null>(null)
  const [explainModalOpen, setExplainModalOpen] = useState(false)
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false)
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null)

  // The profile can also change from a token page (ProfileSwitcher): keep these fields in step with the store.
  // React's «adjust state when a value changes» pattern (during render, no effect).
  const effectiveKey = JSON.stringify(effectiveNumbers)
  const [syncedKey, setSyncedKey] = useState(effectiveKey)
  if (syncedKey !== effectiveKey) {
    setSyncedKey(effectiveKey)
    const draftsMatch = ORDERED_RULE_FIELDS.every((k) => Number(drafts[k]) === effectiveNumbers[k])
    if (!draftsMatch && Object.keys(fieldErrors).length === 0) {
      setDrafts(
        Object.fromEntries(ORDERED_RULE_FIELDS.map((k) => [k, String(effectiveNumbers[k])])) as Record<
          ProfileNumberKey,
          string
        >,
      )
    }
  }

  useEffect(() => {
    let active = true
    void buildRulesMemo({
      alertRed: rules.alertRed,
      alertYellow: rules.alertYellow,
      customNumbers: rules.customNumbers,
      selectedProfile: rules.selectedProfile,
    }).then((res) => {
      if (active) setMemoPreview(res.memo)
    })
    return () => {
      active = false
    }
  }, [rules.alertRed, rules.alertYellow, rules.customNumbers, rules.selectedProfile])

  function handleSelectProfile(profile: RuleProfileId) {
    if (profile === 'prudente' || profile === 'normal' || profile === 'arriesgado') {
      const preset = { ...PROFILE_PRESETS[profile] }
      setDrafts(
        Object.fromEntries(ORDERED_RULE_FIELDS.map((k) => [k, String(preset[k])])) as Record<ProfileNumberKey, string>,
      )
      setFieldErrors({})
      updateRulesState({
        customNumbers: preset,
        selectedProfile: profile,
      })
    } else {
      const nums = getEffectiveProfileNumbers('mio', rules.customNumbers)
      setDrafts(
        Object.fromEntries(ORDERED_RULE_FIELDS.map((k) => [k, String(nums[k])])) as Record<ProfileNumberKey, string>,
      )
      setFieldErrors({})
      updateRulesState({ selectedProfile: 'mio' })
    }
  }

  function handleChangeNumber(key: ProfileNumberKey, rawText: string) {
    const nextDrafts = { ...drafts, [key]: rawText }
    setDrafts(nextDrafts)

    const validation = validateProfileNumbers(nextDrafts)
    if (!validation.ok) {
      setFieldErrors(validation.errors)
      return
    }
    setFieldErrors({})
    updateRulesState({
      customNumbers: validation.value,
      selectedProfile: 'mio',
    })
  }

  async function handleConfirmEnableAlerts() {
    setExplainModalOpen(false)
    setNotifFeedback(null)
    const granted = await requestAlertsPermissionAndRegisterTask()
    if (!granted) {
      setNotifFeedback(t.rules.notifDenied)
    }
  }

  async function handleSaveOnSolana() {
    const validation = validateProfileNumbers(drafts)
    if (!validation.ok) {
      setFieldErrors(validation.errors)
      setConfirmSaveOpen(false)
      return
    }

    setIsSavingChain(true)
    setChainFeedback(null)
    try {
      await saveRulesOnSolana({
        client,
        rules,
        wallet,
      })
    } catch (err) {
      setChainFeedback(describeAppError(err, t.errors))
    } finally {
      setIsSavingChain(false)
      setConfirmSaveOpen(false)
    }
  }

  return (
    <ShellUiPage>
      <BrandHeader subtitle={t.rules.subtitle} title={t.rules.title} />
      <LearnHow className="-mt-2 self-start" id="feature_my_rules" />

      <View className="gap-3 rounded-2xl border border-linea bg-tarjeta p-4">
        <Text className="font-titulo-semi text-base text-tinta">{t.rules.profileLabel}</Text>
        <View className="flex-row flex-wrap gap-2">
          {PROFILE_TABS.map((profileId) => {
            const selected = rules.selectedProfile === profileId
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={cn(
                  'min-h-11 flex-row items-center justify-center gap-1 rounded-full border px-4',
                  selected ? 'border-dato-borde bg-dato-suave' : 'border-linea bg-transparent',
                )}
                key={profileId}
                onPress={() => handleSelectProfile(profileId)}
              >
                {selected ? <Check color={tintColor} size={15} weight="bold" /> : null}
                <Text className={cn('font-texto-semi text-sm', selected ? 'text-dato' : 'text-tinta-media')}>
                  {t.profiles[profileId]}
                </Text>
              </Pressable>
            )
          })}
        </View>
        <Text className="font-texto text-[12.5px] leading-[18px] text-tinta-media" maxFontSizeMultiplier={1.3}>
          {t.rules.profileExplain[rules.selectedProfile]}
        </Text>
      </View>

      <RulesImpactPanel />

      <View className="gap-4 rounded-2xl border border-linea bg-tarjeta p-4">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: avanzadoAbierto || tourEnReglas }}
          className="min-h-11 flex-row items-center justify-between gap-2"
          onPress={() => setAvanzadoAbierto((v) => !v)}
        >
          <View className="min-w-0 flex-1 gap-0.5">
            <Text className="font-titulo-semi text-base text-tinta" maxFontSizeMultiplier={1.3}>
              {t.rules.advancedTitle}
            </Text>
            <Text className="font-texto text-[11.5px] leading-4 text-tinta-suave" maxFontSizeMultiplier={1.3}>
              {t.rules.advancedHint}
            </Text>
          </View>
          {avanzadoAbierto || tourEnReglas ? (
            <CaretUp color={mutedColor} size={18} weight="bold" />
          ) : (
            <CaretDown color={mutedColor} size={18} weight="bold" />
          )}
        </Pressable>
        {avanzadoAbierto || tourEnReglas ? (
          <>
            <View className="flex-row items-center justify-between border-b border-linea pb-3">
              <Text className="font-cuerpo text-sm text-tinta-media">{t.rules.fixedCreatorSell}</Text>
              <Text className="font-cuerpo-semi text-sm text-tinta">{t.rules.fixedYes}</Text>
            </View>

            {ORDERED_RULE_FIELDS.map((fieldKey) => {
              const errCode = fieldErrors[fieldKey] as keyof typeof t.rules.validation | undefined
              const limits = PROFILE_FIELD_LIMITS[fieldKey]
              const numericValue = Number(drafts[fieldKey])
              const sliderValue = Number.isFinite(numericValue)
                ? Math.max(limits.min, Math.min(limits.max, numericValue))
                : limits.min
              // devMaxPct: holding more is yellow on the server (a sale is red, but that is not this number).
              const isRedRule = fieldKey === 'top10Rojo' || fieldKey === 'liquidezRoja'
              // Every rule says WHY it matters (Gemini review 2026-12-13: beginners did not know what 7 of 8 numbers meant).
              const explain = t.rules.explain[fieldKey]
              return (
                <TourTarget
                  className="gap-1"
                  id={fieldKey === 'devMaxPct' ? 'rules-first' : `rules-${fieldKey}`}
                  key={fieldKey}
                >
                  <View className="flex-row items-center gap-2">
                    {LECCION_DE_REGLA[fieldKey] ? (
                      <LearnTerm className="min-w-0 flex-1" id={LECCION_DE_REGLA[fieldKey]}>
                        <Text className="shrink font-texto text-[12.5px] text-tinta-media">
                          {t.rules.fields[fieldKey]}
                        </Text>
                      </LearnTerm>
                    ) : (
                      <Text className="flex-1 font-texto text-[12.5px] text-tinta-media">
                        {t.rules.fields[fieldKey]}
                      </Text>
                    )}
                    {/* Wider box: big fonts clipped «959200» on the left. */}
                    <View className="w-32">
                      <Input
                        keyboardType="numeric"
                        onChangeText={(val) => handleChangeNumber(fieldKey, val)}
                        value={drafts[fieldKey]}
                      />
                    </View>
                  </View>
                  <RuleSlider
                    max={limits.max}
                    min={limits.min}
                    onChange={(next) => handleChangeNumber(fieldKey, String(next))}
                    value={sliderValue}
                  />
                  {explain ? (
                    <View className="flex-row items-start gap-1">
                      <Text
                        className={cn(
                          'font-texto-fuerte text-[11px]',
                          isRedRule ? 'text-veredicto-salir' : 'text-veredicto-ojo',
                        )}
                      >
                        {isRedRule ? '✕' : '!'}
                      </Text>
                      <Text className="flex-1 font-texto text-[11px] leading-4 text-tinta-suave">{explain}</Text>
                    </View>
                  ) : null}
                  {errCode ? (
                    <Text className="font-texto text-xs text-veredicto-salir">
                      {t.rules.validation[errCode] ?? t.rules.validation.invalid_number}
                    </Text>
                  ) : null}
                </TourTarget>
              )
            })}
          </>
        ) : null}
      </View>

      <View className="gap-3 rounded-2xl border border-linea bg-tarjeta p-4">
        <Text className="font-cuerpo-semi text-sm text-tinta">{t.rules.alertTurnLabel}</Text>
        <Text className="font-texto text-[11px] leading-4 text-tinta-suave">{t.rules.alertExplain}</Text>
        <View className="flex-row flex-wrap gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: rules.alertRed && rules.alertYellow }}
            className={cn(
              'min-h-11 justify-center rounded-full border px-4',
              rules.alertRed && rules.alertYellow ? 'border-dato-borde bg-dato-suave' : 'border-linea',
            )}
            onPress={() => updateRulesState({ alertRed: true, alertYellow: true })}
          >
            <Text
              className={cn(
                'font-cuerpo-semi text-sm',
                rules.alertRed && rules.alertYellow ? 'text-dato' : 'text-tinta-media',
              )}
            >
              {t.rules.alertRedAndYellow}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: rules.alertRed && !rules.alertYellow }}
            className={cn(
              'min-h-11 justify-center rounded-full border px-4',
              rules.alertRed && !rules.alertYellow ? 'border-dato-borde bg-dato-suave' : 'border-linea',
            )}
            onPress={() => updateRulesState({ alertRed: true, alertYellow: false })}
          >
            <Text
              className={cn(
                'font-cuerpo-semi text-sm',
                rules.alertRed && !rules.alertYellow ? 'text-dato' : 'text-tinta-media',
              )}
            >
              {t.rules.alertRedOnly}
            </Text>
          </Pressable>
        </View>

        {watch.alertsEnabled ? (
          <View className="self-start rounded-full bg-veredicto-ok-suave px-2 py-1">
            <Text className="font-cuerpo-semi text-xs text-veredicto-ok">{t.rules.alertsEnabledBadge}</Text>
          </View>
        ) : (
          <DataButton
            icon="notifications-outline"
            label={t.rules.enableAlertsBtn}
            onPress={() => setExplainModalOpen(true)}
          />
        )}

        {notifFeedback ? <Text className="font-cuerpo text-xs text-veredicto-ojo">{notifFeedback}</Text> : null}
      </View>

      <View className="gap-3 rounded-2xl border border-firma bg-tarjeta p-4">
        <View className="flex-row items-center gap-2">
          <GeckoPose pose="signer" size={40} />
          <LearnTerm className="min-w-0 flex-1" id="onchain_memo">
            <Text className="shrink font-cuerpo-fuerte text-base text-tinta">{t.rules.saveOnchainBtn}</Text>
          </LearnTerm>
        </View>

        <Text className="font-texto text-[11px] leading-4 text-tinta-suave">{t.rules.memoExplain}</Text>

        {!wallet.account ? (
          <Text className="font-cuerpo text-xs text-tinta-suave">{t.rules.connectToSaveHint}</Text>
        ) : null}

        <Text className="font-cuerpo text-xs text-tinta-suave">{t.rules.networkFeeHint}</Text>

        {memoPreview ? (
          <View className="gap-1">
            <Text className="font-cuerpo text-xs text-tinta-suave">{t.rules.memoWritten}</Text>
            <Text className="font-mono text-xs text-tinta-suave" numberOfLines={2}>
              {memoPreview}
            </Text>
          </View>
        ) : null}

        {chainFeedback ? <Text className="font-cuerpo text-xs text-veredicto-salir">{chainFeedback}</Text> : null}

        <SignatureButton
          disabled={isSavingChain || Object.keys(fieldErrors).length > 0}
          icon="shield-checkmark-outline"
          label={t.rules.saveOnchainBtn}
          loading={isSavingChain}
          loadingLabel={t.rules.savingOnchainBtn}
          onPress={() => setConfirmSaveOpen(true)}
        />

        {rules.anchoredTx ? (
          <View className="gap-1 rounded-xl bg-veredicto-ok-suave p-3">
            <Text className="font-cuerpo-semi text-xs text-veredicto-ok">{t.rules.savedOnchainTitle}</Text>
            <Text className="font-mono text-xs text-tinta-media" numberOfLines={1}>
              {t.rules.savedMemoLabel} {rules.anchoredMemo}
            </Text>
            <Text className="font-mono text-xs text-tinta-media" numberOfLines={1}>
              {t.rules.savedTxLabel} {rules.anchoredTx}
            </Text>
          </View>
        ) : null}
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => setExplainModalOpen(false)}
        transparent
        visible={explainModalOpen}
      >
        <View className="flex-1 items-center justify-center bg-black/70 px-6">
          <View className="w-full gap-4 rounded-3xl border border-linea bg-tarjeta p-6">
            <Text className="font-cuerpo-fuerte text-lg text-tinta">{t.rules.notifExplainTitle}</Text>
            <Text className="font-cuerpo text-sm leading-6 text-tinta-media">{t.rules.notifExplainBody}</Text>
            <View className="gap-2">
              <DataButton
                icon="notifications-outline"
                label={t.rules.notifAllowBtn}
                onPress={() => void handleConfirmEnableAlerts()}
              />
              <Pressable
                accessibilityRole="button"
                className="min-h-11 items-center justify-center"
                onPress={() => setExplainModalOpen(false)}
              >
                <Text className="font-cuerpo-semi text-sm text-tinta-media">{t.rules.notifCancelBtn}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmSignSheet
        body={t.rules.confirmBody}
        busy={isSavingChain}
        confirmLabel={t.rules.confirmSignBtn}
        onClose={() => setConfirmSaveOpen(false)}
        onConfirm={() => void handleSaveOnSolana()}
        rows={[
          { label: t.settings.networkTitle, value: cluster.label },
          { label: t.rules.savedMemoLabel, mono: true, value: memoPreview || 'semaforo-reglas:v1:…' },
        ]}
        title={t.rules.confirmTitle}
        visible={confirmSaveOpen}
      />
    </ShellUiPage>
  )
}

/**
 * Barra/deslizador de una regla: se toca o se arrastra para mover el umbral,
 * y se puede afinar con las acciones de accesibilidad (incrementar/decrementar).
 * El número exacto sigue editable en el campo de al lado.
 */
function RuleSlider({
  max,
  min,
  onChange,
  value,
}: {
  max: number
  min: number
  onChange(next: number): void
  value: number
}) {
  const [width, setWidth] = useState(0)
  const span = Math.max(1, max - min)
  const pct = Math.max(0, Math.min(100, ((value - min) / span) * 100))
  const step = span >= 1000 ? 100 : 1

  function update(x: number) {
    if (width <= 0) return
    const ratio = Math.max(0, Math.min(1, x / width))
    const next = Math.round((min + ratio * span) / step) * step
    onChange(Math.max(min, Math.min(max, next)))
  }

  function handleLayout(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function handleTouch(event: GestureResponderEvent) {
    update(event.nativeEvent.locationX)
  }

  return (
    <View
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      accessibilityRole="adjustable"
      accessibilityValue={{ max, min, now: value }}
      className="h-6 justify-center"
      onAccessibilityAction={(event) => {
        const delta = event.nativeEvent.actionName === 'increment' ? step : -step
        onChange(Math.max(min, Math.min(max, value + delta)))
      }}
      onLayout={handleLayout}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={handleTouch}
      onResponderMove={handleTouch}
      onStartShouldSetResponder={() => true}
    >
      <View className="relative h-1 justify-center rounded-full bg-tarjeta-alta">
        <View className="h-1 rounded-full bg-dato-fuerte" style={{ width: `${pct}%` }} />
        <View
          className="absolute h-4 w-4 rounded-full border-[3px] border-dato bg-tarjeta-solida"
          style={{ left: `${pct}%`, marginLeft: -8, top: -6 }}
        />
      </View>
    </View>
  )
}
