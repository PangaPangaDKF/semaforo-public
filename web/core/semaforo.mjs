// Idea 6 - «Semaforo de proyectos» (owner 2026-12-07). Product shape from kingdom.watch (watch the dev and whale wallets
// without connecting; MIT, idea only, no code). Data: Coingecko token info (developer_address,
// developer_holding_percentage, authorities, gt_score, holders, launchpad_details), the token's pools, its recent trades,
// and the DEVELOPER'S OWN wallet trades (did the dev sell?). All PROVEN live 2026-12-07.
// Pure functions. Our scores and thresholds are OUR choices, not Coingecko fields; not advice.
// Every human string lives in MENSAJES and is chosen by `lang` ('en' default, 'es'). The Spanish text is frozen: it is
// what the seeded tests assert.

import { esFechaPiso, motivoSospecha } from './pools.mjs';
import { ajustarAreasNativo, ajustarReglasEmisor, textosNativo } from './nativo.mjs';
import { descargaDeUnaCartera } from './descarga.mjs';

const yes = (v) => v === true || v === 'yes';
const DIA = 86_400_000;
const peor = (a, b) => (['rojo', 'amarillo', 'gris', 'verde'].indexOf(a) <= ['rojo', 'amarillo', 'gris', 'verde'].indexOf(b) ? a : b);
// One number format in both languages (emulator review 2026-12-14: Spanish screens mixed «671.985 USD» from here with
// «$671,985» and «$10,000» from the app). The app writes 1,234 everywhere, so the server does too.
const miles = (n, _lang) => Number(n).toLocaleString('en-US');

// Health bars (contract v3): puntos 0-100 per area, band-consistent with its color.
const BANDA = { verde: [70, 100], amarillo: [40, 69], rojo: [0, 39] };
const PUNTOS_COLOR = { verde: 85, amarillo: 55, rojo: 20 };
const puntosDeColor = (color) => PUNTOS_COLOR[color] ?? null;

/** A raw score forced into the band of its color: puntos and color can never disagree (tested invariant). */
function puntosEnBanda(raw, color) {
  if (color === 'gris' || raw == null || !Number.isFinite(raw)) return null;
  const [min, max] = BANDA[color] ?? [0, 100];
  return Math.max(min, Math.min(max, Math.round(raw)));
}

/** Piecewise-linear value through anchors [[x,y],...]. Anchors are sorted by x and their y made non-increasing, so the
 * curve never rises with x even for a custom profile with inverted thresholds. */
