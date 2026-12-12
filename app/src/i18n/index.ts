import { useStore } from '@nanostores/react'
import type { AppLang } from '@/features/semaforo/data-access/api'
import { $langPreference, setLangPreference, type LangPreference } from '@/features/semaforo/data-access/semaforo-store'
import { en, type Translations } from './en'
import { es } from './es'

// English first (owner 2026-12-12): the phone's language no longer decides; Spanish only when chosen.
export function getActiveLang(): AppLang {
  return $langPreference.get() === 'es' ? 'es' : 'en'
}

export function getTranslations(lang: AppLang = getActiveLang()): Translations {
  return lang === 'es' ? es : en
}

export function useI18n(): {
  lang: AppLang
  preference: LangPreference
  setPreference: (pref: LangPreference) => void
  t: Translations
} {
  const preference = useStore($langPreference)
  const lang: AppLang = preference === 'es' ? 'es' : 'en'

  return {
    lang,
    preference,
    setPreference: setLangPreference,
    t: lang === 'es' ? es : en,
  }
}
