// Solana RPC for the Gecko's on-chain check (contract v10). Server-side, read-only, one method: getAccountInfo of a
// mint (jsonParsed). SOLANA_RPC_URL may point to a private RPC; the default is the public mainnet endpoint (rate
// limited, fine for one call per research, cached 10 min per mint and shared by every user of this process).
import { crearCache } from '../core/precios.mjs';
import { conTimeout } from './tiempo.mjs';

export const RPC_PUBLICO = 'https://api.mainnet-beta.solana.com';
const MINT = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function crearRpc({ env = process.env, fetchImpl = fetch, cache = crearCache({ ttlMs: 600_000, max: 2_000 }), tiempoMs = 6_000 } = {}) {
  const url = typeof env.SOLANA_RPC_URL === 'string' && /^https:\/\//.test(env.SOLANA_RPC_URL) ? env.SOLANA_RPC_URL : RPC_PUBLICO;
  const pedir = conTimeout(fetchImpl, { timeoutMs: tiempoMs, mensaje: 'Solana RPC did not answer in time.' });
  return {
    /** RPC `result.value` of the mint account (null = no such account). Throws on a transport or RPC error. */
    async cuentaMint(mint) {
      if (!MINT.test(String(mint ?? ''))) throw new Error('invalid mint');
      return cache.get(`rpc mint ${mint}`, async () => {
        const r = await pedir(url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getAccountInfo', params: [mint, { encoding: 'jsonParsed', commitment: 'confirmed' }] }),
        });
        // Never echo the upstream body: a private RPC URL may carry a key.
        if (!r.ok) throw new Error(`Solana RPC answered ${r.status}`);
        const j = await r.json();
        if (j?.error) throw new Error('Solana RPC error');
        return j?.result?.value ?? null;
      });
    },
  };
}

let compartido = null;
export function rpcCompartido() {
  if (!compartido) compartido = crearRpc();
  return compartido;
}
