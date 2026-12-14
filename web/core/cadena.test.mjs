import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { compararAutoridades, enlacesVerificar, leerMint, PROGRAMA_2022, PROGRAMA_SPL, riesgoExtension } from './cadena.mjs';
import { investigacion } from './investigar.mjs';
import { crearRpc } from '../lib/rpc.mjs';

// Copied from the live getAccountInfo(jsonParsed) answers of 2026-12-14 (api.mainnet-beta.solana.com).
const JUP = { owner: PROGRAMA_SPL, data: { parsed: { type: 'mint', info: { mintAuthority: null, freezeAuthority: null, supply: '6861485325994757', decimals: 6, isInitialized: true } } } };
const A = '2apBGMsS6ti9RyF5TwQTDswXBWskiJP2LD4cUEDqYJjk';
const PYUSD = {
  owner: PROGRAMA_2022,
  data: { parsed: { type: 'mint', info: {
    mintAuthority: 'DRXA1H9SjZPyPCEeuAWpfwk8GqVW6dZsKFAtdfpFwApX', freezeAuthority: A, supply: '672586912581339', decimals: 6,
    extensions: [
      { extension: 'mintCloseAuthority', state: { closeAuthority: A } },
      { extension: 'permanentDelegate', state: { delegate: A } },
      { extension: 'transferFeeConfig', state: { newerTransferFee: { epoch: 605, maximumFee: 0, transferFeeBasisPoints: 0 }, olderTransferFee: { epoch: 605, maximumFee: 0, transferFeeBasisPoints: 0 }, transferFeeConfigAuthority: A, withdrawWithheldAuthority: A, withheldAmount: 0 } },
      { extension: 'confidentialTransferMint', state: { auditorElgamalPubkey: null, authority: A, autoApproveNewAccounts: false } },
      { extension: 'confidentialTransferFeeConfig', state: { authority: A } },
      { extension: 'transferHook', state: { authority: A, programId: null } },
      { extension: 'metadataPointer', state: { authority: A, metadataAddress: '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo' } },
      { extension: 'tokenMetadata', state: { name: 'PayPal USD', symbol: 'PYUSD' } },
    ],
  } } },
};
const MINT = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN';

