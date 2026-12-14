// The Gecko reads the chain itself (owner 2026-12-14: «usa también herramientas de Solana que ya manejamos»). Pure:
// it gets the `getAccountInfo(mint, {encoding:"jsonParsed"})` value from a Solana RPC and explains it. A second source
// next to Coingecko: mint/freeze authority straight from the mint account, the token program, and the Token-2022
// extensions Coingecko does not flag (skill solana-dev references/tokens.md).
// PROVEN live 2026-12-14: JUP = SPL Token, no authorities, no extensions; PYUSD (2b1kV6…) = Token-2022 with
// mintCloseAuthority, permanentDelegate, transferFeeConfig (0 bps, authority set), confidentialTransferMint,
// confidentialTransferFeeConfig, transferHook (programId null), metadataPointer, tokenMetadata.

export const PROGRAMA_SPL = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
export const PROGRAMA_2022 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';

const T = {
  en: {
    permanentDelegate: 'Permanent delegate: one address can move or burn tokens from ANY holder. Regulated stablecoins use it for legal seizures; in a memecoin it is a huge red flag.',
    feeActiva: (pct) => `Transfer fee: ${pct}% of every transfer is withheld.`,
    feePuede: 'Transfer fee is 0% now, but an authority can raise it.',
    hookActivo: 'Transfer hook: every transfer runs a program chosen by the creator; it could block sales.',
    hookPuede: 'Transfer hook is off now, but an authority can switch it on.',
    noTransferible: 'Non-transferable: this token cannot be sent or sold.',
    congeladaPorDefecto: 'New accounts start frozen: someone must unfreeze yours before you can move it.',
    pausadoAhora: 'Transfers are PAUSED right now.',
    pausable: 'An authority can pause every transfer of this token.',
    cierreMint: 'The mint can be closed by an authority (only when its supply is zero).',
    confidencial: 'Balances and transfers can be made confidential (hidden amounts).',
    escala: 'The displayed balance can be rescaled by an authority (scaled UI amount).',
    interes: 'The displayed balance grows with an interest rate set by an authority.',
    otra: (id) => `Extension «${id}».`,
  },
  es: {
    permanentDelegate: 'Delegado permanente: una dirección puede mover o quemar tokens de CUALQUIER dueño. Las stablecoins reguladas lo usan para embargos legales; en una memecoin es una alarma enorme.',
    feeActiva: (pct) => `Comisión por transferencia: se retiene ${pct}% de cada transferencia.`,
    feePuede: 'La comisión por transferencia es 0% ahora, pero una autoridad puede subirla.',
    hookActivo: 'Hook de transferencia: cada transferencia ejecuta un programa elegido por el creador; podría bloquear ventas.',
    hookPuede: 'El hook de transferencia está apagado, pero una autoridad puede encenderlo.',
    noTransferible: 'No transferible: este token no se puede enviar ni vender.',
    congeladaPorDefecto: 'Las cuentas nuevas nacen congeladas: alguien debe descongelar la tuya antes de moverla.',
    pausadoAhora: 'Las transferencias están PAUSADAS ahora mismo.',
    pausable: 'Una autoridad puede pausar todas las transferencias de este token.',
    cierreMint: 'Una autoridad puede cerrar el mint (solo cuando su suministro es cero).',
    confidencial: 'Los saldos y transferencias pueden hacerse confidenciales (montos ocultos).',
    escala: 'Una autoridad puede reescalar el saldo que ves (scaled UI amount).',
    interes: 'El saldo que ves crece con una tasa de interés fijada por una autoridad.',
    otra: (id) => `Extensión «${id}».`,
  },
};

/** Extensions that only describe the token (name, logo, groups): never shown as a risk. */
const SOLO_INFO = new Set(['metadataPointer', 'tokenMetadata', 'groupPointer', 'groupMemberPointer', 'tokenGroup', 'tokenGroupMember', 'confidentialTransferFeeConfig', 'confidentialMintBurn']);

const conValor = (v) => typeof v === 'string' && v.length > 0;