function interpolar(anclas, x) {
  if (!Number.isFinite(x)) return null;
  const a = anclas.map(([ax, ay]) => [ax, ay]).sort((p, q) => p[0] - q[0]);
  for (let i = 1; i < a.length; i++) if (a[i][1] > a[i - 1][1]) a[i][1] = a[i - 1][1];
  if (x <= a[0][0]) return a[0][1];
  for (let i = 1; i < a.length; i++) {
    const [x0, y0] = a[i - 1], [x1, y1] = a[i];
    if (x <= x1) return x1 === x0 ? Math.min(y0, y1) : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return a.at(-1)[1];
}

/** «Quién lo tiene»: top-10 % -> puntos, anchored on the user's thresholds (contract v3): 0 % -> 100,
 * top10Amarillo -> 70, top10Rojo -> 40, 100 % -> 0. */
const puntosDuenos = (top10, perfil, color) => (Number.isFinite(top10)
  ? puntosEnBanda(interpolar([[0, 100], [perfil.top10Amarillo, 70], [perfil.top10Rojo, 40], [100, 0]], top10), color)
  : null);

/** «Mercado»: liquidity on a log scale around the red/yellow thresholds (contract v3). More liquidity, more points:
 * liquidezRoja -> 40, liquidezAmarilla -> 70, one decade above -> 100, empty -> 0. */
function puntosMercado(liq, perfil, color) {
  if (!Number.isFinite(liq)) return null;
  const xr = Math.log10(1 + Math.max(0, perfil.liquidezRoja));
  const xa = Math.log10(1 + Math.max(0, perfil.liquidezAmarilla));
  const x = Math.log10(1 + Math.max(0, liq));
  const alto = xa + Math.max(xa - xr, 1);
  return puntosEnBanda(interpolar([[0, 0], [xr, 40], [xa, 70], [alto, 100]], x), color);
}

/** A 400-class error: the caller sent a profile that is not a set of sane numbers. */
export class ErrorPerfil extends Error {
  constructor(mensaje) {
    super(mensaje);
    this.name = 'ErrorPerfil';
    this.codigo = 'entrada';
    this.status = 400;
  }
}

/** Every human string, per language. Parameterised ones are functions so the numbers are formatted per language. */
export const MENSAJES = {
  en: {
    titulos: { reglas: 'Token rules', creador: 'The creator', duenos: 'Who holds it', mercado: 'Market', actividad: 'Activity', vida: 'History and vitals' },
    acciones: { rojo: 'EXIT / DO NOT ENTER', amarillo: 'WATCH', verde: 'OK', gris: 'WAIT' },
    sinFicha: 'No token data right now; try again.',
    si: 'yes',
    no: 'no',
    sinDato: '?',
    reglasSinSaber: 'it is unknown whether anyone can freeze or mint more',
    reglasCongelar: 'someone can FREEZE your coins',
    reglasCrear: 'they can mint more coins',
    reglasBien: 'nobody can freeze or mint more',
    reglasDetalle: (congelar, crear) => `freeze: ${congelar} · mint: ${crear}`,
    creadorLimite: (pct, max) => `the creator still holds ${pct}% (your limit: ${max}%)`,
    creadorVendio: (n, usd) => `the creator SOLD ${n} ${Number(n) === 1 ? 'time' : 'times'} (${usd} USD)`,
    creadorNoVendio: 'the creator has not sold in their latest trades',
    creadorSinTrades: "I could not see the creator's trades",
    creadorTiene: (pct) => `the creator holds ${pct}%`,
    creadorDesconocido: 'Coingecko does not show who created it',
    creadorDetalle: (pct, max, ventas) => `the creator holds ${pct}% · your limit ${max}% · ${ventas} ${Number(ventas) === 1 ? 'sale' : 'sales'}`,
    duenosTop: (top10, n) => `10 wallets hold ${top10}%${n != null ? ` · ${n} owners` : ''}`,
    duenosSinDatos: 'no holder data',
    duenosDetalle: (top10, n) => `10 wallets hold ${top10}%${n != null ? ` · ${n} owners` : ''} · may include liquidity reserves or exchanges; Coingecko does not mark them`,
    mercadoLiquidez: (liq) => `main pool liquidity ${liq} USD`,
    mercadoEdad: (dias, min) => `its market is ${dias < 1 ? 'less than 1 day' : `${dias} days`} old (your minimum: ${min})`,
    mercadoSinDatos: 'market data is missing',
    mercadoLaunchpad: (pct) => `still on a launchpad (${pct}% to graduate)`,
    mercadoReportes: (n) => `${n} suspicious-pool reports on GeckoTerminal`,
    mercadoReporteUno: '1 suspicious-pool report on GeckoTerminal: a single report is not a signal',
    mercadoReportesPocos: (n, op) => `${n} suspicious-pool reports on GeckoTerminal: few next to ${op} traders today, not a signal`,
    mercadoIgnorados: (n) => `Unverified pool liquidity ignored: ${n} ${Number(n) === 1 ? 'pool' : 'pools'} with impossible numbers`,
    mercadoNoVerificada: (n) => `Pool liquidity could not be verified: ${Number(n) === 1 ? 'its only pool shows' : `its ${n} pools show`} impossible numbers`,
    mercadoDetalle: (liq, dias, lp, rep) => `main pool ${liq} USD${dias != null ? ` · oldest pool ${dias} days` : ''}${lp != null ? ` · launchpad ${lp}%` : ''}${rep != null ? ` · ${rep} ${Number(rep) === 1 ? 'user report' : 'user reports'} on GeckoTerminal (suspicious pool)` : ''}`,
    actividadVentas: (pct) => `${pct}% of the latest volume were sells`,
    actividadDescarga: (cartera, usd, pctPool, pctVentas) => `One wallet (${cartera}) sold ${usd} USD in the last hour: ${pctPool != null ? `${pctPool}% of the best pool` : `${pctVentas}% of all sells`}`,
    actividadGt: (gt) => `GT Score (GeckoTerminal) ${gt}/100`,
    actividadTraders: (compradores, vendedores) => `In 24 h: ${compradores} unique buyers and ${vendedores} unique sellers in the main pool`,
    actividadSinDatos: 'no activity data',
    actividadDetalle: (pv, gt) => `${pv != null ? `${pv}% sells` : 'sells ?'}${gt != null ? ` · GT Score ${gt}/100` : ''}`,
    resumenRojo: (perfil, accion, malas) => `Your agent (${perfil}) says: ${accion}. Fails in: ${malas}.`,
    resumenAmarillo: (perfil, accion) => `Your agent (${perfil}) says: ${accion}. There are points to watch.`,
    resumenVerde: (perfil, accion) => `Your agent (${perfil}) says: ${accion} according to your rules.`,
    resumenGris: 'Data is missing; your agent waits.',
    segundaOpinionBaja: (gt, min) => `GeckoTerminal's GT Score (${gt}/100) is below your minimum (${min}).`,
    aviso: 'The verdict, the colours and the labels are computed by Gecko Learn with YOUR rules, not by Coingecko; not financial advice.',
    duenosCambio: (d0, d1, cambio, desde) => `holders: ${d0} → ${d1} (${cambio >= 0 ? '+' : ''}${cambio}% since ${desde})`,
    volumenAno: (vol, c) => `daily volume ${vol} USD (${c >= 0 ? '+' : ''}${c}% in a year)`,
    nadieOpera: (dias) => `nobody has traded it for ${dias} days`,
    ultimaOperacion: (dias) => (Number(dias) === 0 ? 'last trade today' : `last trade ${dias} ${Number(dias) === 1 ? 'day' : 'days'} ago`),
    circula: (pct, falta) => `${pct}% of all its coins circulate${falta >= 1 ? ` (${falta.toFixed(0)}% still to come out)` : ''}`,
    historia: (athFecha, caida, atlFecha) => `Its highest price was on ${athFecha}; today it is ${Math.abs(caida).toFixed(1)}% ${caida < 0 ? 'below' : 'above'}.${atlFecha ? ` Its lowest price was on ${atlFecha}.` : ''}`,
    historiaSinDatos: 'Coingecko has no price history.',
    sinHistoria: 'no history data',
    vidaDuenos: (d0, d1) => `holders ${d0} → ${d1}`,
    vidaVolumen: (v) => `volume ${v} USD`,
    vidaCircula: (pct) => `${pct}% circulating`,
    vidaPrecio: (caida) => `price ${caida}% below its high`,
    carteraNota: 'It may include liquidity pools or exchanges: Coingecko does not mark them.',
    carteraNotaSinDatos: 'I could not read the biggest holders right now.',
    // v6: why an area has no data (contract v6). causa is decided by the caller: a failed call or an answer without the field.
    falta: {
      noSePudo: 'I could not ask Coingecko just now; try again.',
      sinDato: {
        info: 'Coingecko did not send the token info for this one.',
        autoridades: 'Coingecko does not say whether this token has a freeze or mint authority.',
        creador: 'Coingecko does not identify the creator of this token.',
        tradesDev: 'I could not see the creator trades.',
        duenos: 'Coingecko does not publish how much the 10 biggest wallets hold.',
        pools: 'Coingecko does not publish this token market data.',
        trades: 'Coingecko does not publish activity data.',
        coin: 'Coingecko does not publish its history.',
        ficha: 'Coingecko does not publish its page.',
        vida: 'Coingecko does not publish its history.',
      },
      significa: {
        general: 'Treat it as unknown, never as safe.',
        reglas: 'We do not know whether anyone can freeze or mint more: unknown, never safe.',
        creador: 'We do not know whether the creator sells: treat it as a point to watch.',
        duenos: 'We do not know how concentrated it is: unknown, never safe.',
        mercado: 'We do not know if there is real liquidity: unknown, never safe.',
        actividad: 'We do not know who is trading it: unknown, never safe.',
        vida: 'We do not know its history: unknown, never safe.',
      },
    },
    duenosSinLp: (pct) => `Not counting the liquidity reserve, the top 10 hold ${pct}%`,
    carteraTipo: {
      lp: 'Liquidity reserve (LP): the market money of the token, not a person.',
      creador: 'The creator of the token.',
      etiquetada: (etiqueta) => `Coingecko label: ${etiqueta}.`,
      desconocida: 'No label: it may be a person, a vault, a treasury or an exchange.',
    },
    carteraQueEs: {
      sinOperaciones: 'It has no recorded buys or sells: it is usually a vault, treasury, exchange or reserve (unconfirmed).',
      sinOperacionesSinValor: 'It has no recorded buys or sells and no value.',
      conOperaciones: 'It has recorded buys or sells: it is a wallet that trades.',
      fallo: 'I could not read its trades now: we do not know if it trades.',
    },
    memecoin: {
      textoSi: (senales) => `Looks like a memecoin (${senales}). Memecoins move on hype: read the dangers below.`,
      textoNo: 'No memecoin signal in the Coingecko data.',
      textoNull: 'No coin page or token info: I cannot tell if it is a memecoin.',
      senal: { 'categoria-meme': 'meme category', 'pump-fun': 'made on pump.fun', launchpad: 'launched on a launchpad' },
      noVe: 'We do not see snipers, bundlers or whether liquidity is locked; the GT Score does include them.',
      peligro: {
        autoridadesRojo: 'Someone can freeze your coins.',
        autoridadesMint: 'Someone can still mint more coins: more supply can push the price down.',
        autoridadesVerde: 'Nobody can freeze or mint more coins.',
        autoridadesGris: 'No data: I do not know if someone can freeze or mint.',
        creadorVendio: (n) => `The creator sold ${n} ${Number(n) === 1 ? 'time' : 'times'}.`,
        creadorTiene: (pct, max) => `The creator still holds ${pct}% (your limit: ${max}%).`,
        creadorVerde: 'The creator has not sold and holds little.',
        creadorGris: 'No data: I do not know if the creator sold.',
        concentracion: (pct, max) => `The top 10 hold ${pct}% without LP (your yellow line: ${max}%).`,
        concentracionVerde: (pct) => `The top 10 hold ${pct}% without LP.`,
        concentracionGris: 'No data: I do not know how concentrated it is.',
        liquidez: (usd, min) => `Main pool liquidity ${usd} USD (your line: ${min} USD).`,
        liquidezVerde: (usd) => `Main pool liquidity ${usd} USD.`,
        liquidezGris: 'No data: I do not know its liquidity.',
        edad: (dias) => `Its market is ${dias} ${Number(dias) === 1 ? 'day' : 'days'} old.`,
        edadVerde: (dias) => `Its market is ${dias} days old.`,
        edadGris: 'No data: I do not know its age.',
        launchpad: (pct) => `Still on a launchpad (${pct}% to graduate).`,
        launchpadVerde: 'It is no longer on a launchpad (graduated, or never on one).',
        launchpadGris: 'No data: I do not know if it is on a launchpad.',
        reportes: (n) => `${n} suspicious-pool reports.`,
        reportesVerde: 'No suspicious-pool reports.',
        reportesGris: 'No data: I do not know its reports.',
        gt: (gt, min) => `GT Score ${gt}/100 is below your minimum (${min}).`,
        gtVerde: (gt) => `GT Score ${gt}/100.`,
        gtGris: 'No data: no GT Score.',
      },
    },
    queMide: {
      reglas: {
        texto: 'It checks whether someone can freeze your coins or mint more: the token freeze and mint authorities.',
        noVe: 'We do not see the token code, or whether the authority is a human wallet: only what Coingecko publishes. Nor DAO governance votes or treasury proposals: a token with clean rules can still lose its treasury to a governance attack (lesson «DAO and governance attack»).',
      },
      creador: {
        texto: 'It checks how much the creator holds and whether they sold in their latest trades.',
        noVe: "We do not see the creator's related wallets: they may have sold from another account.",
      },
      duenos: {
        texto: 'It checks how much of the token sits in the 10 biggest wallets.',
        noVe: 'It may include liquidity reserves or exchanges; Coingecko does not mark them.',
      },
      mercado: {
        texto: 'It checks real liquidity, the age of the most serious market and whether the token is still on a launchpad.',
        noVe: 'We do not see snipers, bundlers or locked liquidity; the GT Score does include them.',
      },
      actividad: {
        texto: 'It checks sell pressure in the latest trades and how many unique buyers and sellers traded in 24 h.',
        noVe: 'We do not see who is a bot, or whether several wallets belong to one owner. The one-wallet check reads only the latest ~300 trades (minutes to a few hours), never weeks of history.',
      },
      vida: {
        texto: 'It checks price history, holders over time, volume and the supply still to come out.',
        noVe: 'We do not see unlock schedules or GitHub activity.',
      },
    },
  },
  es: {
    titulos: { reglas: 'Reglas del token', creador: 'El creador', duenos: 'Quién lo tiene', mercado: 'Mercado', actividad: 'Actividad', vida: 'Historia y signos vitales' },
    acciones: { rojo: 'SALIR / NO ENTRAR', amarillo: 'VIGILAR', verde: 'OK', gris: 'ESPERAR' },
    sinFicha: 'No hay ficha del token ahora; vuelve a intentar.',
    si: 'sí',
    no: 'no',
    sinDato: '?',
    reglasSinSaber: 'no se sabe si alguien puede congelar o crear más',
    reglasCongelar: 'alguien puede CONGELAR tus monedas',
    reglasCrear: 'pueden crear más monedas',
    reglasBien: 'nadie puede congelar ni crear más',
    reglasDetalle: (congelar, crear) => `congelar: ${congelar} · crear más monedas: ${crear}`,
    creadorLimite: (pct, max) => `el creador aún tiene el ${pct}% (tu límite: ${max}%)`,
    creadorVendio: (n, usd) => `el creador VENDIÓ ${n} ${Number(n) === 1 ? 'vez' : 'veces'} (${usd} USD)`,
    creadorNoVendio: 'el creador no ha vendido en sus últimas operaciones',
    creadorSinTrades: 'no pude ver las operaciones del creador',
    creadorTiene: (pct) => `el creador tiene el ${pct}%`,
    creadorDesconocido: 'Coingecko no muestra quién lo creó',
    creadorDetalle: (pct, max, ventas) => `el creador tiene ${pct}% · tu límite ${max}% · ${ventas} ${Number(ventas) === 1 ? 'venta' : 'ventas'}`,
    duenosTop: (top10, n) => `10 billeteras tienen el ${top10}%${n != null ? ` · ${n} dueños` : ''}`,
    duenosSinDatos: 'sin datos de dueños',
    duenosDetalle: (top10, n) => `10 billeteras tienen el ${top10}%${n != null ? ` · ${n} dueños` : ''} · puede incluir reservas de liquidez o exchanges; Coingecko no las marca`,
    mercadoLiquidez: (liq) => `liquidez del pool principal ${liq} USD`,
    mercadoEdad: (dias, min) => `su mercado tiene ${dias < 1 ? 'menos de 1 día' : `${dias} días`} (tu mínimo: ${min})`,
    mercadoSinDatos: 'faltan los datos de mercado',
    mercadoLaunchpad: (pct) => `todavía en launchpad (${pct}% para graduarse)`,
    mercadoReportes: (n) => `${n} reportes de pool sospechoso en GeckoTerminal`,
    mercadoReporteUno: '1 reporte de pool sospechoso en GeckoTerminal: un solo reporte no es una señal',
    mercadoReportesPocos: (n, op) => `${n} reportes de pool sospechoso en GeckoTerminal: pocos al lado de ${op} operadores hoy, no es señal`,
    mercadoIgnorados: (n) => `Liquidez no verificable ignorada: ${n} ${Number(n) === 1 ? 'pool' : 'pools'} con números imposibles`,
    mercadoNoVerificada: (n) => `No se pudo verificar la liquidez: ${Number(n) === 1 ? 'su único pool muestra' : `sus ${n} pools muestran`} números imposibles`,
    mercadoDetalle: (liq, dias, lp, rep) => `pool principal ${liq} USD${dias != null ? ` · pool más antiguo ${dias} días` : ''}${lp != null ? ` · launchpad ${lp}%` : ''}${rep != null ? ` · ${rep} ${Number(rep) === 1 ? 'reporte de usuarios' : 'reportes de usuarios'} en GeckoTerminal (pool sospechoso)` : ''}`,
    actividadVentas: (pct) => `${pct}% de lo último operado fueron ventas`,
    actividadDescarga: (cartera, usd, pctPool, pctVentas) => `Una billetera (${cartera}) vendió ${usd} USD en la última hora: ${pctPool != null ? `${pctPool}% del mejor pool` : `${pctVentas}% de todas las ventas`}`,
    actividadGt: (gt) => `GT Score (GeckoTerminal) ${gt}/100`,
    actividadTraders: (compradores, vendedores) => `En 24 h: ${compradores} compradores y ${vendedores} vendedores únicos en el pool principal`,
    actividadSinDatos: 'sin datos de actividad',
    actividadDetalle: (pv, gt) => `${pv != null ? `${pv}% ventas` : 'ventas ?'}${gt != null ? ` · GT Score ${gt}/100` : ''}`,
    resumenRojo: (perfil, accion, malas) => `Tu agente (${perfil}) dice: ${accion}. Falla en: ${malas}.`,
    resumenAmarillo: (perfil, accion) => `Tu agente (${perfil}) dice: ${accion}. Hay puntos a mirar.`,
    resumenVerde: (perfil, accion) => `Tu agente (${perfil}) dice: ${accion} según tus reglas.`,
    resumenGris: 'Faltan datos; tu agente espera.',
    segundaOpinionBaja: (gt, min) => `El GT Score de GeckoTerminal (${gt}/100) está por debajo de tu mínimo (${min}).`,
    aviso: 'El veredicto, los colores y las etiquetas los calcula Gecko Learn con TUS reglas, no Coingecko; no es consejo financiero.',
    duenosCambio: (d0, d1, cambio, desde) => `dueños: ${d0} → ${d1} (${cambio >= 0 ? '+' : ''}${cambio}% desde ${desde})`,
    volumenAno: (vol, c) => `volumen diario ${vol} USD (${c >= 0 ? '+' : ''}${c}% en un año)`,
    nadieOpera: (dias) => `nadie lo opera hace ${dias} días`,
    ultimaOperacion: (dias) => (Number(dias) === 0 ? 'última operación hoy' : `última operación hace ${dias} ${Number(dias) === 1 ? 'día' : 'días'}`),
    circula: (pct, falta) => `circula el ${pct}% de todas sus monedas${falta >= 1 ? ` (falta salir el ${falta.toFixed(0)}%)` : ''}`,
    historia: (athFecha, caida, atlFecha) => `Su precio más alto fue el ${athFecha}; hoy está ${Math.abs(caida).toFixed(1)}% ${caida < 0 ? 'por debajo' : 'por encima'}.${atlFecha ? ` Su precio más bajo fue el ${atlFecha}.` : ''}`,
    historiaSinDatos: 'Coingecko no tiene su historia de precio.',
    sinHistoria: 'sin datos de historia',
    vidaDuenos: (d0, d1) => `dueños ${d0} → ${d1}`,
    vidaVolumen: (v) => `volumen ${v} USD`,
    vidaCircula: (pct) => `circula ${pct}%`,
    vidaPrecio: (caida) => `precio ${caida}% bajo su máximo`,
    carteraNota: 'Puede incluir reservas de liquidez (pools) o exchanges: Coingecko no las marca.',
    carteraNotaSinDatos: 'No pude leer los mayores dueños ahora.',
    falta: {
      noSePudo: 'No pude preguntarle a Coingecko ahora; vuelve a intentar.',
      sinDato: {
        info: 'Coingecko no mandó la ficha del token.',
        autoridades: 'Coingecko no indica si este token tiene autoridad para congelar o crear monedas.',
        creador: 'Coingecko no identifica al creador de este token.',
        tradesDev: 'No pude ver las operaciones del creador.',
        duenos: 'Coingecko no publica cuánto tienen las 10 mayores billeteras.',
        pools: 'Coingecko no publica los datos de mercado de este token.',
        trades: 'Coingecko no publica datos de actividad.',
        coin: 'Coingecko no publica su historia.',
        ficha: 'Coingecko no publica su ficha.',
        vida: 'Coingecko no publica su historia.',
      },
      significa: {
        general: 'Tómalo como desconocido, nunca como seguro.',
        reglas: 'No sabemos si alguien puede congelar o crear más monedas: desconocido, nunca seguro.',
        creador: 'No sabemos si el creador vende: tómalo como un punto a mirar.',
        duenos: 'No sabemos si está concentrado: desconocido, nunca seguro.',
        mercado: 'No sabemos si hay liquidez real: desconocido, nunca seguro.',
        actividad: 'No sabemos quién lo opera: desconocido, nunca seguro.',
        vida: 'No sabemos su historia: desconocido, nunca seguro.',
      },
    },
    duenosSinLp: (pct) => `Sin contar la reserva de liquidez, las 10 mayores tienen ${pct}%`,
    carteraTipo: {
      lp: 'Reserva de liquidez (LP): el dinero del mercado del token, no una persona.',
      creador: 'El creador del token.',
      etiquetada: (etiqueta) => `Etiqueta de Coingecko: ${etiqueta}.`,
      desconocida: 'Sin etiqueta: puede ser una persona, una bóveda, una tesorería o un exchange.',
    },
    carteraQueEs: {
      sinOperaciones: 'No tiene compras ni ventas registradas: suele ser una bóveda, tesorería, exchange o reserva (sin confirmar).',
      sinOperacionesSinValor: 'No tiene compras ni ventas registradas ni saldo.',
      conOperaciones: 'Tiene compras o ventas registradas: es una billetera que opera.',
      fallo: 'No pude leer sus operaciones ahora: no sabemos si opera.',
    },
    memecoin: {
      textoSi: (senales) => `Parece una memecoin (${senales}). Las memecoins suben y bajan por moda: mira los peligros de abajo.`,
      textoNo: 'Ninguna señal de memecoin en los datos de Coingecko.',
      textoNull: 'No hay ficha ni información del token: no puedo decir si es una memecoin.',
      senal: { 'categoria-meme': 'categoría meme', 'pump-fun': 'creada en pump.fun', launchpad: 'lanzada en una launchpad' },
      noVe: 'No vemos snipers, bundlers ni si la liquidez está bloqueada; el GT Score sí los incluye.',
      peligro: {
        autoridadesRojo: 'Alguien puede congelar tus monedas.',
        autoridadesMint: 'Alguien todavía puede crear más monedas: más oferta puede bajar el precio.',
        autoridadesVerde: 'Nadie puede congelar ni crear más monedas.',
        autoridadesGris: 'Sin dato: no sé si alguien puede congelar o crear.',
        creadorVendio: (n) => `El creador vendió ${n} ${Number(n) === 1 ? 'vez' : 'veces'}.`,
        creadorTiene: (pct, max) => `El creador aún tiene ${pct}% (tu límite: ${max}%).`,
        creadorVerde: 'El creador no ha vendido y tiene poco.',
        creadorGris: 'Sin dato: no sé si el creador vendió.',
        concentracion: (pct, max) => `Las 10 mayores tienen ${pct}% sin LP (tu línea amarilla: ${max}%).`,
        concentracionVerde: (pct) => `Las 10 mayores tienen ${pct}% sin LP.`,
        concentracionGris: 'Sin dato: no sé qué tan concentrado está.',
        liquidez: (usd, min) => `Liquidez del pool principal ${usd} USD (tu línea: ${min} USD).`,
        liquidezVerde: (usd) => `Liquidez del pool principal ${usd} USD.`,
        liquidezGris: 'Sin dato: no sé su liquidez.',
        edad: (dias) => `Su mercado tiene ${dias} ${Number(dias) === 1 ? 'día' : 'días'}.`,
        edadVerde: (dias) => `Su mercado tiene ${dias} días.`,
        edadGris: 'Sin dato: no sé su edad.',
        launchpad: (pct) => `Todavía en launchpad (${pct}% para graduarse).`,
        launchpadVerde: 'Ya no está en una launchpad (se graduó o nunca estuvo en una).',
        launchpadGris: 'Sin dato: no sé si está en una launchpad.',
        reportes: (n) => `${n} reportes de pool sospechoso.`,
        reportesVerde: 'Sin reportes de pool sospechoso.',
        reportesGris: 'Sin dato: no sé sus reportes.',
        gt: (gt, min) => `GT Score ${gt}/100 está bajo tu mínimo (${min}).`,
        gtVerde: (gt) => `GT Score ${gt}/100.`,
        gtGris: 'Sin dato: no hay GT Score.',
      },
    },
    queMide: {
      reglas: {
        texto: 'Mira si alguien puede congelar tus monedas o crear más: las autoridades de freeze y mint del token.',
        noVe: 'No vemos el código del token ni si la autoridad es una billetera humana: solo lo que Coingecko publica. Tampoco los votos de gobernanza de una DAO ni sus propuestas sobre el tesoro: un token con reglas limpias igual puede perder su tesoro en un ataque de gobernanza (lección «DAO y ataque de gobernanza»).',
      },
      creador: {
        texto: 'Mira cuánto tiene el creador y si vendió en sus últimas operaciones.',
        noVe: 'No vemos billeteras relacionadas del creador: puede haber vendido desde otra cuenta.',
      },
      duenos: {
        texto: 'Mira qué parte del token está en las 10 billeteras más grandes.',
        noVe: 'Puede incluir reservas de liquidez o exchanges; Coingecko no los marca.',
      },
      mercado: {
        texto: 'Mira la liquidez real, la edad del mercado más serio y si el token sigue en una launchpad.',
        noVe: 'No vemos snipers, bundlers ni si la liquidez está bloqueada; el GT Score sí los incluye.',
      },
      actividad: {
        texto: 'Mira la presión de venta en las últimas operaciones y cuántos compradores y vendedores únicos hubo en 24 h.',
        noVe: 'No vemos quién es un bot ni si varias billeteras son del mismo dueño. La revisión de una sola billetera lee solo las ~300 operaciones más recientes (minutos o pocas horas), nunca semanas de historia.',
      },
      vida: {
        texto: 'Mira la historia del precio, los dueños en el tiempo, el volumen y la oferta que aún falta por salir.',
        noVe: 'No vemos calendarios de desbloqueo ni actividad en GitHub.',
      },
    },
  },
};

const textos = (lang) => MENSAJES[lang] ?? MENSAJES.en;

/** One line under the project wallets (contract v4): the list may include pools or exchanges, and it says so when
 * the biggest holders could not be read. */
export function notaCarteras(lang = 'en', conDatos = true) {
  const t = textos(lang);
  return conDatos ? t.carteraNota : `${t.carteraNota} ${t.carteraNotaSinDatos}`;
}

/**
 * Contract v6: why an area has no data, as { causa, texto, significa } in lang.
 * faltantes = the inputs the area wanted and did not get ('info', 'pools', 'trades', 'tradesDev', 'creador',
 * 'duenos', 'coin', 'ficha', 'vida'); fallos = the calls that FAILED (429/5xx/timeout).
 * sin-dato = Coingecko answered without that field; no-se-pudo-preguntar = the call failed.
 * null when nothing is missing.
 */
export function porQueFaltaDe({ id, faltantes = [], fallos = {}, lang = 'en' } = {}) {
  const lista = Array.isArray(faltantes) ? faltantes.filter(Boolean) : [];
  if (!lista.length) return null;
  const t = textos(lang);
  const fallo = lista.find((f) => fallos?.[f]);
  const causa = fallo ? 'no-se-pudo-preguntar' : 'sin-dato';
  const texto = causa === 'no-se-pudo-preguntar' ? t.falta.noSePudo : (t.falta.sinDato[lista[0]] ?? t.sinFicha);
  const significa = t.falta.significa[id] ?? t.falta.significa.general;
  return { causa, texto, significa };
}

/** A holder that is a liquidity reserve: label «LP» (case-insensitive) or an already-classified tipo 'lp'. */
const esReservaLp = (h) => String(h?.etiqueta ?? h?.label ?? '').trim().toLowerCase() === 'lp' || h?.tipo === 'lp';

/** Sum of the top-10 holder percentages that are NOT liquidity reserves (contract v6). null when there is
 * nothing numeric to add. */
export function concentracionSinLp(holders = []) {
  if (!Array.isArray(holders) || !holders.length) return null;
  let suma = 0, alguno = false;
  for (const h of holders.slice(0, 10)) {
    if (esReservaLp(h)) continue;
    const pct = Number(h?.pct ?? h?.percentage);
    if (Number.isFinite(pct)) { suma += pct; alguno = true; }
  }
  return alguno ? suma : null;
}

/** Who a holder wallet is (contract v6): the LP reserve, the creator, a labelled wallet or an unknown one.
 * Never invents an exchange or project name. Returns { tipo, queEs } in lang. */
export function tipoDeCartera(holder = {}, devAddress = null, lang = 'en') {
  const t = textos(lang);
  const etiqueta = String(holder?.etiqueta ?? holder?.label ?? '').trim();
  const direccion = holder?.direccion ?? holder?.address ?? null;
  if (etiqueta.toLowerCase() === 'lp') return { tipo: 'lp', queEs: t.carteraTipo.lp };
  if (devAddress && direccion && String(direccion) === String(devAddress)) return { tipo: 'creador', queEs: t.carteraTipo.creador };
  if (etiqueta) return { tipo: 'etiquetada', queEs: t.carteraTipo.etiquetada(etiqueta) };
  return { tipo: 'desconocida', queEs: t.carteraTipo.desconocida };
}

/** Contract v6: who a followed wallet is, from its trades list. trades null = the call failed (tipo null);
 * an empty list with value = a vault, treasury, exchange or reserve; any trade = a wallet that trades. */
export function queEsDeCartera(trades, valorUsd = null, lang = 'en') {
  const t = textos(lang);
  if (trades == null) return { tipo: null, texto: t.carteraQueEs.fallo };
  if (Array.isArray(trades) && trades.length) return { tipo: 'con-operaciones', texto: t.carteraQueEs.conOperaciones };
  const conValor = Number.isFinite(Number(valorUsd)) && Number(valorUsd) > 0;
  return { tipo: 'sin-operaciones', texto: conValor ? t.carteraQueEs.sinOperaciones : t.carteraQueEs.sinOperacionesSinValor };
}

/**
 * Contract v6 «modo degen»: is this token a memecoin, and which common dangers do we see?
 * Every signal comes from calls the report already makes: the /coins/{id} categories, the token-info categories
 * and gt_category_ids, and launchpad_details. es is null when neither the coin nor the token info was available,
 * false when they were and no signal matched, true with at least one signal.
 * The dangers only appear when es is true; each one is gris («sin dato») when its data is missing.
 * It never changes informe.global: this block explains, it does not judge.
 */
export function memecoinDe({ coin = null, info = null, pools = null, creador = null, concentracion = null, perfil = PERFILES.normal, lang = 'en', ahora = Date.now() } = {}) {
  const t = textos(lang);
  const m = t.memecoin;
  const categorias = [];
  const sumar = (v) => { if (Array.isArray(v)) for (const c of v) if (typeof c === 'string' && c.trim()) categorias.push(c.trim()); };
  sumar(coin?.categories);
  sumar(info?.categories);
  sumar(info?.gt_category_ids);
  const senales = [];
  if (categorias.some((c) => /meme/i.test(c))) senales.push('categoria-meme');
  if (categorias.some((c) => /pump[-_.]?fun/i.test(c))) senales.push('pump-fun');
  if (info?.launchpad_details) senales.push('launchpad');
  const disponible = coin != null || info != null;
  const es = !disponible ? null : senales.length > 0;
  const texto = es == null ? m.textoNull : es ? m.textoSi(senales.map((s) => m.senal[s]).join(', ')) : m.textoNo;
  const peligros = [];
  if (es === true) {
    const p = m.peligro;
    // 1. authorities: can someone freeze or mint?
    const freeze = info?.freeze_authority, mint = info?.mint_authority;
    if (!info || (freeze == null && mint == null)) peligros.push({ id: 'autoridades', color: 'gris', texto: p.autoridadesGris });
    // Same colours as the «Token rules» area (subq review 2026-12-14): freeze is red, mint alone is yellow.
    else if (yes(freeze)) peligros.push({ id: 'autoridades', color: 'rojo', texto: p.autoridadesRojo });
    else if (yes(mint)) peligros.push({ id: 'autoridades', color: 'amarillo', texto: p.autoridadesMint });
    else if (freeze == null || mint == null) peligros.push({ id: 'autoridades', color: 'gris', texto: p.autoridadesGris });
    else peligros.push({ id: 'autoridades', color: 'verde', texto: p.autoridadesVerde });
    // 2. the creator: did he sell, does he still hold a lot?
    if (!creador || creador.direccion == null) peligros.push({ id: 'creador', color: 'gris', texto: p.creadorGris });
    else if (creador.ventas != null && creador.ventas > 0) peligros.push({ id: 'creador', color: 'rojo', texto: p.creadorVendio(creador.ventas) });
    else if (creador.pct != null && creador.pct > perfil.devMaxPct) peligros.push({ id: 'creador', color: 'amarillo', texto: p.creadorTiene(creador.pct.toFixed(1), perfil.devMaxPct) });
    else if (creador.ventas == null || creador.pct == null) peligros.push({ id: 'creador', color: 'gris', texto: p.creadorGris });
    else peligros.push({ id: 'creador', color: 'verde', texto: p.creadorVerde });
    // 3. concentration of the top 10 without LP
    if (concentracion == null) peligros.push({ id: 'concentracion', color: 'gris', texto: p.concentracionGris });
    else if (concentracion > perfil.top10Rojo) peligros.push({ id: 'concentracion', color: 'rojo', texto: p.concentracion(concentracion.toFixed(1), perfil.top10Amarillo) });
    else if (concentracion > perfil.top10Amarillo) peligros.push({ id: 'concentracion', color: 'amarillo', texto: p.concentracion(concentracion.toFixed(1), perfil.top10Amarillo) });
    else peligros.push({ id: 'concentracion', color: 'verde', texto: p.concentracionVerde(concentracion.toFixed(1)) });
    // 4. liquidity of the main pool
    // Only CREDIBLE pools count (web/core/pools.mjs): a fake $318M pool must not read as deep liquidity (2026-12-14).
    const creiblesM = Array.isArray(pools) ? pools.filter((x) => !motivoSospecha(x)) : null;
    const soloFalsos = Array.isArray(pools) && pools.length > 0 && creiblesM.length === 0;
    const mejor = creiblesM && creiblesM.length ? creiblesM.reduce((a, x) => (x.liquidezUsd > (a?.liquidezUsd ?? -1) ? x : a), null) : null;
    const liq = Array.isArray(pools) && !soloFalsos ? (mejor?.liquidezUsd ?? 0) : null;
    if (liq == null) peligros.push({ id: 'liquidez', color: 'gris', texto: p.liquidezGris });
    else if (liq < perfil.liquidezRoja) peligros.push({ id: 'liquidez', color: 'rojo', texto: p.liquidez(miles(Math.round(liq), lang), miles(perfil.liquidezRoja, lang)) });
    else if (liq < perfil.liquidezAmarilla) peligros.push({ id: 'liquidez', color: 'amarillo', texto: p.liquidez(miles(Math.round(liq), lang), miles(perfil.liquidezAmarilla, lang)) });
    else peligros.push({ id: 'liquidez', color: 'verde', texto: p.liquidezVerde(miles(Math.round(liq), lang)) });
    // 5. age of the market: the same oldest serious pool as the «Market» area (v30 review: BONK read «oldest pool 1439
    // days» there and «Its market is 227 days old» here, from the main pool). Falls back to the main pool.
    const seriosM = (creiblesM ?? []).filter((x) => x.liquidezUsd >= perfil.liquidezRoja && x.creado).map((x) => Date.parse(x.creado)).filter(Number.isFinite);
    const desdeM = seriosM.length ? Math.min(...seriosM) : mejor?.creado ? Date.parse(mejor.creado) : NaN;
    const dias = Number.isFinite(desdeM) ? (ahora - desdeM) / DIA : null;
    if (dias == null) peligros.push({ id: 'edad', color: 'gris', texto: p.edadGris });
    else if (dias < 7) peligros.push({ id: 'edad', color: 'amarillo', texto: p.edad(Math.floor(dias)) });
    else peligros.push({ id: 'edad', color: 'verde', texto: p.edadVerde(`${Math.floor(dias)}${esFechaPiso(desdeM) ? '+' : ''}`) });
    // 6. launchpad: still not graduated
    const lp = info?.launchpad_details;
    if (!info) peligros.push({ id: 'launchpad', color: 'gris', texto: p.launchpadGris });
    else if (lp && lp.completed === false) peligros.push({ id: 'launchpad', color: 'amarillo', texto: p.launchpad(Number(lp.graduation_percentage ?? 0).toFixed(0)) });
    else peligros.push({ id: 'launchpad', color: 'verde', texto: p.launchpadVerde });
    // 7. suspicious-pool reports
    const reportes = mejor?.reportes;
    if (reportes == null) peligros.push({ id: 'reportes', color: 'gris', texto: p.reportesGris });
    else if (Number(reportes) > 0) peligros.push({ id: 'reportes', color: 'amarillo', texto: p.reportes(Number(reportes)) });
    else peligros.push({ id: 'reportes', color: 'verde', texto: p.reportesVerde });
    // 8. the second opinion
    const gt = numeroONulo(info?.gt_score);
    if (gt == null) peligros.push({ id: 'gtScore', color: 'gris', texto: p.gtGris });
    else if (gt < perfil.gtMin) peligros.push({ id: 'gtScore', color: 'amarillo', texto: p.gt(gt.toFixed(0), perfil.gtMin) });
    else peligros.push({ id: 'gtScore', color: 'verde', texto: p.gtVerde(gt.toFixed(0)) });
  }
  return { es, senales, texto, peligros, noVe: m.noVe };
}

const nombrePerfil = (perfil, lang) => (lang === 'es' ? (perfil.nombre ?? 'Personalizado') : (perfil.nombreEn ?? perfil.nombre ?? 'Custom'));

/** «Tu agente»: a profile = your thresholds. Three ready ones; the owner of the phone can change any number. */
/** Market: community reports on the main pool turn it yellow from 1 report per this many unique traders today. */
export const REPORTES_POR_OPERADOR = 200;
/** One lifetime report is one anonymous click, not a signal (JUP: 1 report turned a top-100 token yellow, v29 review). */
export const REPORTES_MINIMOS = 2;

export const PERFILES = {
  prudente: { nombre: 'Prudente', nombreEn: 'Cautious', top10Rojo: 50, top10Amarillo: 30, liquidezRoja: 50_000, liquidezAmarilla: 250_000, edadMinDias: 30, devMaxPct: 5, gtMin: 70, ventaMaxPct: 60 },
  normal: { nombre: 'Normal', nombreEn: 'Normal', top10Rojo: 80, top10Amarillo: 50, liquidezRoja: 10_000, liquidezAmarilla: 100_000, edadMinDias: 7, devMaxPct: 15, gtMin: 50, ventaMaxPct: 70 },
  arriesgado: { nombre: 'Arriesgado', nombreEn: 'Risky', top10Rojo: 95, top10Amarillo: 80, liquidezRoja: 2_000, liquidezAmarilla: 20_000, edadMinDias: 1, devMaxPct: 30, gtMin: 30, ventaMaxPct: 85 },
};

/** Sane ranges for a custom profile (same keys as PERFILES). Throws ErrorPerfil (400) when a value is not a number in range. */
const RANGOS = {
  top10Rojo: [0, 100], top10Amarillo: [0, 100], liquidezRoja: [0, 1e12], liquidezAmarilla: [0, 1e12],
  edadMinDias: [0, 36_500], devMaxPct: [0, 100], gtMin: [0, 100], ventaMaxPct: [0, 100],
};
export function validarPerfil(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new ErrorPerfil('perfil must be an object of numbers');
  const perfil = { nombre: 'Personalizado', nombreEn: 'Custom' };
  for (const [clave, [min, max]] of Object.entries(RANGOS)) {
    const v = obj[clave];
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new ErrorPerfil(`perfil.${clave} must be a number`);
    if (v < min || v > max) throw new ErrorPerfil(`perfil.${clave} must be between ${min} and ${max}`);
    perfil[clave] = v;
  }
  return perfil;
}

/** Sell share of recent trades (by USD volume), from /tokens/{mint}/trades. null when there are none. Anomalous trades skipped. */
export function presionVenta(trades = []) {
  let v = 0, c = 0;
  for (const t of trades) {
    if (t.is_anomalous) continue;
    const usd = Number(t.volume_in_usd) || 0;
    if (t.kind === 'sell') v += usd; else if (t.kind === 'buy') c += usd;
  }
  return v + c > 0 ? (100 * v) / (v + c) : null;
}

/** Did the developer sell his own token? From the dev wallet's trades: a trade whose from_token is the mint = a sale. */
export function ventasDelDev(mint, tradesDev = []) {
  const ventas = tradesDev.filter((t) => t.from_token_address === mint);
  return { ventas: ventas.length, usd: ventas.reduce((s, t) => s + (Number(t.volume_in_usd) || 0), 0), ultima: ventas.map((t) => t.block_timestamp).sort().at(-1) ?? null };
}

/** Coingecko endpoints behind each area's bar (contract v5, queMide.fuentes). */
const FUENTES_AREA = {
  reglas: ['/networks/solana/tokens/{mint}/info'],
  creador: ['/networks/solana/tokens/{mint}/info', '/networks/solana/wallets/{dir}/trades'],
  duenos: ['/networks/solana/tokens/{mint}/info'],
  mercado: ['/networks/solana/tokens/{mint}/pools'],
  actividad: ['/networks/solana/tokens/{mint}/trades', '/networks/solana/tokens/{mint}/info'],
  vida: ['/coins/{id}', '/networks/solana/tokens/{mint}/holders_chart', '/coins/{id}/market_chart', '/networks/solana/tokens/{mint}/trades'],
};

const numeroONulo = (v) => {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/**
 * GeckoTerminal's GT Score as a SECOND opinion (contract v5), never our score and never a bar colour.
 * puntos 0-100 | null, banda alta 70-100 / media 50-69 / baja 0-49 (GeckoTerminal's own bands),
 * detalles from gt_score_details (each a number or null), bajoTuMinimo when it is below the user's gtMin.
 */
export function segundaOpinionDe(info, perfil) {
  const bruto = numeroONulo(info?.gt_score);
  const puntos = bruto == null ? null : Math.max(0, Math.min(100, Math.round(bruto)));
  const d = info?.gt_score_details ?? {};
  const detalles = { pool: numeroONulo(d.pool), transaction: numeroONulo(d.transaction), creation: numeroONulo(d.creation), info: numeroONulo(d.info), holders: numeroONulo(d.holders) };
  const banda = puntos == null ? null : puntos >= 70 ? 'alta' : puntos >= 50 ? 'media' : 'baja';
  const minimo = numeroONulo(perfil?.gtMin);
  return { fuente: 'GT Score (GeckoTerminal)', puntos, banda, detalles, bajoTuMinimo: puntos != null && minimo != null && puntos < minimo };
}

/**
 * The project report: one color per area (good practices), each with plain reasons, then the verdict of YOUR agent.
 * info = token info attrs; pools = [{liquidezUsd, creado, reportes?, compradores24h?, vendedores24h?}] | null;
 * trades = token trades attrs | null; tradesDev = dev wallet trades attrs | null.
 */
export function informeProyecto({ mint, info, pools = null, trades = null, tradesDev = null, vida = null, perfil = PERFILES.normal, ahora = Date.now(), lang = 'en', fallos = {}, mayores = null, coin = null, alertaRug = null, nativo = false, emisor = null }) {
  const t = textos(lang);
  const memecoin = (creador, concentracion) => memecoinDe({ coin, info, pools, creador, concentracion, perfil, lang, ahora });
  if (!info) {
    // Contract v6: the areas still exist (grey, never a colour) so each one can say WHY it has no data and whether
    // Coingecko answered without it (sin-dato) or the call failed (no-se-pudo-preguntar).
    const areas = ['reglas', 'creador', 'duenos', 'mercado', 'actividad'].map((id) => ({
      id, titulo: t.titulos[id], color: 'gris', razones: [t.sinFicha], puntos: null, detalle: t.sinFicha,
      queMide: { ...(t.queMide?.[id] ?? {}), fuentes: FUENTES_AREA[id] ?? [] },
      porQueFalta: porQueFaltaDe({ id, faltantes: ['info'], fallos, lang }),
    }));
    return { global: 'gris', areas, accion: t.acciones.gris, resumen: t.sinFicha, salud: null, memecoin: memecoin(null, null) };
  }
  const areas = [];
  const area = (id, titulo, color, razones, { puntos = puntosDeColor(color), detalle = null, faltantes = [] } = {}) => {
    const a = {
      id, titulo, color, razones, puntos, detalle,
      queMide: { ...(t.queMide?.[id] ?? {}), fuentes: FUENTES_AREA[id] ?? [] },
    };
    const porQueFalta = porQueFaltaDe({ id, faltantes, fallos, lang });
    if (porQueFalta) a.porQueFalta = porQueFalta;
    return areas.push(a);
  };
  const autoridad = (v) => (v == null ? t.sinDato : yes(v) ? t.si : t.no);

  // 1. Token rules: can someone freeze or print?
  const r1 = [];
  let c1 = 'verde';
  if (info.freeze_authority == null || info.mint_authority == null) { c1 = 'amarillo'; r1.push(t.reglasSinSaber); }
  if (yes(info.freeze_authority)) { c1 = 'rojo'; r1.push(t.reglasCongelar); }
  if (yes(info.mint_authority)) { c1 = peor(c1, 'amarillo'); r1.push(t.reglasCrear); }
  if (!r1.length) r1.push(t.reglasBien);
  area('reglas', t.titulos.reglas, c1, r1, {
    detalle: t.reglasDetalle(autoridad(info.freeze_authority), autoridad(info.mint_authority)),
    faltantes: info.freeze_authority == null || info.mint_authority == null ? ['autoridades'] : [],
  });

  // 2. The developer: how much he holds and whether he sold.
  const r2 = [];
  let c2 = 'gris';
  const devPct = info.developer_holding_percentage == null ? null : Number(info.developer_holding_percentage);
  const ventas = tradesDev ? ventasDelDev(mint, tradesDev) : null;
  if (info.developer_address) {
    c2 = 'verde';
    if (devPct != null && devPct > perfil.devMaxPct) { c2 = 'amarillo'; r2.push(t.creadorLimite(devPct.toFixed(1), perfil.devMaxPct)); }
    if (tradesDev) {
      if (ventas.ventas > 0) { c2 = 'rojo'; r2.push(t.creadorVendio(ventas.ventas, miles(Math.round(ventas.usd), lang))); }
      else r2.push(t.creadorNoVendio);
    } else { r2.push(t.creadorSinTrades); if (c2 === 'verde') c2 = 'gris'; }
    if (devPct != null && devPct <= perfil.devMaxPct) r2.push(t.creadorTiene(devPct.toFixed(1)));
  } else r2.push(t.creadorDesconocido);
  area('creador', t.titulos.creador, c2, r2, {
    detalle: info.developer_address
      ? t.creadorDetalle(Number.isFinite(devPct) ? devPct.toFixed(1) : t.sinDato, perfil.devMaxPct, ventas ? ventas.ventas : t.sinDato)
      : t.creadorDesconocido,
    faltantes: !info.developer_address ? ['creador'] : !tradesDev ? ['tradesDev'] : [],
  });

  // 3. Who owns it: concentration in the top 10 wallets.
  const top10 = Number(info?.holders?.distribution_percentage?.top_10);
  const n = Number(info?.holders?.count);
  let c3 = 'gris'; const r3 = [];
  if (Number.isFinite(top10)) {
    c3 = top10 > perfil.top10Rojo ? 'rojo' : top10 > perfil.top10Amarillo ? 'amarillo' : 'verde';
    r3.push(t.duenosTop(top10.toFixed(0), Number.isFinite(n) ? miles(n, lang) : null));
  } else r3.push(t.duenosSinDatos);
  // Contract v6: when an LP reserve is among the 10 biggest, one informative line without it (never changes the colour).
  const sinLp = concentracionSinLp(mayores);
  const hayLp = Array.isArray(mayores) && mayores.slice(0, 10).some(esReservaLp);
  if (hayLp && sinLp != null) r3.push(t.duenosSinLp(sinLp.toFixed(1)));
  area('duenos', t.titulos.duenos, c3, r3, {
    puntos: puntosDuenos(top10, perfil, c3),
    detalle: Number.isFinite(top10) ? t.duenosDetalle(top10.toFixed(0), Number.isFinite(n) ? miles(n, lang) : null) : t.duenosSinDatos,
    faltantes: Number.isFinite(top10) ? [] : ['duenos'],
  });

  // 4. Market: real liquidity and age of the oldest serious pool; graduation from a launchpad.
  let c4 = 'gris'; const r4 = [];
  let liq = null, dias = null, diasPiso = false, mejor = null, reportesQueCuentan = null;
  if (Array.isArray(pools)) {
    // Only CREDIBLE pools count (web/core/pools.mjs, 2026-12-14): a pool claiming more than the token is worth, or a
    // big pot with almost no traders, is ignored. Only impossible pools = unverifiable: yellow, never green.
    const creibles = pools.filter((p) => !motivoSospecha(p));
    const ignorados = pools.length - creibles.length;
    if (pools.length > 0 && creibles.length === 0) {
      c4 = 'amarillo';
      r4.push(t.mercadoNoVerificada(ignorados));
    } else {
      mejor = creibles.reduce((a, p) => (p.liquidezUsd > (a?.liquidezUsd ?? -1) ? p : a), null);
      liq = mejor?.liquidezUsd ?? 0;
      c4 = liq < perfil.liquidezRoja ? 'rojo' : liq < perfil.liquidezAmarilla ? 'amarillo' : 'verde';
      r4.push(t.mercadoLiquidez(miles(Math.round(liq), lang)));
      if (ignorados > 0) r4.push(t.mercadoIgnorados(ignorados));
    }
    const serios = creibles.filter((p) => p.liquidezUsd >= perfil.liquidezRoja && p.creado).map((p) => Date.parse(p.creado)).filter(Number.isFinite);
    dias = serios.length ? (ahora - Math.min(...serios)) / DIA : null;
    diasPiso = serios.length > 0 && esFechaPiso(Math.min(...serios));
    if (dias != null && dias < perfil.edadMinDias) { c4 = peor(c4, 'amarillo'); r4.push(t.mercadoEdad(dias < 1 ? 0 : Math.floor(dias), perfil.edadMinDias)); }
    // Contract v5: the community's suspicious-pool reports on the main pool are a yellow reason — unless the pool is so
    // busy that they are noise. PROVEN live 2026-12-14 on 11 tokens: the count is lifetime and common on real pools
    // (Orca SOL/USDC 13 reports with 6,609 traders today; JUP 1/160, WIF 10/89, POPCAT 11/126, HAWKTUAH 3/8). Yellow
    // from 1 report per REPORTES_POR_OPERADOR traders today; unknown traders keep the old rule (any report = yellow).
    const reportes = Number(mejor?.reportes);
    const opMejor = Number(mejor?.operadores24h);
    if (Number.isFinite(reportes) && reportes > 0) {
      const ruido = reportes < REPORTES_MINIMOS || (Number.isFinite(opMejor) && opMejor > 0 && reportes * REPORTES_POR_OPERADOR < opMejor);
      if (ruido) r4.push(reportes < REPORTES_MINIMOS ? t.mercadoReporteUno : t.mercadoReportesPocos(reportes, miles(opMejor, lang)));
      else { c4 = peor(c4, 'amarillo'); r4.push(t.mercadoReportes(reportes)); reportesQueCuentan = reportes; }
    }
  } else r4.push(t.mercadoSinDatos);
  const lp = info.launchpad_details;
  const lpPct = lp && lp.completed === false ? Number(lp.graduation_percentage ?? 0) : null;
  if (lpPct != null) { c4 = peor(c4, 'amarillo'); r4.push(t.mercadoLaunchpad(lpPct.toFixed(0))); }
  area('mercado', t.titulos.mercado, c4, r4, {
    puntos: liq == null ? puntosDeColor(c4) : puntosMercado(liq, perfil, c4),
    detalle: liq == null && lpPct == null ? t.mercadoSinDatos : t.mercadoDetalle(liq == null ? t.sinDato : miles(Math.round(liq), lang), dias != null ? `${Math.floor(dias)}${diasPiso ? '+' : ''}` : null, lpPct != null ? lpPct.toFixed(0) : null, reportesQueCuentan),
    faltantes: Array.isArray(pools) ? [] : ['pools'],
  });

  // 5. Behaviour: sell pressure in recent trades. The GT Score is a SECOND opinion (contract v5): it is named
  // correctly here but it never colours this area. Unique buyers/sellers of the main pool are informative only.
  let c5 = 'gris'; const r5 = [];
  const pv = trades ? presionVenta(trades) : null;
  if (pv != null) { c5 = pv > perfil.ventaMaxPct ? 'amarillo' : 'verde'; r5.push(t.actividadVentas(pv.toFixed(0))); }
  // L (Gemini 2026-12-14, the ANSEM case): ONE wallet dumping in the last hour, against the best credible pool (`liq`
  // of «Market»). Same /trades payload: no extra call. Yellow from 15% of the pool or 40% of the hour's sells, red from
  // 30% of the pool; never below 10,000 USD (core/descarga.mjs).
  const descarga = trades ? descargaDeUnaCartera(trades, { liquidezUsd: liq, ahora }) : null;
  if (descarga) {
    c5 = peor(c5, descarga.nivel);
    r5.unshift(t.actividadDescarga(`${descarga.cartera.slice(0, 4)}…${descarga.cartera.slice(-4)}`, miles(Math.round(descarga.usd), lang), descarga.pctPool != null ? descarga.pctPool.toFixed(0) : null, descarga.pctVentas.toFixed(0)));
  }
  // The GT Score is NOT an «Activity» reason: it has its own chip and caps the global colour (segundaOpinionDe). Shown
  // here, a green Activity row said «GT Score 40/100» under a header that called that score too low (v29 review).
  const compradores = numeroONulo(mejor?.compradores24h);
  const vendedores = numeroONulo(mejor?.vendedores24h);
  if (compradores != null && vendedores != null) r5.push(t.actividadTraders(miles(compradores, lang), miles(vendedores, lang)));
  if (!r5.length) r5.push(t.actividadSinDatos);
  area('actividad', t.titulos.actividad, c5, r5, {
    detalle: `${descarga ? `${r5[0]} · ` : ''}${pv == null ? t.actividadSinDatos : t.actividadDetalle(pv.toFixed(0), null)}`,
    faltantes: pv == null ? ['trades'] : [],
  });

  // 6. Story and vitals (signosVitales), when the caller has it.
  if (vida) {
    const a = { ...vida };
    if (vida.color === 'gris') {
      const faltantes = !coin ? (fallos.ficha ? ['ficha'] : ['coin']) : ['vida'];
      a.porQueFalta = porQueFaltaDe({ id: 'vida', faltantes, fallos, lang });
    }
    areas.push(a);
  }
  // SOL (core/nativo.mjs): holders of wSOL and «the creator» do not apply to the network's native coin.
  if (nativo) ajustarAreasNativo(areas, lang);
  // USDC, USDT, PYUSD (core/nativo.mjs): the issuer's freeze/mint power is yellow with its name, not a rug red.
  if (emisor) ajustarReglasEmisor(areas, emisor, lang, puntosDeColor('amarillo'));
  const colores = areas.map((a) => a.color);
  let global = colores.includes('rojo') ? 'rojo' : colores.includes('amarillo') ? 'amarillo' : colores.every((c) => c === 'gris') ? 'gris' : 'verde';
  // Contract v5: the GT Score is a second opinion; below the user's gtMin it caps the verdict at yellow.
  const segundaOpinion = segundaOpinionDe(info, perfil);
  if (segundaOpinion.bajoTuMinimo) global = peor(global, 'amarillo');
  // v8 (Gemini review D, 2026-12-12): a RED rug-pull warning (web/core/historia.mjs) caps the verdict at red, like the
  // GT Score caps at yellow. PROVEN live before this: LIBRA and HAWKTUAH showed a red warning over a yellow 65.
  const rugRojo = alertaRug?.nivel === 'rojo';
  if (rugRojo) global = 'rojo';
  const accion = t.acciones[global];
  const malas = areas.filter((a) => a.color === 'rojo').map((a) => a.titulo.toLowerCase());
  const nombre = nombrePerfil(perfil, lang);
  const resumenBase = global === 'rojo' ? t.resumenRojo(nombre, accion, malas.join(', '))
    : global === 'amarillo' ? t.resumenAmarillo(nombre, accion)
      : global === 'verde' ? t.resumenVerde(nombre, accion) : t.resumenGris;
  const conSegunda = segundaOpinion.bajoTuMinimo ? `${resumenBase} ${t.segundaOpinionBaja(segundaOpinion.puntos, perfil.gtMin)}` : resumenBase;
  const conNativo = nativo ? `${textosNativo(lang).resumen} ${conSegunda}` : conSegunda;
  const resumen = rugRojo ? `${conNativo} ${alertaRug.titulo}.` : conNativo;
  // Health: the mean of the areas that have points, capped at (lowest + 30) so one red area can never hide behind the
  // others, AND clamped to the band of the verdict (contract v3) so the bar's colour always matches it: a yellow
  // verdict never shows a green bar (> 69) and a red one never shows yellow or green (> 39). null when every area is grey.
  const conPuntos = areas.map((a) => a.puntos).filter((p) => p != null);
  const topeBanda = { amarillo: 69, rojo: 39 }[global];
  const salud = conPuntos.length
    ? Math.min(Math.round(conPuntos.reduce((s, p) => s + p, 0) / conPuntos.length), Math.min(...conPuntos) + 30, topeBanda ?? 100)
    : null;
  const concentracion = sinLp ?? (Number.isFinite(top10) ? top10 : null);
  const creadorMemecoin = { direccion: info.developer_address ?? null, pct: Number.isFinite(devPct) ? devPct : null, ventas: ventas ? ventas.ventas : null };
  return { global, areas, accion, resumen, perfil: perfil.nombre, aviso: t.aviso, salud, segundaOpinion, memecoin: memecoin(creadorMemecoin, concentracion), ...(nativo ? { nativo: true } : {}) };
}

/**
 * «Historia y signos vitales» (owner 2026-12-07). PROVEN live: /coins/{id} gives ath/ath_date, atl_date,
 * circulating/total/max supply, volume; holders_chart?days=max gives the holder history; market_chart gives volume a year
 * ago; the token's trades give the last trade time. NOT available: unlock schedules, GitHub activity.
 * Returns one area { id:'vida', color, razones } plus a 2-line plain story. Pure.
 */
export function signosVitales({ coin = null, dueños = null, volHaceUnAno = null, ultimaOperacion = null, ahora = Date.now(), lang = 'en' }) {
  const t = textos(lang);
  const razones = [];
  const detalles = [];
  let color = 'verde';
  const m = coin?.market_data ?? {};
  const bajar = (c) => { color = peor(color, c); };
  // Dying: holders shrinking, volume collapsing, no trades lately.
  if (dueños?.length >= 2) {
    const [, d0] = dueños[0], [, d1] = dueños.at(-1);
    const cambio = d0 > 0 ? (100 * (d1 - d0)) / d0 : null;
    if (cambio != null) {
      const desde = String(dueños[0][0]).slice(0, 7);
      razones.push(t.duenosCambio(miles(d0, lang), miles(d1, lang), cambio.toFixed(0), desde));
      detalles.push(t.vidaDuenos(miles(d0, lang), miles(d1, lang)));
      if (cambio <= -50) bajar('rojo'); else if (cambio <= -20) bajar('amarillo');
    }
  }
  const vol = m.total_volume?.usd;
  if (vol != null && volHaceUnAno > 0) {
    const c = (100 * (vol - volHaceUnAno)) / volHaceUnAno;
    razones.push(t.volumenAno(miles(Math.round(vol), lang), c.toFixed(0)));
    detalles.push(t.vidaVolumen(miles(Math.round(vol), lang)));
    if (c <= -90) bajar('amarillo');
  }
  if (ultimaOperacion) {
    const horas = (ahora - Date.parse(ultimaOperacion)) / 3_600_000;
    if (Number.isFinite(horas)) detalles.push(t.ultimaOperacion(Math.floor(horas / 24)));
    if (horas > 24 * 7) { bajar('rojo'); razones.push(t.nadieOpera(Math.floor(horas / 24))); }
    else if (horas > 24) { bajar('amarillo'); razones.push(t.ultimaOperacion(Math.floor(horas / 24))); }
  }
  // Tokenomics: how much is still to come out (dilution) - from supply only; no unlock calendar exists in Coingecko.
  const circ = m.circulating_supply, max = m.max_supply ?? m.total_supply;
  if (circ > 0 && max > 0 && max >= circ) {
    const falta = 100 * (1 - circ / max);
    razones.push(t.circula((100 - falta).toFixed(0), falta));
    detalles.push(t.vidaCircula((100 - falta).toFixed(0)));
    if (falta > 50) bajar('amarillo');
  }
  // History in two lines.
  const athFecha = m.ath_date?.usd ? String(m.ath_date.usd).slice(0, 10) : null;
  const caida = m.ath_change_percentage?.usd;
  const historia = athFecha && caida != null
    ? t.historia(athFecha, caida, m.atl_date?.usd ? String(m.atl_date.usd).slice(0, 10) : null)
    : t.historiaSinDatos;
  if (caida != null) detalles.push(t.vidaPrecio(Math.abs(caida).toFixed(1)));
  if (caida != null && caida <= -95) bajar('amarillo');
  const detalle = detalles.length ? detalles.join(' · ') : t.sinHistoria;
  const queMide = { ...(t.queMide?.vida ?? {}), fuentes: FUENTES_AREA.vida };
  if (!razones.length) return { id: 'vida', titulo: t.titulos.vida, color: 'gris', razones: [t.sinHistoria], puntos: null, detalle, historia, queMide };
  return { id: 'vida', titulo: t.titulos.vida, color, razones, puntos: puntosDeColor(color), detalle, historia, queMide };
}
