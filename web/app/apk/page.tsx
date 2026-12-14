import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import styles from '../landing/semaforo.module.css';
import { Cabecera } from '../landing/Cabecera';
import { Pie } from '../landing/Pie';
import { conIdioma, idiomaDe, textosDe } from '../landing/idioma';
import { apkUrl, EnlaceGuia } from '../landing/Apk';
import { MascotaPagina } from '../landing/Marca';

export const metadata: Metadata = {
  title: 'Android APK',
  description: 'Download the Gecko Learn Android APK.',
};

export default async function Apk({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  const idioma = idiomaDe(lang);
  const t = textosDe(idioma);
  const url = apkUrl();

  if (url) redirect(url);

  return (
    <div className={styles.pagina} lang={idioma}>
      <Cabecera idioma={idioma} />
      <main className={`${styles.contenedor} ${styles.angosto} ${styles.centrado}`}>
        <MascotaPagina archivo="pose-watcher.png" alt={t.apk.mascotaAlt} />
        <h1 className={styles.tituloPagina}>{t.apk.enCamino}</h1>
        <p className={styles.entradilla} style={{ margin: '0 auto 24px' }}>
          {t.apk.noDisponible}
        </p>
        <div className={styles.heroBotones} style={{ justifyContent: 'center' }}>
          <EnlaceGuia idioma={idioma} />
          <a className={styles.botonSec} href={conIdioma('/', idioma)}>
            {t.comun.volver}
          </a>
        </div>
      </main>
      <Pie idioma={idioma} />
    </div>
  );
}
