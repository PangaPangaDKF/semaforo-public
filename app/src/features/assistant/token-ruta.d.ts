export function tokenDeLaRuta<T extends { mint?: string | null }>(
  pathname: string,
  token: T | null | undefined,
): T | null
