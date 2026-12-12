// One guard for every outbound call: 8 s by default, then a 502 `proveedor` (contract principle 8), never a hang.
// The real fetch honours the AbortSignal; the Promise.race also covers a fetch that ignores it.
import { proveedor } from './errores.mjs';

export const TIEMPO_MS = 8_000;

export function conTimeout(fetchImpl, { timeoutMs = TIEMPO_MS, mensaje = 'The provider did not answer in time.' } = {}) {
  return async (url, init = {}) => {
    const ctrl = new AbortController();
    let t;
    const vence = new Promise((_, rechazar) => {
      // Reject first, then abort: the abort makes fetch reject too, and our 502 must win the race (not an AbortError).
      t = setTimeout(() => { rechazar(proveedor(mensaje)); ctrl.abort(); }, timeoutMs);
    });
    try {
      return await Promise.race([fetchImpl(url, { ...init, signal: ctrl.signal }), vence]);
    } finally {
      clearTimeout(t);
    }
  };
}
