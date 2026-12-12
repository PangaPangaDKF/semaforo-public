import s from './semaforo.module.css';
import { Avatar, Barra, Chip, Fono, Vacio } from './Fono';
import { ICONO_AREA, Icono, Marca } from './Iconos';
import { corta, porcentaje, usd, type Idioma, type Textos } from './idioma';
import type { ProyectoPublico } from './proyecto';

export function TelefonoProyecto({ p, t, idioma }: { p: ProyectoPublico | null; t: Textos; idioma: Idioma }) {
  const f = t.inicio.fono;
  const informe = p?.informe ?? null;
  const global = informe?.global ?? 'gris';
  const salud = informe?.salud ?? null;

  return (
    <Fono>
      <div className={s.appbar}>
        <span className={s.appbarAtras}>
          <Icono nombre="atras" tam={18} />
        </span>
        <span className={s.appbarTitulo}>{f.proyecto}</span>
        {informe ? (
          <span className={s.perfilChip}>
            {f.perfil}: {informe.perfil}
          </span>
        ) : null}
      </div>
      <div className={s.fusion} />
      <div className={s.fonoCuerpo}>
        {p ? (
          <>
            <div className={s.token}>
              <Avatar imagen={p.imagen} nombre={p.simbolo ?? p.nombre} tam={48} />
              <div className={s.tokenTexto}>
                <div className={s.tokenNombre}>
                  {p.nombre ?? '—'} <span>{p.simbolo ? p.simbolo.toUpperCase() : ''}</span>
                  <span className={s.tokenMint}>{corta(p.mint)}</span>
                </div>
                <div className={s.tokenPrecio}>
                  <span>{usd(p.precioUsd, idioma)}</span>
                  {p.cambio24h != null ? (
                    <span className={p.cambio24h >= 0 ? s.sube : s.baja}>
                      {p.cambio24h >= 0 ? <Icono nombre="sube" tam={12} /> : null}
                      {porcentaje(p.cambio24h, idioma, 2)} 24 h
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {informe ? (
              <>
                <div className={s.saludCaja}>
                  <div className={s.saludCabeza}>
                    <Icono nombre="corazon" tam={18} className={s[`texto_${global}`]} />
                    <b>{f.salud}</b>
                    <span className={s.saludNumero}>
                      {salud ?? '–'}
                      <small>/100</small>
                    </span>
                  </div>
                  <Barra valor={salud} color={global} alto={14} />
                  <div className={s.saludSub}>
                    <Marca tipo={global} />
                    <b className={s[`texto_${global}`]}>{informe.accion}</b>
                    <span>· {f.calculado}</span>
                  </div>
                </div>

                <div className={s.areas}>
                  {informe.areas.map((a) => (
                    <div key={a.id} className={s.areaFila}>
                      <div className={s.areaCabeza}>
                        <span className={`${s.iconoArea} ${s[`iconoArea_${a.color}`]}`}>
                          <Icono nombre={ICONO_AREA[a.id] ?? 'vida'} tam={16} />
                        </span>
                        <b className={s.areaNombre}>{a.titulo}</b>
                        <Chip color={a.color} palabra={t.veredictos[a.color]} puntos={a.puntos} />
                      </div>
                      <Barra valor={a.puntos} color={a.color} alto={6} />
                      <p className={s.areaDetalle}>{a.detalle ?? a.razones[0] ?? t.comun.sinDatos}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <Vacio texto={f.sinFicha} />
            )}
          </>
        ) : (
          <Vacio texto={f.sinFicha} />
        )}
      </div>
      <div className={s.atribucionFono}>{f.datos}</div>
      <div className={s.tabs}>
        {f.tabs.map((tab, i) => (
          <span key={tab} className={i === 0 ? `${s.tab} ${s.tabActivo}` : s.tab}>
            <Icono nombre={(['buscar', 'ojo', 'reglasmenu', 'cartera', 'ajustes'] as const)[i]} tam={16} />
            {tab}
          </span>
        ))}
      </div>
    </Fono>
  );
}
