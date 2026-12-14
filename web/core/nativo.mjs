// Solana's native coin (owner 2026-12-14: «el token solana como el token sano de la red»). SOL is not an SPL token:
// apps trade it as wrapped SOL (wSOL, So111…112). PROVEN live 2026-12-14 before this: the wSOL mint was judged like a
// memecoin -> yellow 69, because its 10 biggest holders are DeFi programs and pools (not the SOL supply) and it has no
// creator wallet (grey). Here those two areas become grey with the real reason (never green on missing data), and the
// story, news and guides come from Coingecko's «solana» coin page instead of «wrapped-solana».

export const NATIVOS = {
  So11111111111111111111111111111111111111112: { coinId: 'solana', nombre: 'Solana', simbolo: 'SOL' },
};

/** The native-coin entry for this mint, or null. */
export function nativoDe(mint) {
  return Object.hasOwn(NATIVOS, String(mint ?? '')) ? NATIVOS[mint] : null;
}

const T = {
  en: {
    creador: 'SOL has no creator wallet: it is the native coin of the Solana network, issued by the protocol itself (staking rewards). Not judged.',
    duenos: 'These wallets hold WRAPPED SOL (wSOL): mostly DeFi programs, pools and exchanges, not the real SOL supply. Not judged.',
    resumen: 'SOL is the native coin of Solana: it pays the fee (gas) of every transaction and secures the network through staking.',
  },
  es: {
    creador: 'SOL no tiene billetera creadora: es la moneda nativa de la red Solana y la emite el propio protocolo (recompensas de staking). No se juzga.',
    duenos: 'Estas billeteras tienen SOL ENVUELTO (wSOL): sobre todo programas DeFi, pools y exchanges, no el suministro real de SOL. No se juzga.',
    resumen: 'SOL es la moneda nativa de Solana: paga la comisión (gas) de cada transacción y protege la red con el staking.',
  },
};

export function textosNativo(lang = 'en') {
  return T[lang === 'es' ? 'es' : 'en'];
}

/** Areas that do not apply to a native coin become grey with their reason; every other area is untouched. */
export function ajustarAreasNativo(areas, lang = 'en') {
  const t = textosNativo(lang);
  for (const a of areas) {
    if (a.id !== 'creador' && a.id !== 'duenos') continue;
    a.color = 'gris';
    a.puntos = null;
    a.razones = [t[a.id]];
    a.detalle = t[a.id];
    delete a.porQueFalta;
  }
  return areas;
}

/** «sol», «solana», «wsol», «$SOL», «wrapped sol»: the user means the network's coin. Returns its mint or null. */
export function mintNativoDeBusqueda(q) {
  const t = String(q ?? '').trim().toLowerCase().replace(/^\$/, '');
  if (!/^(sol|solana|wsol|wrapped sol|wrapped solana)$/.test(t)) return null;
  return Object.keys(NATIVOS)[0];
}

// Regulated stablecoins (stress matrix 2026-12-14: USDC was RED 39 live). Their issuer keeps freeze and mint
// authority ON PURPOSE (legal compliance): a real power over your coins, shown as yellow with the issuer named,
// never as a rug-pull red. Mints PROVEN live 2026-12-14 via /api/buscar (Coingecko ids usd-coin, tether, paypal-usd).
export const EMISORES_REGULADOS = {
  EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: { simbolo: 'USDC', emisor: 'Circle' },
  Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB: { simbolo: 'USDT', emisor: 'Tether' },
  '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo': { simbolo: 'PYUSD', emisor: 'Paxos (PayPal)' },
};

export function emisorDe(mint) {
  return Object.hasOwn(EMISORES_REGULADOS, String(mint ?? '')) ? EMISORES_REGULADOS[mint] : null;
}

const TE = {
  en: (s, e) => `${s} is a regulated stablecoin: its issuer (${e}) can freeze accounts and mint more. That is how it follows the law, not a rug-pull sign, but your coins can be frozen.`,
  es: (s, e) => `${s} es una stablecoin regulada: su emisor (${e}) puede congelar cuentas y crear más. Así cumple la ley, no es señal de rugpull, pero tus monedas pueden ser congeladas.`,
};

/** «Token rules» of a regulated stablecoin: yellow with the issuer named (never red, never green). */
export function ajustarReglasEmisor(areas, emisor, lang = 'en', puntosAmarillo = null) {
  const a = areas.find((x) => x.id === 'reglas');
  if (!a || !emisor || a.color === 'verde' || a.color === 'gris') return areas;
  const texto = TE[lang === 'es' ? 'es' : 'en'](emisor.simbolo, emisor.emisor);
  a.color = 'amarillo';
  a.puntos = puntosAmarillo;
  a.razones = [texto];
  a.detalle = texto;
  return areas;
}
