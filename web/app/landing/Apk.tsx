import Link from 'next/link';
import s from './semaforo.module.css';
import { conIdioma, TEXTOS, type Idioma } from './idioma';

/**
 * The APK link comes ONLY from NEXT_PUBLIC_APK_URL (an https URL). Unset or not https: there is no APK yet, and every
 * APK button shows the honest «APK coming» state instead of a link to an empty page.
 */
export function apkUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_APK_URL?.trim();
  return url && /^https:\/\/\S+$/.test(url) ? url : null;
}

/** Primary APK button, or the «APK coming» state (not a link, so it never looks broken). */
export function BotonApk({ idioma }: { idioma: Idioma }) {
  const t = TEXTOS[idioma];
  const url = apkUrl();
  if (url) {
    return (
      <a className={s.boton} href={url}>
        {t.inicio.hero.apk}
      </a>
    );
  }
  return (
    <span className={s.apkEnCamino} role="status">
      <span className={s.apkPunto} aria-hidden="true" />
      <span>
        <b>{t.apk.enCamino}</b>
        <small>{t.apk.enCaminoNota}</small>
      </span>
    </span>
  );
}

/** The small header button: only when the APK exists (the hero already explains the wait). */
export function BotonApkNav({ idioma }: { idioma: Idioma }) {
  const url = apkUrl();
  if (!url) return null;
  return (
    <a className={s.botonNav} href={url}>
      {TEXTOS[idioma].comun.apkCorto}
    </a>
  );
}

/** Link to the judges guide, used on the /apk page while there is no APK. */
export function EnlaceGuia({ idioma }: { idioma: Idioma }) {
  return (
    <Link className={s.botonSec} href={conIdioma('/judges', idioma)}>
      {TEXTOS[idioma].apk.verGuia}
    </Link>
  );
}
