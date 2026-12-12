import Link from 'next/link';
import s from './semaforo.module.css';
import { conIdioma, otroIdioma, TEXTOS, type Idioma } from './idioma';
import { BotonTema } from './Tema';
import { BotonApkNav } from './Apk';

function Luces() {
  return (
    <svg className={s.luces} width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" focusable="false">
      <rect x="1.5" y="1.5" width="27" height="27" rx="8" fill="#0D1217" stroke="#384A61" />
      <circle cx="15" cy="9" r="3" fill="#EF4444" opacity="0.55" />
      <circle cx="15" cy="15" r="3" fill="#EAB308" />
      <circle cx="15" cy="21" r="3" fill="#22C55E" opacity="0.55" />
    </svg>
  );
}

export function Cabecera({ idioma }: { idioma: Idioma }) {
  const t = TEXTOS[idioma];
  return (
    <header className={s.cabecera}>
      <div className={s.cabeceraFila}>
        <Link href={conIdioma('/', idioma)} className={s.marca}>
          <Luces />
          {t.comun.marca}
        </Link>
        <nav className={s.nav} aria-label={t.comun.abreMenu}>
          <Link className={s.enlaceNav} href={conIdioma('/judges', idioma)}>
            {t.nav.jueces}
          </Link>
          <Link className={`${s.enlaceNav} ${s.enlaceNavOculto}`} href={conIdioma('/privacy', idioma)}>
            {t.nav.privacidad}
          </Link>
          <BotonApkNav idioma={idioma} />
          <BotonTema etiqueta={t.comun.tema} claro={t.comun.claro} oscuro={t.comun.oscuro} />
          <a
            className={s.idioma}
            href={`?lang=${otroIdioma(idioma)}`}
            aria-label={t.comun.cambiarIdiomaEtiqueta}
          >
            {t.comun.cambiarIdioma}
          </a>
        </nav>
      </div>
    </header>
  );
}
