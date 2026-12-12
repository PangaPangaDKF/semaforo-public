import s from './semaforo.module.css';
import { Avatar, Fono, Vacio } from './Fono';
import { Icono } from './Iconos';
import { corta, porcentaje, usd, type Idioma, type Textos } from './idioma';
import type { ProyectoPublico } from './proyecto';

export function TelefonoAvisos({ p, t, idioma }: { p: ProyectoPublico | null; t: Textos; idioma: Idioma }) {
  const a = t.inicio.avisos;
  const creador = p?.carteras?.creador ?? p?.creador ?? null;
  const mayores = p?.carteras?.mayores ?? [];

  return (
    <Fono>
      <div className={s.appbar}>
        <span className={s.appbarAtras}>
          <Icono nombre="atras" tam={16} />
        </span>
        <span className={s.appbarTitulo}>{a.titulo}</span>
        <span className={s.appbarDerecha}>
          <Icono nombre="campana" tam={14} />
        </span>
      </div>
      <div className={s.fusion} />
      <div className={s.fonoCuerpo}>
        {p ? (
          <>
            <div className={s.token}>
              <Avatar imagen={p.imagen} nombre={p.simbolo ?? p.nombre} tam={34} />
              <div className={s.tokenTexto}>
                <div className={s.tokenNombre}>
                  {p.nombre ?? '—'} <span>{p.simbolo ? p.simbolo.toUpperCase() : ''}</span>
                </div>
                <div className={s.tokenPrecio}>
                  <span>{usd(p.precioUsd, idioma)}</span>
                </div>
              </div>
            </div>
            {creador?.direccion ? (
              <>
                <div className={s.miniTitulo}>{a.creador}</div>
                <div className={s.carteraFila}>
                  <span className={s.carteraIcono}>
                    <Icono nombre="creador" tam={13} />
                  </span>
                  <span className={s.mono}>{corta(creador.direccion)}</span>
                  <span className={s.carteraPct}>{porcentaje(creador.pct, idioma, 1)}</span>
                </div>
              </>
            ) : null}
            {mayores.length > 0 ? (
              <>
                <div className={s.miniTitulo}>{a.top}</div>
                {mayores.slice(0, 3).map((m, i) => (
                  <div key={m.direccion ?? i} className={s.carteraFila}>
                    <span className={s.carteraRango}>{i + 1}</span>
                    <span className={s.mono}>{corta(m.direccion)}</span>
                    <span className={s.carteraPct}>{porcentaje(m.pct, idioma, 1)}</span>
                    <span className={s.seguirMini}>{a.seguir}</span>
                  </div>
                ))}
              </>
            ) : null}
          </>
        ) : (
          <Vacio texto={t.inicio.fono.sinFicha} />
        )}
        <div className={s.push}>
          <span className={s.pushIcono}>
            <i />
            <i />
            <i />
          </span>
          <div>
            <div className={s.pushCabeza}>
              <b>{t.comun.marca}</b>
            </div>
            <p>
              {a.push} <span className={s.etiquetaEjemplo}>{t.comun.ejemplo}</span>
            </p>
          </div>
        </div>
        <div className={s.botonFirma}>
          <Icono nombre="cartera" tam={14} />
          {a.vender}
        </div>
        <p className={s.firmaNota}>{a.nota}</p>
      </div>
    </Fono>
  );
}
