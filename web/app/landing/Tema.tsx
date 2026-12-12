'use client';

import { useEffect, useState } from 'react';
import s from './semaforo.module.css';

export const CLAVE_TEMA = 'semaforo-tema';

type Tema = 'claro' | 'oscuro';

function Sol() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </svg>
  );
}

function Luna() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M20.5 14.4A8.6 8.6 0 0 1 9.6 3.5 8.8 8.8 0 1 0 20.5 14.4Z" />
    </svg>
  );
}

export function BotonTema({ etiqueta, claro, oscuro }: { etiqueta: string; claro: string; oscuro: string }) {
  const [tema, setTema] = useState<Tema>('claro');

  useEffect(() => {
    setTema(document.documentElement.dataset.tema === 'oscuro' ? 'oscuro' : 'claro');
  }, []);

  function alternar() {
    const nuevo: Tema = tema === 'oscuro' ? 'claro' : 'oscuro';
    setTema(nuevo);
    document.documentElement.dataset.tema = nuevo;
    try {
      localStorage.setItem(CLAVE_TEMA, nuevo);
    } catch {}
  }
  return (
    <button
      type="button"
      className={s.temaBoton}
      onClick={alternar}
      aria-label={etiqueta}
      title={etiqueta}
      aria-pressed={tema === 'oscuro'}
    >
      <span className={s.temaIcono} aria-hidden="true">
        {tema === 'oscuro' ? <Sol /> : <Luna />}
      </span>
      <span className={s.temaTexto}>{tema === 'oscuro' ? claro : oscuro}</span>
    </button>
  );
}
