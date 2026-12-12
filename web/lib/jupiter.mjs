// Sell with one tap: Jupiter quote and the UNSIGNED swap transaction (the user signs it with MWA; the server never sells).
// lite-api.jup.ag answered 200 live on 2026-12-07; the docs (dev.jup.ag) show api.jup.ag with an x-api-key, so an optional
// JUPITER_API_KEY is sent when configured. Devnet: real mainnet quote, no transaction (simulacion: true).
import { entrada, proveedor } from './errores.mjs';
import { conTimeout } from './tiempo.mjs';

export const USDC_MAINNET = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
export const JUPITER_BASE = 'https://lite-api.jup.ag/swap/v1';
const PUBKEY = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

const MENSAJES = {
  en: 'Devnet: this is a real mainnet quote, but the sell transaction is only built on mainnet.',
  es: 'Devnet: esta es una cotización real de mainnet, pero la transacción de venta solo se arma en mainnet.',
};

export async function cotizarVenta({ mint, cantidad, direccion, cluster = 'devnet', lang = 'en', fetchImpl = fetch, apiKey = process.env.JUPITER_API_KEY, slippageBps = 50, tiempoMs = 8_000 }) {
  if (!PUBKEY.test(String(mint ?? ''))) throw entrada('invalid mint');
  if (!PUBKEY.test(String(direccion ?? ''))) throw entrada('invalid address');
  if (!/^\d+$/.test(String(cantidad ?? '')) || String(cantidad).length > 20) throw entrada('cantidad must be raw units as a string of digits');
  const unidades = BigInt(String(cantidad));
  if (unidades === 0n || unidades > 2n ** 64n - 1n) throw entrada('cantidad must be between 1 and 2^64-1 raw units');
  const headers = { accept: 'application/json' };
  if (apiKey) headers['x-api-key'] = apiKey;
  // Every outbound call is capped (8 s by default): a silent Jupiter becomes a 502 `proveedor`, never a hang.
  const pedir = conTimeout(fetchImpl, { timeoutMs: tiempoMs, mensaje: 'Jupiter did not answer in time.' });
  const qs = new URLSearchParams({ inputMint: mint, outputMint: USDC_MAINNET, amount: String(cantidad), slippageBps: String(slippageBps) });
  let rq;
  try { rq = await pedir(`${JUPITER_BASE}/quote?${qs}`, { headers }); } catch (e) { if (e?.codigo) throw e; throw proveedor('Jupiter did not answer.'); }
  if (!rq.ok) throw proveedor(`Jupiter answered ${rq.status}.`);
  const quote = await rq.json();
  // The quote must be for what we asked: our mint in, mainnet USDC out (never a different route passed through).
  if (quote?.inputMint !== mint || quote?.outputMint !== USDC_MAINNET) throw proveedor('Jupiter returned a quote for another route.');
  const cotizacion = {
    salidaUsdc: Number(quote?.outAmount ?? 0) / 1e6,
    impactoPct: Number(quote?.priceImpactPct ?? 0) * 100,
    ruta: (quote?.routePlan ?? []).map((p) => p?.swapInfo?.label).filter(Boolean).join(' -> '),
  };
  if (cluster !== 'mainnet') return { cotizacion, simulacion: true, texto: MENSAJES[lang] ?? MENSAJES.en };
  let rs;
  try {
    rs = await pedir(`${JUPITER_BASE}/swap`, {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ quoteResponse: quote, userPublicKey: direccion, wrapAndUnwrapSol: true, dynamicComputeUnitLimit: true }),
    });
  } catch (e) { if (e?.codigo) throw e; throw proveedor('Jupiter did not answer.'); }
  if (!rs.ok) throw proveedor(`Jupiter answered ${rs.status}.`);
  const swap = await rs.json();
  if (!swap?.swapTransaction) throw proveedor('Jupiter did not return a transaction.');
  return { cotizacion, tx: swap.swapTransaction };
}