describe('the Gecko reads the chain', () => {
  it('JUP: SPL Token, both authorities revoked, nothing to check', () => {
    const m = leerMint(JUP, 'en');
    assert.deepEqual([m.programa, m.mintAuthority, m.freezeAuthority, m.extensiones.length, m.riesgoMaximo, m.decimales], ['spl', false, false, 0, null, 6]);
  });

  it('PYUSD: Token-2022, permanent delegate first (high), fee/hook/close as «can be switched on» (medium), metadata hidden', () => {
    const m = leerMint(PYUSD, 'en');
    assert.equal(m.programa, 'token2022');
    assert.equal(m.riesgoMaximo, 'alto');
    assert.deepEqual(m.extensiones.map((e) => [e.id, e.riesgo]), [
      ['permanentDelegate', 'alto'], ['mintCloseAuthority', 'medio'], ['transferFeeConfig', 'medio'], ['transferHook', 'medio'], ['confidentialTransferMint', 'info'],
    ]);
    assert.match(m.extensiones[0].texto, /move or burn tokens from ANY holder/);
  });

  it('active powers are high: a real fee, an active hook, non-transferable, frozen by default, paused', () => {
    const r = (extension, state) => riesgoExtension({ extension, state }, 'es');
    assert.deepEqual([r('transferFeeConfig', { newerTransferFee: { transferFeeBasisPoints: 250 } }).riesgo, r('transferFeeConfig', { newerTransferFee: { transferFeeBasisPoints: 250 } }).texto], ['alto', 'Comisión por transferencia: se retiene 2.5% de cada transferencia.']);
    assert.equal(r('transferHook', { programId: 'Hook111111111111111111111111111111111111111' }).riesgo, 'alto');
    assert.equal(r('nonTransferable', {}).riesgo, 'alto');
    assert.equal(r('defaultAccountState', { accountState: 'frozen' }).riesgo, 'alto');
    assert.equal(r('defaultAccountState', { accountState: 'initialized' }), null);
    assert.equal(r('pausableConfig', { paused: true }).riesgo, 'alto');
    assert.equal(r('permanentDelegate', { delegate: null }), null);
    assert.equal(r('tokenMetadata', {}), null);
  });

  it('not a mint, or no account: null', () => {
    assert.equal(leerMint(null), null);
    assert.equal(leerMint({ owner: PROGRAMA_SPL, data: { parsed: { type: 'account', info: {} } } }), null);
  });

  it('compares Coingecko «yes/no» with the chain', () => {
    assert.deepEqual(compararAutoridades(leerMint(JUP), { mint_authority: 'no', freeze_authority: 'no' }), { freeze: 'coincide', mint: 'coincide' });
    assert.deepEqual(compararAutoridades(leerMint(PYUSD), { mint_authority: 'no', freeze_authority: 'yes' }), { freeze: 'coincide', mint: 'difiere' });
    assert.deepEqual(compararAutoridades(leerMint(JUP), null), { freeze: 'sin-dato', mint: 'sin-dato' });
  });

  it('verify-yourself links only for a valid mint', () => {
    assert.deepEqual(enlacesVerificar(MINT).map((l) => l.url), [`https://solscan.io/token/${MINT}`, `https://explorer.solana.com/address/${MINT}`]);
    assert.deepEqual(enlacesVerificar('nope'), []);
  });

  it('research: the chain step, «learn Token-2022 first», the high-risk tip and a disagreement tip', () => {
    const r = investigacion({ mint: MINT, simbolo: 'PYUSD', cuentaMint: PYUSD, infoCg: { mint_authority: 'no', freeze_authority: 'yes' }, lang: 'en' });
    const paso = r.pasos.find((p) => p.id === 'cadena');
    assert.equal(paso.estado, 'ok');
    assert.match(paso.texto, /Token-2022 with 4 extension\(s\) to check; mint authority ACTIVE, freeze authority ACTIVE\. Coingecko says otherwise\./);
    assert.equal(r.aprender[0], 'g-token_2022');
    assert.match(r.consejos[0], /Token-2022 powers/);
    assert.match(r.consejos[1], /chain is the source of truth/);
    assert.equal(r.cadena.coincide.mint, 'difiere');
    assert.equal(r.verificar.length, 2);
  });

  it('research: RPC failure is «fallo», a non-mint is «vacio», and old callers get no chain step', () => {
    assert.equal(investigacion({ mint: MINT, fallos: { cadena: true }, lang: 'en' }).pasos.find((p) => p.id === 'cadena').estado, 'fallo');
    assert.equal(investigacion({ mint: MINT, cuentaMint: null, lang: 'es' }).pasos.find((p) => p.id === 'cadena').estado, 'vacio');
    assert.equal(investigacion({ mint: MINT, lang: 'en' }).pasos.find((p) => p.id === 'cadena'), undefined);
  });
});

describe('research of the native coin', () => {
  it('SOL teaches «Solana» and «gas» first; other tokens do not', () => {
    const sol = investigacion({ mint: 'So11111111111111111111111111111111111111112', nativo: true, lang: 'en' });
    assert.deepEqual(sol.aprender.slice(0, 2), ['g-solana', 'g-sol_gas']);
    assert.equal(investigacion({ mint: MINT, lang: 'en' }).aprender.includes('g-solana'), false);
  });
});

describe('server Solana RPC client', () => {
  it('posts getAccountInfo jsonParsed, caches per mint, and never echoes the upstream body', async () => {
    const llamadas = [];
    const fetchImpl = async (url, init) => {
      llamadas.push({ url, body: JSON.parse(init.body) });
      return { ok: true, status: 200, json: async () => ({ result: { value: JUP } }) };
    };
    const rpc = crearRpc({ env: {}, fetchImpl });
    assert.deepEqual(await rpc.cuentaMint(MINT), JUP);
    await rpc.cuentaMint(MINT);
    assert.equal(llamadas.length, 1, 'cached');
    assert.equal(llamadas[0].url, 'https://api.mainnet-beta.solana.com');
    assert.deepEqual([llamadas[0].body.method, llamadas[0].body.params[1].encoding], ['getAccountInfo', 'jsonParsed']);
    const priv = crearRpc({ env: { SOLANA_RPC_URL: 'https://rpc.example.org/?k=x' }, fetchImpl: async () => ({ ok: false, status: 401, json: async () => ({}) }) });
    await assert.rejects(priv.cuentaMint(MINT), (e) => e.message === 'Solana RPC answered 401' && !/k=x/.test(e.message));
    await assert.rejects(rpc.cuentaMint('nope'), /invalid mint/);
    const http = crearRpc({ env: { SOLANA_RPC_URL: 'http://insecure' }, fetchImpl });
    await http.cuentaMint(MINT);
    assert.equal(llamadas.at(-1).url, 'https://api.mainnet-beta.solana.com', 'a non-https RPC url is ignored');
  });
});
