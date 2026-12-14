// The Gecko research agent (contract v9, owner 2026-12-14: «¿dónde está la parte agéntica? … redes, menciones en X,
// historia relevante y artículos para leer»). Pure: it gets what the server already fetched (coin page, Coingecko
// news and guides, the verdict) and plans the report a beginner needs, step by step, with the source of each step.
// It never invents a link: news and guides come from Coingecko /news, X links are searches on x.com (no X key), and
// the learning list points to topics of the app's own Q&A base (app/src/features/assistant/gecko-kb.mjs).

import { compararAutoridades, enlacesVerificar, leerMint } from './cadena.mjs';

const X_HANDLE = /^[A-Za-z0-9_]{1,15}$/;
const CASHTAG = /^[A-Za-z][A-Za-z0-9]{1,9}$/;

/** Area id of the verdict -> topic id of the app's Q&A base (app/tests checks that every id exists there). */
export const TEMA_DE_AREA = {
  reglas: 'area-reglas',
  creador: 'area-creador',
  duenos: 'area-duenos',
  mercado: 'liquidez',
  actividad: 'area-actividad',
  vida: 'area-historia',
};
export const TEMAS_FIJOS = ['rugpull', 'que-mide', 'consejo'];

const T = {
  en: {
    pasoFicha: (n) => `Read the Coingecko page of ${n}.`,
    pasoFichaNo: 'Coingecko has no page for this token, so there is no description, news or guides.',
    pasoNoticias: (n, s) => `Searched Coingecko news: ${n} found, ${s} about this token.`,
    pasoNoticiasNo: 'Searched Coingecko news: nothing about this token.',
    pasoGuias: (n) => `Found ${n} guide(s) to read on Coingecko.`,
    pasoGuiasNo: 'No Coingecko guide is written about this token.',
    pasoX: (h) => (h ? `Found its official X account (@${h}) and built live searches for its mentions.` : 'No official X account is listed; built live searches for its mentions.'),
    pasoAprender: 'Picked what to learn first from its verdict under your rules.',
    pasoFallo: 'Coingecko did not answer this step in time.',
    pasoCadena: (prog, n, mint, freeze, acuerdo) =>
      `Read the mint account on Solana myself: ${prog === 'token2022' ? 'Token-2022' : prog === 'spl' ? 'SPL Token' : 'another program'}${n ? ` with ${n} extension(s) to check` : ''}; mint authority ${mint ? 'ACTIVE' : 'revoked'}, freeze authority ${freeze ? 'ACTIVE' : 'revoked'}.${acuerdo === 'difiere' ? ' Coingecko says otherwise.' : acuerdo === 'coincide' ? ' Coingecko agrees.' : ''}`,
    pasoCadenaNo: 'The address is not a token mint on Solana mainnet.',
    pasoCadenaFallo: 'Could not read the Solana chain this time; the on-chain check is missing.',
    consejoExtension: 'This token uses Token-2022 powers that can take, lock or tax your tokens: read «On-chain check» before anything else.',
    consejoDifiere: 'Coingecko and the chain disagree about its authorities: the chain is the source of truth.',
    xCuenta: (h) => `Official account @${h}`,
    xCashtag: (s) => `Live mentions of $${s}`,
    xMint: 'Mentions of its address (copies cannot fake it)',
    consejoCreador: 'The creator sold: open its wallet in the app and read its last trades before anything else.',
    consejoRug: 'Its history looks like a rug pull or an abandoned coin. Scammers keep their X and Telegram alive: never trust a link just because it is busy.',
    consejoLiquidez: 'There is little money in its pools: getting out could cost a lot. Check «Money in its pools» first.',
    consejoSinNoticias: 'Nobody writes about this token on Coingecko news. A project nobody covers is harder to check: rely on the on-chain data.',
    consejoX: 'On X, start from the official account. Fake accounts copy names and logos, but never the token address.',
    consejoNoticias: 'Read the dates: old good news does not describe the token today.',
  },
  es: {
    pasoFicha: (n) => `Leí la página de ${n} en Coingecko.`,
    pasoFichaNo: 'Coingecko no tiene página de este token, así que no hay descripción, noticias ni guías.',
    pasoNoticias: (n, s) => `Busqué en las noticias de Coingecko: ${n} encontradas, ${s} sobre este token.`,
    pasoNoticiasNo: 'Busqué en las noticias de Coingecko: nada sobre este token.',
    pasoGuias: (n) => `Encontré ${n} guía(s) para leer en Coingecko.`,
    pasoGuiasNo: 'Coingecko no tiene ninguna guía sobre este token.',
    pasoX: (h) => (h ? `Encontré su cuenta oficial en X (@${h}) y armé búsquedas en vivo de sus menciones.` : 'No tiene cuenta oficial de X registrada; armé búsquedas en vivo de sus menciones.'),
    pasoAprender: 'Elegí qué aprender primero según su veredicto con tus reglas.',
    pasoFallo: 'Coingecko no respondió este paso a tiempo.',
    pasoCadena: (prog, n, mint, freeze, acuerdo) =>
      `Leí yo mismo la cuenta del mint en Solana: ${prog === 'token2022' ? 'Token-2022' : prog === 'spl' ? 'SPL Token' : 'otro programa'}${n ? ` con ${n} extensión(es) para revisar` : ''}; autoridad de mint ${mint ? 'ACTIVA' : 'revocada'}, de freeze ${freeze ? 'ACTIVA' : 'revocada'}.${acuerdo === 'difiere' ? ' Coingecko dice otra cosa.' : acuerdo === 'coincide' ? ' Coingecko coincide.' : ''}`,
    pasoCadenaNo: 'La dirección no es un mint de token en Solana mainnet.',
    pasoCadenaFallo: 'No se pudo leer la cadena de Solana esta vez; falta la revisión on-chain.',
    consejoExtension: 'Este token usa poderes de Token-2022 que pueden quitarte, bloquearte o cobrarte tus tokens: lee «Revisión on-chain» antes que nada.',
    consejoDifiere: 'Coingecko y la cadena no coinciden sobre sus autoridades: la cadena es la fuente de verdad.',
    xCuenta: (h) => `Cuenta oficial @${h}`,
    xCashtag: (s) => `Menciones en vivo de $${s}`,
    xMint: 'Menciones de su dirección (las copias no pueden falsificarla)',
    consejoCreador: 'El creador vendió: abre su cartera en la app y lee sus últimas operaciones antes que nada.',
    consejoRug: 'Su historia parece un rugpull o un token abandonado. Los estafadores mantienen vivos su X y su Telegram: no confíes en un enlace solo porque tiene movimiento.',
    consejoLiquidez: 'Hay poco dinero en sus pools: salir podría costar mucho. Revisa primero «Dinero en sus pools».',
    consejoSinNoticias: 'Nadie escribe sobre este token en las noticias de Coingecko. Un proyecto del que nadie habla es más difícil de revisar: apóyate en los datos on-chain.',
    consejoX: 'En X, empieza por la cuenta oficial. Las cuentas falsas copian nombres y logos, pero nunca la dirección del token.',
    consejoNoticias: 'Mira las fechas: una buena noticia vieja no describe al token de hoy.',
  },
};

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Coingecko descriptions are HTML: plain text, the first 2 sentences, at most 320 characters. */
export function descripcionCorta(html) {
  if (typeof html !== 'string') return null;
  const texto = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  if (!texto) return null;
  const frases = texto.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [texto];
  let out = frases.slice(0, 2).join('').trim();
  if (out.length > 320) out = `${out.slice(0, 317).trimEnd()}…`;
  return out;
}

