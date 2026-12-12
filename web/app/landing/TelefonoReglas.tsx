import s from './semaforo.module.css';
import { Fono } from './Fono';
import { Icono } from './Iconos';
import type { Textos } from './idioma';

const PISTAS = [80, 26, 15, 50];

export function TelefonoReglas({ t }: { t: Textos }) {
  const r = t.inicio.reglas;
  return (
    <Fono>
      <div className={s.appbar}>
        <span className={s.appbarAtras}>
          <Icono nombre="atras" tam={16} />
        </span>
        <span className={s.appbarTitulo}>{r.titulo}</span>
        <span className={s.perfilChip}>{r.perfiles[1]}</span>
      </div>
      <div className={s.fusion} />
      <div className={s.fonoCuerpo}>
        <div className={s.perfilFila}>
          {r.perfiles.map((perfil, i) => (
            <span key={perfil} className={i === 1 ? `${s.perfilMini} ${s.perfilMiniActivo}` : s.perfilMini}>
              {perfil}
            </span>
          ))}
        </div>
        {r.filas.map((fila, i) => (
          <div key={fila.nombre} className={s.reglaFila}>
            <span className={s.reglaNombre}>{fila.nombre}</span>
            <b className={s.reglaValor}>{fila.valor}</b>
            <span className={s.reglaPista}>
              <i style={{ width: `${PISTAS[i] ?? 50}%` }} />
            </span>
          </div>
        ))}
        <div className={s.botonFirma}>
          <Icono nombre="firma" tam={14} />
          {r.guardar}
        </div>
        <p className={s.firmaNota}>{r.nota}</p>
      </div>
    </Fono>
  );
}
