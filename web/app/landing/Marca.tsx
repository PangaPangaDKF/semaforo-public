import Image from 'next/image';
import s from './semaforo.module.css';
import { Chip } from './Fono';
import type { Color } from './proyecto';
import type { Textos } from './idioma';
import { CAPTURAS_APP, type CapturaApp } from './capturas';

/**
 * Gecko Learn brand on the landing (owner's brand guide, 2026-12-14): the gecko-face logo, the 4 chameleon states,
 * the 5 teacher poses and the slot for real app screenshots. Every image is a transparent PNG in web/public/brand/;
 * every text (alt included) comes from idioma.ts, in English and Spanish.
 */

const MARCA = '/brand';

/** The 4 states, in the order a token moves through them. The hex values are the owner's brand colours. */
const ESTADOS: { id: Color; archivo: string; hex: string; ancho: number; alto: number }[] = [
  { id: 'verde', archivo: 'gecko-ok.png', hex: '#22C55E', ancho: 506, alto: 512 },
  { id: 'amarillo', archivo: 'gecko-watch.png', hex: '#EAB308', ancho: 512, alto: 497 },
  { id: 'rojo', archivo: 'gecko-exit.png', hex: '#EF4444', ancho: 512, alto: 506 },
  { id: 'gris', archivo: 'gecko-nodata.png', hex: '#94A3B8', ancho: 512, alto: 486 },
];

type IdPose = keyof Textos['inicio']['ensena']['poses'];

/** The 5 teacher poses; each one is the face of one feature of the app. */
const POSES: { id: IdPose; archivo: string; ancho: number; alto: number }[] = [
  { id: 'profesor', archivo: 'pose-professor.png', ancho: 478, alto: 512 },
  { id: 'investigador', archivo: 'pose-researcher.png', ancho: 512, alto: 334 },
  { id: 'asistente', archivo: 'pose-assistant.png', ancho: 512, alto: 332 },
  { id: 'firmante', archivo: 'pose-signer.png', ancho: 512, alto: 328 },
  { id: 'vigia', archivo: 'pose-watcher.png', ancho: 512, alto: 398 },
];

/** logo-face.png is 512 x 391: the face is wider than tall. */
const LOGO_PROPORCION = 391 / 512;

/**
 * The gecko-face logo, `ancho` px wide. Decorative (alt="") because the brand name is always written right beside
 * it, so a screen reader does not hear «Gecko Learn» twice.
 */
export function LogoGecko({ ancho = 36, prioridad = false }: { ancho?: number; prioridad?: boolean }) {
  return (
    <Image
      className={s.logoGecko}
      src={`${MARCA}/logo-face.png`}
      alt=""
      width={ancho}
      height={Math.round(ancho * LOGO_PROPORCION)}
      priority={prioridad}
    />
  );
}

/** A brand pose used as an illustration on an inner page (judges, APK). */
export function MascotaPagina({ archivo, alt }: { archivo: string; alt: string }) {
  return (
    <Image className={s.mascotaPagina} src={`${MARCA}/${archivo}`} alt={alt} width={132} height={132} sizes="132px" />
  );
}

function IconoIdiomas() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.6 2.5 3.9 5.5 3.9 9s-1.3 6.5-3.9 9M12 3C9.4 5.5 8.1 8.5 8.1 12s1.3 6.5 3.9 9" />
    </svg>
  );
}

function IconoTemas() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** «English & Español» and «Light & dark» shown as features, right under the hero buttons. */
export function Insignias({ t }: { t: Textos }) {
  const i = t.inicio.insignias;
  return (
    <ul className={s.insignias} aria-label={i.etiqueta}>
      <li className={s.insignia}>
        <IconoIdiomas />
        <span>{i.idiomas}</span>
        <span className={s.oculto}>: {i.idiomasNota}</span>
      </li>
      <li className={s.insignia}>
        <IconoTemas />
        <span>{i.temas}</span>
        <span className={s.oculto}>: {i.temasNota}</span>
      </li>
    </ul>
  );
}

