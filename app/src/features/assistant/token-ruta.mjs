/**
 * The token context belongs only to the page the user sees: `/proyecto/<mint>` with the same mint. A token page left
 * underneath another one keeps loading and could write its report last (v30 emulator review: JUP's yellow page showed
 * SOL's green gecko after SOL's slow first load finished under it; the assistant would have explained SOL).
 * @template {{ mint?: string | null }} T
 * @param {string} pathname
 * @param {T | null | undefined} token
 * @returns {T | null}
 */
export function tokenDeLaRuta(pathname, token) {
  if (!token || typeof pathname !== 'string' || !pathname.startsWith('/proyecto/')) return null
  let mint = pathname.slice('/proyecto/'.length).split(/[/?#]/)[0]
  try {
    mint = decodeURIComponent(mint).trim()
  } catch {
    return null
  }
  return mint && token.mint === mint ? token : null
}
