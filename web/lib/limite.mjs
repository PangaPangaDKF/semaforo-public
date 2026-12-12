// A simple in-memory limit per caller (60 requests a minute by default). One process, no storage.
// The bucket map is capped (LRU, 10 000 entries by default) so a flood of distinct keys cannot grow memory without bound.
export function crearLimite({ max = 60, ventanaMs = 60_000, ahora = Date.now, maxClaves = 10_000 } = {}) {
  const cubos = new Map();
  const recortar = () => { while (cubos.size > maxClaves) cubos.delete(cubos.keys().next().value); };
  const permitido = (clave) => {
    const t = ahora();
    const c = cubos.get(clave);
    if (c) { cubos.delete(clave); cubos.set(clave, c); } // LRU: the most recently used goes last
    if (!c || t - c.t >= ventanaMs) { cubos.set(clave, { t, n: 1 }); recortar(); return true; }
    if (c.n >= max) return false;
    c.n += 1;
    return true;
  };
  permitido.cubos = cubos;
  return permitido;
}
