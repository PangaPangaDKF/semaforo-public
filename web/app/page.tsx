import Link from 'next/link';
import s from './landing/semaforo.module.css';
import { Cabecera } from './landing/Cabecera';
import { Pie } from './landing/Pie';
import { conIdioma, idiomaDe, textosDe } from './landing/idioma';
import { leerProyecto, MINT_BONK, MINT_JUP, MINT_SAVIOUR } from './landing/proyecto';
import { TelefonoProyecto } from './landing/TelefonoProyecto';
import { TelefonoReglas } from './landing/TelefonoReglas';
import { TelefonoAvisos } from './landing/TelefonoAvisos';
import { Icono } from './landing/Iconos';
import { BotonApk } from './landing/Apk';
import { Movimiento } from './landing/Movimiento';
import { Insignias, LogoGecko, SeccionCamaleon, SeccionCapturas, SeccionEnsena } from './landing/Marca';

export default async function Home({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  const idioma = idiomaDe(lang);
  const t = textosDe(idioma);
  const inicio = t.inicio;
  const [jup, bonk, saviour] = await Promise.all([
    leerProyecto(idioma, MINT_JUP),
    leerProyecto(idioma, MINT_BONK),
    leerProyecto(idioma, MINT_SAVIOUR),
  ]);

  return (
    <div className={s.pagina} lang={idioma}>
      <a className={s.saltar} href="#contenido">
        {t.comun.saltar}
      </a>
      <Cabecera idioma={idioma} />
      <main id="contenido" className={s.contenedor}>
        <section className={s.hero}>
          <div className={s.heroTexto}>
            <p className={s.heroLema}>
              <LogoGecko ancho={26} />
              {t.comun.lema}
            </p>
            <h1 className={s.heroTitulo}>{inicio.hero.titulo}</h1>
            <p className={s.heroLinea}>{inicio.hero.linea}</p>
            <div className={s.heroBotones}>
              <BotonApk idioma={idioma} />
              <Link className={s.botonSec} href={conIdioma('/judges', idioma)}>
                {inicio.hero.jueces}
              </Link>
            </div>
            <Insignias t={t} />
          </div>
          <div className={s.heroFono}>
            <div className={s.fonoGrupo}>
              <div className={s.fonoAtras}>
                <TelefonoReglas t={t} />
              </div>
              <div className={s.fonoFrente}>
                <TelefonoProyecto p={jup} t={t} idioma={idioma} />
              </div>
            </div>
          </div>
        </section>

        <SeccionCamaleon t={t} />

        <SeccionEnsena t={t} />

        <section className={s.funciones}>
          <article className={s.funcion}>
            <div className={s.funcionTexto}>
              <h2 className={s.funcionTitulo}>{inicio.funciones.barras.titulo}</h2>
              <p className={s.funcionLinea}>{inicio.funciones.barras.texto}</p>
            </div>
            <div className={s.funcionFono}>
              <TelefonoProyecto p={bonk} t={t} idioma={idioma} />
            </div>
          </article>

          <article className={`${s.funcion} ${s.funcionInvertida}`}>
            <div className={s.funcionTexto}>
              <h2 className={s.funcionTitulo}>{inicio.funciones.agente.titulo}</h2>
              <p className={s.funcionLinea}>{inicio.funciones.agente.texto}</p>
            </div>
            <div className={s.funcionFono}>
              <TelefonoReglas t={t} />
            </div>
          </article>

          <article className={s.funcion}>
            <div className={s.funcionTexto}>
              <h2 className={s.funcionTitulo}>{inicio.funciones.carteras.titulo}</h2>
              <p className={s.funcionLinea}>{inicio.funciones.carteras.texto}</p>
            </div>
            <div className={s.funcionFono}>
              <TelefonoAvisos p={saviour} t={t} idioma={idioma} />
            </div>
          </article>
        </section>

        {/* Real app screenshots: drop them into CAPTURAS_APP (landing/capturas.ts); hidden while empty. */}
        <SeccionCapturas t={t} />

        <section className={s.franja}>
          <article className={s.franjaCol}>
            <h2 className={s.franjaTitulo}>
              <span className={`${s.franjaIcono} ${s.franjaIconoDato}`}>
                <Icono nombre="mercado" tam={17} />
              </span>
              {inicio.franja.datos.titulo}
            </h2>
            <p className={s.franjaTexto}>{inicio.franja.datos.texto}</p>
            <Link className={s.franjaEnlace} href={conIdioma('/judges', idioma)}>
              {inicio.franja.datos.enlace}
            </Link>
          </article>
          <article className={s.franjaCol}>
            <h2 className={s.franjaTitulo}>
              <span className={`${s.franjaIcono} ${s.franjaIconoFirma}`}>
                <Icono nombre="firma" tam={17} />
              </span>
              {inicio.franja.firma.titulo}
            </h2>
            <p className={s.franjaTexto}>{inicio.franja.firma.texto}</p>
          </article>
        </section>

        <section className={`${s.seccion} ${s.seccionFinal}`}>
          <h2 className={s.finalTitulo}>{inicio.final.titulo}</h2>
          <div className={s.heroBotones}>
            <BotonApk idioma={idioma} />
            <Link className={s.botonSec} href={conIdioma('/judges', idioma)}>
              {inicio.hero.jueces}
            </Link>
          </div>
        </section>
      </main>
      <Pie idioma={idioma} />
      <Movimiento />
    </div>
  );
}
