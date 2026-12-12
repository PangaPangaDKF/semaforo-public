// The project pipeline: CoinGecko calls -> the semaforo core. Every optional piece fails to grey (null), never to a crash.
import { crearCliente } from '../core/precios.mjs';
import { PERFILES, informeProyecto, notaCarteras, queEsDeCartera, signosVitales, tipoDeCartera, validarPerfil, ventasDelDev } from '../core/semaforo.mjs';
import { alertaRug, historiaDetalle, redesDe } from '../core/historia.mjs';
import { entrada, proveedor } from './errores.mjs';

// Contract v5: `atribucion` stays a STRING (older APKs render it as text) with the verbatim guide phrase, and
// onchain-data routes add the sibling `atribucionOnchain`. The app never shows «Data: Coingecko API».
export const ATRIBUCION_DATOS = 'Powered by Coingecko API';
export const ATRIBUCION_ONCHAIN = 'On-chain data provided by GeckoTerminal';
export const ATRIBUCION_URL = 'https://www.coingecko.com/en/api';
const MINT = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
export const esMint = (q) => MINT.test(String(q ?? ''));

let compartido = null;
/** One client (and its cache) per server process: one CoinGecko call serves every user this process answers. On a
 * serverless host each warm instance has its own cache, and a cold start begins empty. */
export function clienteCompartido() {
  if (!compartido) compartido = crearCliente();
  return compartido;
}

export function resolverPerfil(perfil) {
  if (perfil == null) return PERFILES.normal;
  if (typeof perfil === 'string') {
    // Own properties only: 'constructor', 'toString', '__proto__' or 'hasOwnProperty' are not profiles (their
    // thresholds would be undefined and a concentrated, illiquid token would come out GREEN).
    if (!Object.hasOwn(PERFILES, perfil)) throw entrada(`unknown profile: ${perfil}`);
    return PERFILES[perfil];
  }
  if (typeof perfil === 'object') return validarPerfil(perfil);
  throw entrada('perfil must be a name or an object of numbers');
}

async function opcional(fn) {
  try { return await fn(); } catch { return null; }
}

/** Contract v6: like opcional, but records WHICH call failed so the report can tell «sin dato» from
 * «no se pudo preguntar» (429/5xx/timeout). */
async function conFallo(fallos, clave, fn) {
  try { return await fn(); } catch { fallos[clave] = true; return null; }
}

/** name/ticker/mint -> Solana tokens only. A pasted mint resolves directly through the contract endpoint. */
export async function buscarProyectos({ q, cliente }) {
  const texto = String(q ?? '').trim();
  if (texto.length < 1 || texto.length > 100) throw entrada('q must be 1 to 100 characters');
  if (esMint(texto)) {
    const c = await cliente.monedaPorContrato(texto);
    if (!c) return [];
    return [{ id: c.id ?? null, nombre: c.name ?? null, simbolo: c.symbol ?? null, mint: texto, imagen: c.image?.small ?? c.image?.thumb ?? null, rank: c.market_cap_rank ?? null }];
  }
  const d = await cliente.buscar(texto);
  const coins = (d?.coins ?? []).slice(0, 10);
  const salida = [];
  for (const c of coins) {
    const ficha = await opcional(() => cliente.moneda(c.id));
    const mint = ficha?.platforms?.solana;
    if (!mint) continue;
    salida.push({ id: c.id, nombre: c.name ?? ficha?.name ?? null, simbolo: c.symbol ?? ficha?.symbol ?? null, mint, imagen: c.large ?? c.thumb ?? ficha?.image?.small ?? null, rank: c.market_cap_rank ?? null });
  }
  return salida;
}

/** The project color for alerts: 3 shared calls (info, pools, trades) + the dev wallet trades when there is a creator. */
export async function estadoDeProyecto({ cliente, mint, perfil = PERFILES.normal, lang = 'en', ahora = Date.now() }) {
  const fallos = {};
  const info = await conFallo(fallos, 'info', () => cliente.infoMint(mint));
  const pools = await conFallo(fallos, 'pools', () => cliente.poolsMint(mint));
  const trades = await conFallo(fallos, 'trades', () => cliente.tradesToken(mint));
  const tradesDev = info?.developer_address ? await conFallo(fallos, 'tradesDev', () => cliente.tradesCartera(info.developer_address)) : null;
  return informeProyecto({ mint, info, pools, trades, tradesDev, perfil, lang, ahora, fallos });
}