/** One Token-2022 extension -> { id, riesgo: 'alto'|'medio'|'info', texto } or null when it is only metadata. */
export function riesgoExtension(ext, lang = 'en') {
  const t = T[lang === 'es' ? 'es' : 'en'];
  const id = typeof ext?.extension === 'string' ? ext.extension : null;
  if (!id || SOLO_INFO.has(id)) return null;
  const s = ext.state ?? {};
  switch (id) {
    case 'permanentDelegate':
      return conValor(s.delegate) ? { id, riesgo: 'alto', texto: t.permanentDelegate } : null;
    case 'transferFeeConfig': {
      const bps = Math.max(Number(s.newerTransferFee?.transferFeeBasisPoints ?? 0), Number(s.olderTransferFee?.transferFeeBasisPoints ?? 0));
      if (bps > 0) return { id, riesgo: 'alto', texto: t.feeActiva(Math.round(bps) / 100) };
      return conValor(s.transferFeeConfigAuthority) ? { id, riesgo: 'medio', texto: t.feePuede } : null;
    }
    case 'transferHook':
      if (conValor(s.programId)) return { id, riesgo: 'alto', texto: t.hookActivo };
      return conValor(s.authority) ? { id, riesgo: 'medio', texto: t.hookPuede } : null;
    case 'nonTransferable':
      return { id, riesgo: 'alto', texto: t.noTransferible };
    case 'defaultAccountState':
      return String(s.accountState ?? '').toLowerCase() === 'frozen' ? { id, riesgo: 'alto', texto: t.congeladaPorDefecto } : null;
    case 'pausableConfig':
    case 'pausable':
      return s.paused === true ? { id, riesgo: 'alto', texto: t.pausadoAhora } : { id, riesgo: 'medio', texto: t.pausable };
    case 'mintCloseAuthority':
      return conValor(s.closeAuthority) ? { id, riesgo: 'medio', texto: t.cierreMint } : null;
    case 'confidentialTransferMint':
      return { id, riesgo: 'info', texto: t.confidencial };
    case 'scaledUiAmountConfig':
      return { id, riesgo: 'medio', texto: t.escala };
    case 'interestBearingConfig':
      return { id, riesgo: 'info', texto: t.interes };
    default:
      return { id, riesgo: 'info', texto: t.otra(id) };
  }
}

const ORDEN = { alto: 0, medio: 1, info: 2 };

/**
 * The mint account, explained. `valor` = RPC `result.value` (null = the account does not exist).
 * Returns null when it is not a token mint.
 */
export function leerMint(valor, lang = 'en') {
  const parsed = valor?.data?.parsed;
  if (!valor || parsed?.type !== 'mint') return null;
  const info = parsed.info ?? {};
  const programa = valor.owner === PROGRAMA_2022 ? 'token2022' : valor.owner === PROGRAMA_SPL ? 'spl' : 'otro';
  const extensiones = (Array.isArray(info.extensions) ? info.extensions : [])
    .map((e) => riesgoExtension(e, lang))
    .filter(Boolean)
    .sort((a, b) => ORDEN[a.riesgo] - ORDEN[b.riesgo]);
  return {
    programa,
    mintAuthority: conValor(info.mintAuthority),
    freezeAuthority: conValor(info.freezeAuthority),
    suministro: typeof info.supply === 'string' ? info.supply : null,
    decimales: typeof info.decimals === 'number' ? info.decimals : null,
    extensiones,
    riesgoMaximo: extensiones[0]?.riesgo ?? null,
  };
}

const deCoingecko = (v) => (v === true || v === 'yes' ? true : v === false || v === 'no' ? false : null);

/** Does Coingecko's «yes/no» for each authority match the chain? 'coincide' | 'difiere' | 'sin-dato'. */
export function compararAutoridades(cadena, info) {
  const una = (enCadena, cg) => {
    const c = deCoingecko(cg);
    if (c == null || typeof enCadena !== 'boolean') return 'sin-dato';
    return c === enCadena ? 'coincide' : 'difiere';
  };
  return {
    mint: una(cadena?.mintAuthority, info?.mint_authority),
    freeze: una(cadena?.freezeAuthority, info?.freeze_authority),
  };
}

/** Explorers where anyone can check the same mint account by hand. */
export function enlacesVerificar(mint) {
  if (typeof mint !== 'string' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(mint)) return [];
  return [
    { id: 'solscan', etiqueta: 'Solscan', url: `https://solscan.io/token/${mint}` },
    { id: 'explorer', etiqueta: 'Solana Explorer', url: `https://explorer.solana.com/address/${mint}` },
  ];
}
