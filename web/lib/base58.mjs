// Base58 (Bitcoin/Solana alphabet). Needed to turn a wallet address into the 32 ed25519 public-key bytes (SIWS) without
// pulling a whole Solana SDK into the server.
const ALFABETO = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const INDICE = new Map([...ALFABETO].map((c, i) => [c, i]));

export function codificarBase58(bytes) {
  const b = Uint8Array.from(bytes);
  let n = 0n;
  for (const x of b) n = n * 256n + BigInt(x);
  let s = '';
  while (n > 0n) { s = ALFABETO[Number(n % 58n)] + s; n /= 58n; }
  for (const x of b) { if (x === 0) s = '1' + s; else break; }
  return s;
}

export function decodificarBase58(texto) {
  const t = String(texto ?? '');
  let n = 0n;
  for (const c of t) {
    const v = INDICE.get(c);
    if (v == null) throw new Error(`invalid base58 character: ${c}`);
    n = n * 58n + BigInt(v);
  }
  const bytes = [];
  while (n > 0n) { bytes.unshift(Number(n % 256n)); n /= 256n; }
  for (const c of t) { if (c === '1') bytes.unshift(0); else break; }
  return Uint8Array.from(bytes);
}
