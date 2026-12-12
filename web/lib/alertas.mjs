// Alerts: compare what the phone stored (`ultimos`) with the current state. Free for everyone: up to 20 projects
// and 5 wallets per call. Project state = its color; wallet state = last trade tx hash.
import { entrada } from './errores.mjs';
import { estadoDeProyecto } from './proyecto.mjs';

export const LIMITES = { proyectos: 20, carteras: 5 };
const PUBKEY = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

const MENSAJES = {
  en: {
    demasiadas: `At most ${LIMITES.proyectos} projects and ${LIMITES.carteras} wallets per call.`,
    cambioProyecto: (antes, ahora) => `The traffic light changed from ${antes} to ${ahora}.`,
    cambioCartera: (tx) => `New wallet operation: ${tx.slice(0, 8)}…`,
    tituloProyecto: (mint) => `Project ${mint.slice(0, 4)}…${mint.slice(-4)}`,
    tituloCartera: (nombre, dir) => `${nombre || 'Wallet'} ${dir.slice(0, 4)}…${dir.slice(-4)}`,
  },
  es: {
    demasiadas: `Máximo ${LIMITES.proyectos} proyectos y ${LIMITES.carteras} carteras por llamada.`,
    cambioProyecto: (antes, ahora) => `El semáforo cambió de ${antes} a ${ahora}.`,
    cambioCartera: (tx) => `Nueva operación de la cartera: ${tx.slice(0, 8)}…`,
    tituloProyecto: (mint) => `Proyecto ${mint.slice(0, 4)}…${mint.slice(-4)}`,
    tituloCartera: (nombre, dir) => `${nombre || 'Cartera'} ${dir.slice(0, 4)}…${dir.slice(-4)}`,
  },
};

export function validarVigilancias({ vigilancias, lang = 'en' }) {
  if (!Array.isArray(vigilancias)) throw entrada('vigilancias must be an array');
  const proyectos = vigilancias.filter((v) => v?.tipo === 'proyecto').length;
  const carteras = vigilancias.filter((v) => v?.tipo === 'cartera').length;
  if (proyectos > LIMITES.proyectos || carteras > LIMITES.carteras) {
    throw entrada((MENSAJES[lang] ?? MENSAJES.en).demasiadas);
  }
  const claves = new Set();
  for (const v of vigilancias) {
    if (!v || typeof v.clave !== 'string' || v.clave.length < 1 || v.clave.length > 100) throw entrada('each watch needs a short clave');
    if (claves.has(v.clave)) throw entrada(`duplicate clave: ${v.clave}`);
    claves.add(v.clave);
    if (v.tipo === 'proyecto') { if (!PUBKEY.test(String(v.mint ?? ''))) throw entrada('invalid mint'); }
    else if (v.tipo === 'cartera') { if (!PUBKEY.test(String(v.dir ?? ''))) throw entrada('invalid address'); }
    else throw entrada('tipo must be proyecto or cartera');
  }
  return { proyectos, carteras };
}

export function compararEstados({ vigilancias, ultimos = {}, estados, lang = 'en' }) {
  const t = MENSAJES[lang] ?? MENSAJES.en;
  const cambios = [];
  for (const v of vigilancias) {
    const estado = estados?.[v.clave];
    const antes = ultimos?.[v.clave];
    // First run (no stored state) is not a change: it would notify everything at once.
    if (estado == null || antes == null || antes === estado) continue;
    if (v.tipo === 'proyecto') cambios.push({ clave: v.clave, titulo: t.tituloProyecto(v.mint), texto: t.cambioProyecto(antes, estado), color: estado, mint: v.mint });
    else cambios.push({ clave: v.clave, titulo: t.tituloCartera(v.nombre, v.dir), texto: t.cambioCartera(estado), color: 'amarillo' });
  }
  return cambios;
}

export async function calcularEstados({ cliente, vigilancias, perfil, lang = 'en', ahora = Date.now() }) {
  const estados = {};
  for (const v of vigilancias) {
    if (v.tipo === 'proyecto') {
      estados[v.clave] = (await estadoDeProyecto({ cliente, mint: v.mint, perfil, lang, ahora })).global;
    } else {
      try { estados[v.clave] = (await cliente.tradesCartera(v.dir))?.[0]?.tx_hash ?? null; } catch { estados[v.clave] = null; }
    }
  }
  return estados;
}
