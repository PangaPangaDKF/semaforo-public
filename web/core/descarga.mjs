// L (Gemini 2026-12-14, owner's ANSEM case): ONE wallet dumping in the last hour, from the /trades payload the verdict
// already fetched (no extra call). PROVEN live 2026-12-14: /tokens/{mint}/trades returns the latest 300 trades with
// tx_from_address, kind, volume_in_usd, block_timestamp, is_anomalous; they span ~28 min (BONK) to ~2 h (ANSEM).
// Yellow: one wallet sold >= 15% of the best credible pool, or >= 40% of all sells of the hour.
// Red:    one wallet sold >= 30% of the best credible pool.
// Below $10,000 sold by that wallet nothing is flagged (noise on thin pools is already judged by «Market»).

export const VENTANA_MS = 60 * 60 * 1000;
export const MIN_USD = 10_000;
export const UMBRAL = { poolAmarillo: 15, poolRojo: 30, ventasAmarillo: 40, poolMinimoVentas: 1 };

/**
 * @returns {null | { nivel: 'amarillo'|'rojo', cartera: string, usd: number, pctPool: number|null, pctVentas: number, ventas: number }}
 */
export function descargaDeUnaCartera(trades, { liquidezUsd = null, ahora = Date.now() } = {}) {
  if (!Array.isArray(trades) || trades.length === 0) return null;
  const desde = ahora - VENTANA_MS;
  const porCartera = new Map();
  let total = 0;
  for (const t of trades) {
    if (t?.kind !== 'sell' || t.is_anomalous) continue;
    const cuando = Date.parse(t.block_timestamp);
    if (!Number.isFinite(cuando) || cuando < desde || cuando > ahora + 60_000) continue;
    const usd = Number(t.volume_in_usd);
    const quien = typeof t.tx_from_address === 'string' ? t.tx_from_address : null;
    if (!quien || !Number.isFinite(usd) || usd <= 0) continue;
    total += usd;
    const previo = porCartera.get(quien) ?? { usd: 0, ventas: 0 };
    porCartera.set(quien, { usd: previo.usd + usd, ventas: previo.ventas + 1 });
  }
  let cartera = null;
  let mayor = { usd: 0, ventas: 0 };
  for (const [quien, v] of porCartera) if (v.usd > mayor.usd) { cartera = quien; mayor = v; }
  if (!cartera || mayor.usd < MIN_USD) return null;
  const liq = Number(liquidezUsd);
  const pctPool = Number.isFinite(liq) && liq > 0 ? (100 * mayor.usd) / liq : null;
  const pctVentas = (100 * mayor.usd) / total;
  let nivel = null;
  if (pctPool != null && pctPool >= UMBRAL.poolRojo) nivel = 'rojo';
  // The «40% of the hour's sells» rule needs the sale to weigh at least 1% of the pool (stress matrix 2026-12-14:
  // USDC turned yellow for 10,699 USD against a 10 billion USD pool). Unknown pool: the volume rule alone.
  else if ((pctPool != null && pctPool >= UMBRAL.poolAmarillo) || (pctVentas >= UMBRAL.ventasAmarillo && (pctPool == null || pctPool >= UMBRAL.poolMinimoVentas))) nivel = 'amarillo';
  if (!nivel) return null;
  return { nivel, cartera, usd: mayor.usd, pctPool, pctVentas, ventas: mayor.ventas };
}
