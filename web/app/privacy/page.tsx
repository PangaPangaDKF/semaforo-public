import type { Metadata } from 'next';
import styles from '../landing/semaforo.module.css';
import { Cabecera } from '../landing/Cabecera';
import { Pie } from '../landing/Pie';
import { idiomaDe, textosDe } from '../landing/idioma';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'No accounts, no cookies, no trackers: the Gecko Learn server keeps no profile or history of you.',
};

export default async function Privacy({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  const idioma = idiomaDe(lang);
  const t = textosDe(idioma);
  const p = t.privacidad;

  return (
    <div className={styles.pagina} lang={idioma}>
      <Cabecera idioma={idioma} />
      <main className={`${styles.contenedor} ${styles.angosto} ${styles.seccionPagina}`}>
        <h1 className={styles.tituloPagina}>{p.titulo}</h1>
        <p className={styles.entradilla}>{p.intro}</p>
        <div className={styles.puntosPrivacidad}>
          {p.puntos.map((punto) => (
            <article key={punto.titulo} className={styles.puntoPrivacidad}>
              <h2 className={styles.puntoTitulo}>{punto.titulo}</h2>
              <p className={styles.puntoTexto}>{punto.texto}</p>
            </article>
          ))}
        </div>
        <p className={styles.nota}>{p.nota}</p>
      </main>
      <Pie idioma={idioma} />
    </div>
  );
}