/** «Meet the chameleon»: the 4 state mascots with their colour, word, meaning and one plain sentence. */
export function SeccionCamaleon({ t }: { t: Textos }) {
  const c = t.inicio.camaleon;
  return (
    <section className={s.marcaSeccion} id="camaleon" aria-labelledby="camaleon-titulo">
      <div className={s.marcaCabeza}>
        <h2 id="camaleon-titulo" className={s.seccionTitulo}>
          {c.titulo}
        </h2>
        <p className={s.seccionIntro}>{c.intro}</p>
      </div>
      <ul className={s.estadosGrid}>
        {ESTADOS.map((e) => {
          const texto = c.estados[e.id];
          return (
            <li key={e.id} className={s.estadoCard} style={{ ['--tono' as string]: e.hex }}>
              <div className={s.escena}>
                <Image
                  src={`${MARCA}/${e.archivo}`}
                  alt={texto.alt}
                  width={e.ancho}
                  height={e.alto}
                  sizes="(max-width: 559px) 104px, 240px"
                />
              </div>
              <div className={s.tarjetaCabeza}>
                <div className={s.estadoCabeza}>
                  <Chip color={e.id} palabra={t.veredictos[e.id]} />
                  <code className={s.estadoHex}>
                    <span className={s.estadoMuestra} aria-hidden="true" />
                    {e.hex}
                  </code>
                </div>
                <h3 className={s.estadoSignifica}>{texto.significa}</h3>
              </div>
              <div className={s.tarjetaCuerpo}>
                <p className={s.estadoFrase}>{texto.frase}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <p className={s.marcaNota}>{c.nota}</p>
    </section>
  );
}

/** «The Gecko teaches you»: the 5 poses, each with its feature and what the user learns from it. */
export function SeccionEnsena({ t }: { t: Textos }) {
  const e = t.inicio.ensena;
  return (
    <section className={s.marcaSeccion} id="aprende" aria-labelledby="aprende-titulo">
      <div className={s.marcaCabeza}>
        <h2 id="aprende-titulo" className={s.seccionTitulo}>
          {e.titulo}
        </h2>
        <p className={s.seccionIntro}>{e.intro}</p>
      </div>
      <ul className={s.posesGrid}>
        {POSES.map((p) => {
          const texto = e.poses[p.id];
          return (
            <li key={p.id} className={s.poseCard}>
              <div className={`${s.escena} ${s.escenaPose}`}>
                <Image
                  src={`${MARCA}/${p.archivo}`}
                  alt={texto.alt}
                  width={p.ancho}
                  height={p.alto}
                  sizes="(max-width: 639px) 124px, 300px"
                />
              </div>
              <div className={s.tarjetaCabeza}>
                <p className={s.posePapel}>{texto.pose}</p>
                <h3 className={s.poseFuncion}>{texto.funcion}</h3>
              </div>
              <div className={s.tarjetaCuerpo}>
                <p className={s.poseLinea}>{texto.texto}</p>
                <p className={s.poseAprende}>
                  <b>{e.aprendes}</b>
                  {texto.aprende}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * «The real app»: 4 real screenshots (EN light, EN dark, ES light, ES dark). Fed by CAPTURAS_APP in capturas.ts, or
 * by the `capturas` prop. Renders nothing until at least one screenshot has a `src`.
 */
export function SeccionCapturas({ t, capturas = CAPTURAS_APP }: { t: Textos; capturas?: CapturaApp[] }) {
  const listas = capturas.filter((c): c is CapturaApp & { src: string } => Boolean(c.src));
  if (listas.length === 0) return null;
  const c = t.inicio.capturas;
  return (
    <section className={s.marcaSeccion} id="capturas" aria-labelledby="capturas-titulo">
      <div className={s.marcaCabeza}>
        <h2 id="capturas-titulo" className={s.seccionTitulo}>
          {c.titulo}
        </h2>
        <p className={s.seccionIntro}>{c.intro}</p>
      </div>
      <ul className={s.capturasGrid}>
        {listas.map((captura) => (
          <li key={captura.vista} className={s.capturaItem}>
            <figure className={s.capturaMarco}>
              <Image
                src={captura.src}
                alt={`${c.alt}: ${c.vistas[captura.vista]}`}
                width={captura.ancho}
                height={captura.alto}
                sizes="(max-width: 719px) 45vw, 260px"
              />
              <figcaption className={s.capturaPie}>{c.vistas[captura.vista]}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