/** The full screen: ficha + semaforo + story. Required fields are null when CoinGecko does not know the mint. */
export async function informeCompleto({ cliente, mint, perfil = PERFILES.normal, lang = 'en', ahora = Date.now() }) {
  if (!esMint(mint)) throw entrada('invalid mint');
  const fallos = {};
  const ficha = await conFallo(fallos, 'ficha', () => cliente.monedaPorContrato(mint));
  // Not listed on Coingecko (404, PROVEN for a fresh pump.fun mint): the onchain token page still has name, symbol,
  // image and price (contract v3). Same shared cache and 8 s timeout as every other call.
  const onchain = ficha || typeof cliente.tokenOnchain !== 'function' ? null : await conFallo(fallos, 'onchain', () => cliente.tokenOnchain(mint));
  const precioOnchain = onchain?.price_usd != null && Number.isFinite(Number(onchain.price_usd)) ? Number(onchain.price_usd) : null;
  const info = await conFallo(fallos, 'info', () => cliente.infoMint(mint));
  const pools = await conFallo(fallos, 'pools', () => cliente.poolsMint(mint));
  const trades = await conFallo(fallos, 'trades', () => cliente.tradesToken(mint));
  const tradesDev = info?.developer_address ? await conFallo(fallos, 'tradesDev', () => cliente.tradesCartera(info.developer_address)) : null;
  const coin = ficha?.id ? await conFallo(fallos, 'coin', () => cliente.moneda(ficha.id)) : null;
  const dueños = await conFallo(fallos, 'duenos', () => cliente.duenosHistoria(mint));
  const volHaceUnAno = ficha?.id ? await conFallo(fallos, 'vol', () => cliente.volumenHaceUnAno(ficha.id)) : null;
  const ultimaOperacion = trades?.[0]?.block_timestamp ?? null;
  const vida = signosVitales({ coin, dueños, volHaceUnAno, ultimaOperacion, ahora, lang });
  const creador = {
    direccion: info?.developer_address ?? null,
    pct: info?.developer_holding_percentage != null ? Number(info.developer_holding_percentage) : null,
    ventas: tradesDev ? ventasDelDev(mint, tradesDev).ventas : null,
  };
  // Contract v6: the SAME top_holders call asks for 10 (an LP reserve can sit in the top 10); the screen still shows 5.
  // A failure here is never a 500: mayores stays [] and the note says it.
  let mayores = null;
  if (typeof cliente.mayoresDuenos === 'function') {
    try { mayores = await cliente.mayoresDuenos(mint, 10); } catch { mayores = null; }
  }
  const mayores10 = (Array.isArray(mayores) ? mayores : []).map((h) => ({ ...h, ...tipoDeCartera(h, creador.direccion, lang) }));
  const informe = informeProyecto({ mint, info, pools, trades, tradesDev, vida, perfil, lang, ahora, fallos, mayores: mayores10, coin });
  const detalleHistoria = historiaDetalle({ coin, pools, dueños, creador, ultimaOperacion, ahora });
  return {
    mint,
    nombre: ficha?.name ?? onchain?.name ?? null,
    simbolo: ficha?.symbol ?? onchain?.symbol ?? null,
    imagen: ficha?.image?.small ?? ficha?.image?.large ?? onchain?.image_url ?? null,
    precioUsd: coin?.market_data?.current_price?.usd ?? ficha?.market_data?.current_price?.usd ?? precioOnchain,
    cambio24h: coin?.market_data?.price_change_percentage_24h ?? ficha?.market_data?.price_change_percentage_24h ?? null,
    creador,
    carteras: {
      creador: creador.direccion ? creador : null,
      mayores: mayores10.slice(0, 5),
      nota: notaCarteras(lang, mayores != null),
    },
    informe,
    historia: vida.historia ?? null,
    // Contract v8 (owner 2026-12-12): story numbers, rug-pull warning (null = no signal, never green) and the
    // official links CoinGecko lists. All from data fetched above: no extra CoinGecko call.
    historiaDetalle: detalleHistoria,
    alertaRug: alertaRug(detalleHistoria, lang),
    redes: redesDe({ info, ficha }),
    actualizado: new Date(ahora).toISOString(),
    atribucion: ATRIBUCION_DATOS,
    atribucionOnchain: ATRIBUCION_ONCHAIN,
    atribucionUrl: ATRIBUCION_URL,
  };
}

/** A followed wallet: balances, rows and the latest operations. */
export async function carteraDe({ cliente, dir, lang = 'en' }) {
  if (!esMint(dir)) throw entrada('invalid address');
  const saldos = await cliente.carteraSaldos(dir);
  if (!saldos) throw proveedor('CoinGecko did not return the wallet balances.');
  const filas = (saldos.balances ?? []).map((b) => ({ simbolo: b.symbol ?? null, mint: b.address ?? null, cantidad: b.balance ?? null, usd: b.value_usd ?? null }));
  const porMint = new Map(filas.map((f) => [f.mint, f.simbolo]));
  // Contract v6: a failed trades call is not «no trades»: queEs.tipo is null then.
  let trades = null;
  try { trades = await cliente.tradesCartera(dir); } catch { trades = null; }
  const lista = Array.isArray(trades) ? trades : [];
  const ultimas = lista.slice(0, 10).map((t) => {
    const tipo = t.kind === 'sell' ? 'venta' : 'compra';
    const mint = tipo === 'venta' ? t.from_token_address : t.to_token_address;
    return { tipo, simbolo: porMint.get(mint) ?? (mint ? `${mint.slice(0, 4)}…${mint.slice(-4)}` : null), usd: Number(t.volume_in_usd) || 0, cuando: t.block_timestamp ?? null };
  });
  return { direccion: dir, totalUsd: saldos.total_value_usd ?? null, filas, ultimas, queEs: queEsDeCartera(trades, saldos.total_value_usd, lang), atribucion: ATRIBUCION_DATOS, atribucionOnchain: ATRIBUCION_ONCHAIN, atribucionUrl: ATRIBUCION_URL };
}

/** The home list (contract v5): trending Solana pools, the base token of each, deduplicated by mint, max 8.
 * It is the only cached extra Coingecko call; names come from GeckoTerminal, so the list is language-neutral. */
export async function tendenciasDeMercado({ cliente, limite = 8 }) {
  const resultados = await cliente.tendencias(limite);
  return { resultados, atribucion: ATRIBUCION_DATOS, atribucionOnchain: ATRIBUCION_ONCHAIN, atribucionUrl: ATRIBUCION_URL };
}
