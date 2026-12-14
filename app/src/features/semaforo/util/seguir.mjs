// «Follow» on the project page (Gemini 2026-12-14: «I tapped Follow and did not see it anywhere»). The store already
// updates the Watch and Wallets tabs at once (one nanostores atom); what failed was the feedback: an error such as
// the 5-wallet limit was printed at the bottom of the page, far from the button. These pure helpers decide the name
// saved and the notice shown RIGHT UNDER the button that was tapped.

/** Name stored for a followed wallet: a liquidity pool is tagged as one, so the Watch list never calls it a person. */
export function nombreAlSeguir({ tipo, etiqueta, dirCorta, lpNombre, simbolo }) {
  if (tipo === 'lp') {
    const s = typeof simbolo === 'string' ? simbolo.trim() : ''
    return s ? `${lpNombre} · ${s}` : lpNombre
  }
  const e = typeof etiqueta === 'string' ? etiqueta.trim() : ''
  return e || dirCorta
}

/** The notice for a Follow tap: saved (with the pool lesson when it is an LP) or why it was not saved. */
export function avisoAlSeguir(res, tipo) {
  if (res?.ok) return { tono: 'ok', clave: 'followSaved', lp: tipo === 'lp' }
  return {
    tono: 'error',
    clave: res?.reason === 'limit_max_wallets' ? 'limitMaxWallets' : 'invalidAddress',
    lp: false,
  }
}
