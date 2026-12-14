// Token history, rug-pull warning and official social links (owner 2026-12-12, Gemini block 5).
// Pure functions over data the server ALREADY fetches for /api/proyecto (no extra Coingecko call):
//   coin  = /coins/{id}            (ATH/ATL dates, drop from ATH)
//   ficha = /coins/solana/contract/{mint}  (links: homepage, twitter_screen_name, telegram_channel_identifier, chat_url)
//   info  = /onchain/networks/solana/tokens/{mint}/info (websites, twitter_handle, telegram_handle, discord_url)
//   pools, dueños (holders chart), trades, creator sales.
// The warning NEVER changes the traffic-light verdict and is never green: no signals = no banner; no data = grey.

import { motivoSospecha } from './pools.mjs';

const TEXTOS = {
  en: {
    tituloRojo: 'This token looks rugged or abandoned',
    tituloAmarillo: 'Its history has warning signs',
    tituloGris: 'Not enough history to check it',
    caida: (pct) => `Its price is ${pct}% below its all-time high.`,
    liquidezNula: (usd) => `Almost no money left in its pools (about $${usd}): selling may be impossible.`,
    liquidezBaja: (usd) => `Very little money in its pools (about $${usd}).`,
    creadorVendio: (n) => `The creator sold in recent trades (${n} sale${n === 1 ? '' : 's'}).`,
    duenosCaen: (pct) => `Holders fell ${pct}% over its history.`,
    sinOperaciones: (dias) => `Nobody has traded it for ${dias} days.`,
    sinDatos: 'Coingecko has no price or pool history for it: unknown is never safe.',
  },
  es: {
    tituloRojo: 'Este token parece estafa (rug) o abandonado',
    tituloAmarillo: 'Su historia tiene señales de alerta',
    tituloGris: 'No hay historia suficiente para revisarlo',
    caida: (pct) => `Su precio está ${pct}% por debajo de su máximo histórico.`,
    liquidezNula: (usd) => `Casi no queda dinero en sus pools (unos $${usd}): quizá no puedas vender.`,
    liquidezBaja: (usd) => `Muy poco dinero en sus pools (unos $${usd}).`,
    creadorVendio: (n) => `El creador vendió en las operaciones recientes (${n} venta${n === 1 ? '' : 's'}).`,
    duenosCaen: (pct) => `Sus dueños bajaron ${pct}% a lo largo de su historia.`,
    sinOperaciones: (dias) => `Nadie lo opera hace ${dias} días.`,
    sinDatos: 'Coingecko no tiene historia de precio ni de pools: desconocido nunca es seguro.',
  },
};

const DIA = 86_400_000;
const num = (v) => (v == null || v === '' ? null : Number.isFinite(Number(v)) ? Number(v) : null);
const fecha = (v) => (v ? String(v).slice(0, 10) : null);
const miles = (n) => Math.round(n).toLocaleString('en-US');

/**
 * Best pool liquidity in USD, or null when there is no pool data. An EMPTY list is also null: a brand-new token may not
 * be indexed yet, and «$0» there would read as a drained rug (Gemini review E, 2026-12-12).
 */
function mejorLiquidez(pools) {
  if (!Array.isArray(pools)) return null;
  // Only CREDIBLE pools (web/core/pools.mjs, 2026-12-14): a fake $318M pool must not mark a scam's pools as deep and
  // remove its red rug-pull banner. Only impossible pools = unknown (null).
  const vals = pools.filter((p) => !motivoSospecha(p)).map((p) => num(p?.liquidezUsd)).filter((v) => v != null);
  return vals.length ? Math.max(...vals) : null;
}

/** Numbers behind the story, for the «Token history» block. Every field may be null (unknown). */
export function historiaDetalle({ coin = null, pools = null, dueños = null, creador = null, ultimaOperacion = null, ahora = Date.now() } = {}) {
  const m = coin?.market_data ?? {};
  let duenosAntes = null, duenosAhora = null, duenosCambioPct = null, duenosDesde = null;
  if (Array.isArray(dueños) && dueños.length >= 2) {
    duenosAntes = num(dueños[0]?.[1]);
    duenosAhora = num(dueños.at(-1)?.[1]);
    duenosDesde = fecha(dueños[0]?.[0]);
    if (duenosAntes > 0 && duenosAhora != null) duenosCambioPct = Math.round((100 * (duenosAhora - duenosAntes)) / duenosAntes);
  }
  const t = ultimaOperacion ? Date.parse(ultimaOperacion) : NaN;
  const ventas = typeof creador?.ventas === 'number' ? creador.ventas : null;
  return {
    caidaDesdeMaximoPct: num(m.ath_change_percentage?.usd),
    maximoFecha: fecha(m.ath_date?.usd),
    minimoFecha: fecha(m.atl_date?.usd),
    duenosAntes,
    duenosAhora,
    duenosCambioPct,
    duenosDesde,
    liquidezUsd: mejorLiquidez(pools),
    diasSinOperar: Number.isFinite(t) ? Math.max(0, Math.floor((ahora - t) / DIA)) : null,
    creadorVentas: ventas,
  };
}

/**
 * Rug-pull / abandoned warning. Decisive alone: drop ≥ 98% from ATH (PROVEN 2026-12-12: LIBRA -99.8%, HAWK -99.5%)
 * or pools under $1,000 (you may not be able to sell). Strong: drop ≥ 95%, no trade in 7+ days.
 * Weak: drop ≥ 90%, pools under $10,000, creator sold, holders down ≥ 50%.
 * rojo = a decisive signal, 2 strong, or 1 strong + 2 more; amarillo = any signal; gris = no price AND no pool
 * data; null = nothing seen.
 */