/** True when a headline is ABOUT the token (its name or ticker as a word), not a market round-up that tags it. */
export function trataDelToken(titulo, { nombre, simbolo }) {
  if (typeof titulo !== 'string') return false;
  const pruebas = [];
  if (typeof nombre === 'string' && nombre.trim().length >= 3) pruebas.push(new RegExp(`(^|[^\\p{L}\\p{N}])${escapar(nombre.trim())}([^\\p{L}\\p{N}]|$)`, 'iu'));
  if (typeof simbolo === 'string' && simbolo.trim().length >= 2) pruebas.push(new RegExp(`(^|[^\\p{L}\\p{N}$])\\$?${escapar(simbolo.trim().toUpperCase())}([^\\p{L}\\p{N}]|$)`, 'u'));
  return pruebas.some((re) => re.test(titulo));
}

const marca = (s) => s.replace(/CoinGecko/g, 'Coingecko');
const httpsOk = (u) => typeof u === 'string' && /^https:\/\/[^\s]+$/i.test(u);

function articulos(lista, { nombre, simbolo }, max) {
  return (Array.isArray(lista) ? lista : [])
    .filter((a) => a && typeof a.title === 'string' && httpsOk(a.url))
    .map((a) => ({
      // Brand rule of the app: the provider spells itself «CoinGecko» in its own feed; we always show «Coingecko».
      titulo: marca(a.title.trim()),
      url: a.url,
      fuente: typeof a.source_name === 'string' ? marca(a.source_name) : null,
      fecha: typeof a.posted_at === 'string' ? a.posted_at.slice(0, 10) : null,
      tipo: a.type === 'guide' ? 'guia' : 'noticia',
      sobreEste: trataDelToken(a.title, { nombre, simbolo }),
    }))
    .sort((a, b) => Number(b.sobreEste) - Number(a.sobreEste) || String(b.fecha).localeCompare(String(a.fecha)))
    .slice(0, max);
}

