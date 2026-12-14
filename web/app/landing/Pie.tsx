import Link from 'next/link';
import s from './semaforo.module.css';
import { conIdioma, TEXTOS, type Idioma } from './idioma';
import { LogoGecko } from './Marca';

export function Pie({ idioma }: { idioma: Idioma }) {
  const t = TEXTOS[idioma];
  const repo = process.env.NEXT_PUBLIC_REPO_URL;
  return (
    <footer className={s.pie}>
      <div className={`${s.contenedor} ${s.pieFila}`}>
        <div className={s.pieMarca}>
          <span className={s.pieLogo}>
            <LogoGecko ancho={34} />
            <span>
              <span className={s.pieNombre}>{t.comun.marca}</span>
              <span className={s.pieLema}>{t.comun.lema}</span>
            </span>
          </span>
          <span>{t.comun.noConsejo}</span>
          <a className={s.pieDatos} href={t.comun.datosUrl} rel="noopener">
            {t.comun.datos}
          </a>
        </div>
        <nav className={s.pieEnlaces} aria-label={t.comun.enlacesPie}>
          {repo ? (
            <a href={repo} rel="noopener">
              {t.comun.github}
            </a>
          ) : null}
          <Link href={conIdioma('/judges', idioma)}>{t.nav.jueces}</Link>
          <Link href={conIdioma('/privacy', idioma)}>{t.nav.privacidad}</Link>
        </nav>
      </div>
      <div className={`${s.contenedor} ${s.pieLegal}`}>
        <span>{t.comun.noAfiliado}</span>
        <span>{t.comun.calculado}</span>
      </div>
    </footer>
  );
}
