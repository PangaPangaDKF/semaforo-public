import type { ReactNode } from 'react';
import s from './semaforo.module.css';
import type { Color } from './proyecto';
import { Icono, Marca } from './Iconos';

export function Fono({ children, clase = '' }: { children: ReactNode; clase?: string }) {
  return (
    <div className={`${s.fono} ${clase}`} aria-hidden="true">
      <span className={s.fonoSombra} />
      <div className={s.fonoCarcasa}>
        <div className={s.fonoPantalla}>
          <span className={s.fonoIsla} />
          <span className={s.fonoReflejo} />
          <div className={s.fonoEstado}>
            <span>9:41</span>
            <span className={s.fonoSenal}>
              <i />
              <i />
              <i />
              <b />
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Vacio({ texto }: { texto: string }) {
  return (
    <div className={s.vacioCaja}>
      <span className={s.vacioIcono}>
        <Icono nombre="ojo" tam={18} />
      </span>
      <p className={s.vacioTexto}>{texto}</p>
      <span className={s.vacioLinea} />
      <span className={`${s.vacioLinea} ${s.vacioLineaCorta}`} />
    </div>
  );
}

export function Avatar({
  imagen,
  nombre,
  tam = 40,
  insignia = true,
}: {
  imagen?: string | null;
  nombre?: string | null;
  tam?: number;
  insignia?: boolean;
}) {
  const iniciales = (nombre ?? '?').replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase() || '?';
  const borde = Math.max(11, Math.round(tam * 0.4));
  return (
    <span className={s.avatar} aria-hidden="true" style={{ width: tam, height: tam, fontSize: Math.max(9, Math.round(tam * 0.28)) }}>
      {iniciales}
      {imagen ? <img src={imagen} alt="" width={tam} height={tam} loading="lazy" referrerPolicy="no-referrer" /> : null}
      {insignia ? (
        <span className={s.insigniaRed} style={{ width: borde, height: borde, fontSize: Math.max(6, Math.round(tam * 0.18)) }}>
          S
        </span>
      ) : null}
    </span>
  );
}

export function Barra({ valor, color, alto = 7 }: { valor: number | null; color: Color; alto?: number }) {
  if (valor == null) return <div className={`${s.barra} ${s.barraGris}`} style={{ height: alto }} />;
  return (
    <div className={s.barra} style={{ height: alto }}>
      <i className={s[`relleno_${color}`]} style={{ width: `${Math.max(0, Math.min(100, valor))}%` }} />
    </div>
  );
}

export function Chip({ color, palabra, puntos }: { color: Color; palabra: string; puntos?: number | null }) {
  return (
    <span className={`${s.chip} ${s[`chip_${color}`]}`}>
      <Marca tipo={color} />
      {palabra}
      {puntos != null ? ` · ${puntos}` : ''}
    </span>
  );
}