/** Live X searches (no X key needed: the user reads the real posts on x.com). */
export function busquedasX({ simbolo, mint, handle }, lang = 'en') {
  const t = T[lang === 'es' ? 'es' : 'en'];
  const out = [];
  if (typeof handle === 'string' && X_HANDLE.test(handle)) out.push({ id: 'cuenta', etiqueta: t.xCuenta(handle), url: `https://x.com/${handle}` });
  if (typeof simbolo === 'string' && CASHTAG.test(simbolo.trim())) {
    const s = simbolo.trim().toUpperCase();
    out.push({ id: 'cashtag', etiqueta: t.xCashtag(s), url: `https://x.com/search?q=${encodeURIComponent(`$${s}`)}&f=live` });
  }
  if (typeof mint === 'string' && mint) out.push({ id: 'mint', etiqueta: t.xMint, url: `https://x.com/search?q=${encodeURIComponent(mint)}&f=live` });
  return out;
}

/** The official X handle: from the coin page, else from the official links of the report. */
export function handleX({ coin = null, redes = null } = {}) {
  const h = coin?.links?.twitter_screen_name;
  if (typeof h === 'string' && X_HANDLE.test(h)) return h;
  for (const r of Array.isArray(redes) ? redes : []) {
    const m = typeof r?.url === 'string' ? /^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/?$/i.exec(r.url) : null;
    if (m) return m[1];
  }
  return null;
}

/** What to learn first: the topics behind its worst areas, the rug-pull topic when there is a warning. Max 3. */
export function temasParaAprender({ informe = null, alertaRug = null } = {}) {
  const temas = [];
  if (alertaRug) temas.push('rugpull');
  const orden = { rojo: 0, amarillo: 1 };
  const malas = (informe?.areas ?? []).filter((a) => a && (a.color === 'rojo' || a.color === 'amarillo')).sort((a, b) => orden[a.color] - orden[b.color]);
  for (const a of malas) {
    const t = TEMA_DE_AREA[a.id];
    if (t && !temas.includes(t)) temas.push(t);
  }
  for (const t of ['que-mide', 'consejo']) if (temas.length < 3 && !temas.includes(t)) temas.push(t);
  return temas.slice(0, 3);
}

/**
 * The whole research report. `fallos` names the steps whose call failed (shown as such, never as «nothing found»).
 * Returns { pasos, historia, noticias, guias, x, aprender, consejos }.
 */