export function alertaRug(detalle, lang = 'en') {
  const t = TEXTOS[lang] ?? TEXTOS.en;
  const d = detalle ?? {};
  const senales = [];
  const caida = d.caidaDesdeMaximoPct;
  // A 98%+ fall decides alone only when the pools are thin or unknown: an old coin still holding $50,000+ is hurt, not
  // necessarily rugged (Gemini review E, 2026-12-12). It still counts as a strong signal.
  const poolsHondos = d.liquidezUsd != null && d.liquidezUsd >= 50_000;
  if (caida != null && caida <= -90) senales.push({ id: 'caida', fuerte: caida <= -95, decisiva: caida <= -98 && !poolsHondos, texto: t.caida(Math.abs(caida).toFixed(1)) });
  if (d.liquidezUsd != null && d.liquidezUsd < 10_000) {
    const fuerte = d.liquidezUsd < 1_000;
    senales.push({ id: 'liquidez', fuerte, decisiva: fuerte, texto: fuerte ? t.liquidezNula(miles(d.liquidezUsd)) : t.liquidezBaja(miles(d.liquidezUsd)) });
  }
  if (d.diasSinOperar != null && d.diasSinOperar >= 7) senales.push({ id: 'abandonado', fuerte: true, texto: t.sinOperaciones(d.diasSinOperar) });
  if (d.creadorVentas != null && d.creadorVentas > 0) senales.push({ id: 'creador', fuerte: true, texto: t.creadorVendio(d.creadorVentas) });
  if (d.duenosCambioPct != null && d.duenosCambioPct <= -50) senales.push({ id: 'duenos', fuerte: false, texto: t.duenosCaen(Math.abs(d.duenosCambioPct)) });

  const fuertes = senales.filter((s) => s.fuerte).length;
  const decisiva = senales.some((s) => s.decisiva);
  if (decisiva || fuertes >= 2 || (fuertes >= 1 && senales.length >= 3)) return { nivel: 'rojo', titulo: t.tituloRojo, senales };
  // G (Gemini review, 2026-12-12): an old fall under 98% as the ONLY sign, on a coin with deep pools that traded this
  // week, is history, not a warning (BONK -96.8%): the «Token history» card already shows the fall. No banner.
  const activoReciente = d.diasSinOperar != null && d.diasSinOperar < 7;
  if (senales.length === 1 && senales[0].id === 'caida' && caida > -98 && poolsHondos && activoReciente) return null;
  if (senales.length > 0) return { nivel: 'amarillo', titulo: t.tituloAmarillo, senales };
  if (caida == null && d.liquidezUsd == null) return { nivel: 'gris', titulo: t.tituloGris, senales: [{ id: 'sin-datos', fuerte: false, texto: t.sinDatos }] };
  return null;
}

const HANDLE_X = /^[A-Za-z0-9_]{1,15}$/;
const HANDLE_TG = /^[A-Za-z0-9_]{4,64}$/;

/** Only plain https links to a real host; anything else (javascript:, http:, data:, spaces) is dropped. */
function httpsSeguro(raw) {
  if (typeof raw !== 'string') return null;
  const s = raw.trim();
  if (!s || /\s/.test(s)) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:' || !u.hostname.includes('.')) return null;
    return u.toString();
  } catch {
    return null;
  }
}

function tipoDeUrl(url) {
  const h = new URL(url).hostname.replace(/^www\./, '');
  if (h === 'x.com' || h === 'twitter.com') return 'x';
  if (h === 't.me' || h === 'telegram.me') return 'telegram';
  if (h === 'discord.gg' || h === 'discord.com') return 'discord';
  return 'web';
}

/**
 * Official links as Coingecko lists them (two sources merged, deduplicated, max 6). Handles become x.com / t.me
 * URLs only when they look like a real handle. The app opens them after a caution prompt; Coingecko does not verify
 * them for us, so they are never a safety signal.
 */
export function redesDe({ info = null, ficha = null } = {}) {
  const urls = [];
  const add = (u) => { const ok = httpsSeguro(u); if (ok && !urls.includes(ok)) urls.push(ok); };
  const l = ficha?.links ?? {};
  for (const u of Array.isArray(info?.websites) ? info.websites : []) add(u);
  for (const u of Array.isArray(l.homepage) ? l.homepage : []) add(u);
  const x = [info?.twitter_handle, l.twitter_screen_name].find((h) => typeof h === 'string' && HANDLE_X.test(h));
  if (x) add(`https://x.com/${x}`);
  const tg = [info?.telegram_handle, l.telegram_channel_identifier].find((h) => typeof h === 'string' && HANDLE_TG.test(h));
  if (tg) add(`https://t.me/${tg}`);
  add(info?.discord_url);
  for (const u of Array.isArray(l.chat_url) ? l.chat_url : []) add(u);
  const porTipo = new Set();
  const salida = [];
  // One link per kind first (X, Telegram, Discord, web), then the rest, max 6.
  for (const url of urls) {
    const tipo = tipoDeUrl(url);
    if (!porTipo.has(tipo)) { porTipo.add(tipo); salida.push({ tipo, url }); }
  }
  for (const url of urls) if (salida.length < 6 && !salida.some((s) => s.url === url)) salida.push({ tipo: tipoDeUrl(url), url });
  return salida.slice(0, 6);
}
