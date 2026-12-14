import type { Metadata } from 'next';
import styles from '../landing/semaforo.module.css';
import { Cabecera } from '../landing/Cabecera';
import { Pie } from '../landing/Pie';
import { idiomaDe, textosDe } from '../landing/idioma';
import { ENDPOINTS } from '../landing/fuentes';
import { apkUrl } from '../landing/Apk';
import { MascotaPagina } from '../landing/Marca';

export const metadata: Metadata = {
  title: 'Judges: try Gecko Learn in 3 minutes',
  description: 'Install the APK, search JUP with no wallet, read the 6 health bars, change a rule, follow a project wallet and optionally sign on mainnet.',
};

export default async function Judges({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  const idioma = idiomaDe(lang);
  const t = textosDe(idioma);
  const j = t.jueces;
  // Step 1 is honest about the APK: while NEXT_PUBLIC_APK_URL is unset it says the APK is coming.
  const pasos = apkUrl() ? j.pasos : j.pasos.map((paso, i) => (i === 0 ? { ...paso, texto: j.pasoApkEnCamino } : paso));

  return (
    <div className={styles.pagina} lang={idioma}>
      <Cabecera idioma={idioma} />
      <main className={`${styles.contenedor} ${styles.angosto} ${styles.seccionPagina}`}>
        <div className={styles.tituloConMascota}>
          <div>
            <h1 className={styles.tituloPagina}>{j.titulo}</h1>
            <p className={styles.entradilla}>{j.intro}</p>
          </div>
          <MascotaPagina archivo="pose-professor.png" alt={j.mascotaAlt} />
        </div>
        <h2 className={styles.subtituloBloque}>{j.pasosTitulo}</h2>
        <ol className={styles.pasos}>
          {pasos.map((paso, i) => (
            <li key={paso.titulo} className={styles.paso}>
              <span className={styles.pasoNum}>{i + 1}</span>
              <div>
                <h3 className={styles.pasoTitulo}>{paso.titulo}</h3>
                <p className={styles.pasoTexto}>{paso.texto}</p>
              </div>
            </li>
          ))}
        </ol>
        <h2 className={styles.subtituloBloque}>{j.enlacesTitulo}</h2>
        <ul className={styles.enlacesLista}>
          {j.enlaces.map((enlace) => (
            <li key={enlace.url}>
              <a href={enlace.url}>{enlace.etiqueta}</a>
            </li>
          ))}
        </ul>
        <h2 id="fuentes" className={styles.subtituloBloque}>
          {j.fuentesTitulo}
        </h2>
        <p className={styles.fuentesIntro}>{j.fuentesIntro}</p>
        <ul className={styles.fuentesLista}>
          {j.fuentes.map((fuente) => (
            <li key={fuente.id} className={styles.fuenteFila}>
              <b className={styles.fuenteArea}>{fuente.nombre}</b>
              <code className={styles.fuenteEndpoint}>{ENDPOINTS[fuente.id] ?? 'Coingecko API'}</code>
              <p className={styles.fuenteMide}>{fuente.mide}</p>
            </li>
          ))}
        </ul>
        <p className={styles.aviso}>{j.honestidad}</p>
      </main>
      <Pie idioma={idioma} />
    </div>
  );
}