export function investigacion({ mint, nombre = null, simbolo = null, coin = null, noticias = null, guias = null, informe = null, alertaRug = null, redes = null, historiaDetalle = null, cuentaMint = undefined, infoCg = null, nativo = false, fallos = {}, lang = 'en' }) {
  const t = T[lang === 'es' ? 'es' : 'en'];
  const quien = { nombre: nombre ?? coin?.name ?? null, simbolo: simbolo ?? coin?.symbol ?? null };
  const pasos = [];

  // 1. The coin page (story).
  let historia = null;
  if (coin) {
    const md = coin.market_data ?? {};
    historia = {
      descripcion: descripcionCorta(coin.description?.en),
      categorias: (Array.isArray(coin.categories) ? coin.categories : []).filter((c) => typeof c === 'string' && c).slice(0, 4),
      lanzamiento: typeof coin.genesis_date === 'string' ? coin.genesis_date : null,
      maximoFecha: typeof md.ath_date?.usd === 'string' ? md.ath_date.usd.slice(0, 10) : null,
      desdeMaximoPct: typeof md.ath_change_percentage?.usd === 'number' ? Math.round(md.ath_change_percentage.usd * 10) / 10 : null,
      seguidores: typeof coin.watchlist_portfolio_users === 'number' ? coin.watchlist_portfolio_users : null,
      votosPositivosPct: typeof coin.sentiment_votes_up_percentage === 'number' ? coin.sentiment_votes_up_percentage : null,
    };
    pasos.push({ id: 'ficha', estado: 'ok', texto: t.pasoFicha(quien.nombre ?? quien.simbolo ?? 'this token') });
  } else {
    pasos.push({ id: 'ficha', estado: fallos.coin ? 'fallo' : 'vacio', texto: fallos.coin ? t.pasoFallo : t.pasoFichaNo });
  }

  // 1b. The chain itself (contract v10): the mint account read from a Solana RPC, compared with Coingecko.
  // `cuentaMint` undefined = the check was not run (older callers): no step, no field.
  let cadena = null;
  if (cuentaMint !== undefined || fallos.cadena) {
    if (fallos.cadena) pasos.push({ id: 'cadena', estado: 'fallo', texto: t.pasoCadenaFallo });
    else {
      const leida = leerMint(cuentaMint, lang);
      if (!leida) pasos.push({ id: 'cadena', estado: 'vacio', texto: t.pasoCadenaNo });
      else {
        const coincide = compararAutoridades(leida, infoCg);
        const acuerdo = coincide.mint === 'difiere' || coincide.freeze === 'difiere' ? 'difiere' : coincide.mint === 'coincide' && coincide.freeze === 'coincide' ? 'coincide' : 'sin-dato';
        cadena = { ...leida, coincide };
        const revisar = leida.extensiones.filter((e) => e.riesgo !== 'info').length;
        pasos.push({ id: 'cadena', estado: 'ok', texto: t.pasoCadena(leida.programa, revisar, leida.mintAuthority, leida.freezeAuthority, acuerdo) });
      }
    }
  }

  // 2. News, split into «about this token» and «mentions it».
  const listaNoticias = articulos(noticias, quien, 6);
  const sobre = listaNoticias.filter((n) => n.sobreEste).length;
  if (fallos.noticias) pasos.push({ id: 'noticias', estado: 'fallo', texto: t.pasoFallo });
  else if (coin) pasos.push({ id: 'noticias', estado: listaNoticias.length ? 'ok' : 'vacio', texto: listaNoticias.length ? t.pasoNoticias(listaNoticias.length, sobre) : t.pasoNoticiasNo });

  // 3. Guides to read.
  const listaGuias = articulos(guias, quien, 4);
  if (fallos.guias) pasos.push({ id: 'guias', estado: 'fallo', texto: t.pasoFallo });
  else if (coin) pasos.push({ id: 'guias', estado: listaGuias.length ? 'ok' : 'vacio', texto: listaGuias.length ? t.pasoGuias(listaGuias.length) : t.pasoGuiasNo });

  // 4. X: official account + live searches.
  const handle = handleX({ coin, redes });
  const x = busquedasX({ simbolo: quien.simbolo, mint, handle }, lang);
  pasos.push({ id: 'x', estado: 'ok', texto: t.pasoX(handle) });

  // 5. What to learn first, and plain tips (education only: never buy or sell).
  const aprender = temasParaAprender({ informe, alertaRug });
  // A risky Token-2022 power goes first in «learn first» (lesson g-token_2022 of the app's glossary).
  if (cadena && (cadena.riesgoMaximo === 'alto' || cadena.riesgoMaximo === 'medio')) aprender.unshift('g-token_2022');
  // SOL: a beginner first learns what Solana is and why every transaction needs a little SOL (lessons of the app).
  if (nativo) aprender.unshift('g-solana', 'g-sol_gas');
  pasos.push({ id: 'aprender', estado: 'ok', texto: t.pasoAprender });
  const consejos = [];
  if (cadena?.riesgoMaximo === 'alto') consejos.push(t.consejoExtension);
  if (cadena && (cadena.coincide.mint === 'difiere' || cadena.coincide.freeze === 'difiere')) consejos.push(t.consejoDifiere);
  if ((historiaDetalle?.creadorVentas ?? 0) > 0) consejos.push(t.consejoCreador);
  if (alertaRug?.nivel === 'rojo') consejos.push(t.consejoRug);
  if (typeof historiaDetalle?.liquidezUsd === 'number' && historiaDetalle.liquidezUsd < 10_000) consejos.push(t.consejoLiquidez);
  if (coin && !fallos.noticias && sobre === 0) consejos.push(t.consejoSinNoticias);
  if (listaNoticias.length) consejos.push(t.consejoNoticias);
  consejos.push(t.consejoX);

  return { pasos, historia, cadena, verificar: enlacesVerificar(mint), noticias: listaNoticias, guias: listaGuias, x, aprender: aprender.slice(0, 3), consejos: consejos.slice(0, 3) };
}
