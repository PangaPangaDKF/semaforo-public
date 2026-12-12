/** The Coingecko endpoint behind each of the 6 areas, as read from page.tsx on main. */
export const ENDPOINTS: Record<string, string> = {
  reglas: 'GET /onchain/networks/solana/tokens/{mint}/info',
  creador: '/onchain/networks/solana/tokens/{mint}/info + /onchain/networks/solana/wallets/{dir}/trades',
  duenos: '/onchain/networks/solana/tokens/{mint}/info + /onchain/networks/solana/tokens/{mint}/top_holders?holders=5',
  mercado: '/onchain/networks/solana/tokens/{mint}/pools?page=1 + /coins/{id}',
  actividad: '/onchain/networks/solana/tokens/{mint}/trades + /onchain/networks/solana/tokens/{mint}/info',
  vida: '/coins/{id}/market_chart?vs_currency=usd&days=365&interval=daily + /onchain/networks/solana/tokens/{mint}/holders_chart?days=max',
};
