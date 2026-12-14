import Link from 'next/link';
import s from './semaforo.module.css';
import { conIdioma, otroIdioma, TEXTOS, type Idioma } from './idioma';
import { BotonTema } from './Tema';
import { BotonApkNav } from './Apk';
import { LogoGecko } from './Marca';

export function Cabecera({ idioma }: { idioma: Idioma }) {
  const t = TEXTOS[idioma];
  return (
    <header className={s.cabecera}>
      <div className={s.cabeceraFila}>
        <Link href={conIdioma('/', idioma)} className={s.marcaSitio}>
          <LogoGecko ancho={40} prioridad />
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
