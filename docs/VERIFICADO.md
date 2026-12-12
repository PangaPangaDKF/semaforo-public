# Verified identifiers (copy from here; never type one from memory — L-147, llm-build-playbook §2)

Each value was checked live on 2026-12-07 with the command shown. Re-verify before mainnet or after a long pause.

| What | Value | Cluster | Check (result) |
|---|---|---|---|
| SPL Token program | `TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA` | devnet | `getAccountInfo` → executable=true |
| Associated Token Account program | `ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL` | devnet | `getAccountInfo` → executable=true |
| Memo program (v2) | `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr` | devnet | `getAccountInfo` → executable=true |
| USDC (Circle) test mint | `4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU` | devnet | `getAccountInfo` jsonParsed → mint, decimals 6, owner Token program |
| USDC mint | `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` | mainnet | CoinGecko tokens/multi (L-147 test in `web/core/precios.test.mjs`) |
| USDT mint | `Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB` | mainnet | CoinGecko `coingecko_coin_id: tether` (L-147) |
| Devnet RPC faucet | CLOSED | devnet | `requestAirdrop` → 410 «The RPC faucet is closed on this cluster»; use https://faucet.solana.com |

Command used for the devnet rows:
`curl -s https://api.devnet.solana.com -H 'content-type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"getAccountInfo","params":["<id>",{"encoding":"jsonParsed"}]}'`
