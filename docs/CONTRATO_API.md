# Semáforo — API contract between the Android app and the server (director decision, 2026-12-07)

**v2 (owner, 2026-12-07): everything is FREE, no Pro, no payments, no subscription; the app opens on MAINNET; a wallet is
needed ONLY to sign (save rules on Solana, sell).** Search, the verdict, rules, watching and alerts work with no wallet.

Both workers build against THIS file. Change it only through the director.

## Principles (decided)
1. **The CoinGecko key lives only on the server** (`web/`, env `COINGECKO_PRO_KEY`). The APK only knows the server URL
   (`EXPO_PUBLIC_API_URL`). Never a key in `EXPO_PUBLIC_*`: that variable is bundled inside the APK.
2. **Stateless server, no database.** Rules and watchlists live on the phone (react-native-mmkv), optionally anchored on
   Solana by a Memo transaction the user signs (on the app's cluster; mainnet by default). The server only caches CoinGecko data and computes (v7: it verifies no signatures; the wallet signs on the phone).
3. **One semáforo implementation** (`web/core/semaforo.mjs`, tested). The phone sends ITS rules; the server answers
   the verdict of the user's agent. Same code for the screen and for the alerts.
4. **Shared cache per project** (key = plan + URL): info 1 h, pools/trades 10 min, history 24 h, dev wallet 10 min,
   personal wallets 30 min. The cache is in the memory of each server process (v7 correction): one CoinGecko call serves
   every user that the same warm instance answers; on Vercel each instance has its own cache and a cold start is empty.
5. Every response with data carries `atribucion: "Powered by Coingecko API"` (v7: the exact string the code sends; brand spelling; the app links it to
   `https://www.coingecko.com/en/api`). The verdict, colours and labels are computed by Gecko Learn (formerly Semáforo), NOT by Coingecko:
   `informe.aviso` says so in en/es. Missing data is grey or yellow, never green.
8. Every upstream call (Coingecko, Jupiter, RPC) has a timeout (8 s) and answers `proveedor` (502) instead of hanging
   (PROVEN 2026-12-07: `/api/buscar` hung > 20 s on Vercel without a key).
6. The agent never sells alone: the server only prepares an UNSIGNED transaction; the user signs it with MWA.
7. Languages: `lang` = `en` (default) or `es`. All human text (reasons, summary, story) comes in that language.

## Auth (Sign-In With Solana) — REMOVED in v7 (no route required it and the app never called it)
History only: v2 kept these two routes optional and unused. v7 deletes `/api/auth/nonce`, `/api/auth/verificar`,
`web/lib/sesion.mjs`, `web/lib/siws.mjs`, the env names `SESION_SECRETO` / `SIWS_DOMINIO` and the `sin_sesion` error.
What v2 described:
- `POST /api/auth/nonce` → `{ nonce, emitido, dominio, declaracion }`. The nonce is `base64url(ts.rand).hmac` signed with
  `SESION_SECRETO`, valid 10 min; no storage.
- The app calls MWA `signIn({ domain, statement, nonce, issuedAt })` (or `signMessage` of the same SIWS text if the
  wallet lacks signIn).
- `POST /api/auth/verificar` body `{ direccion, mensaje (base64 of the exact signed bytes), firma (base64) }` → verify
  ed25519 against `direccion`, check the nonce HMAC and age, domain → `{ token, direccion, pro: null }`.
- `token` = `base64url(json{dir, proHasta, exp}).hmac` (HMAC-SHA256 with `SESION_SECRETO`), 30 days. Sent as
  `Authorization: Bearer <token>`.

## Pro — REMOVED in v2 (owner: «quita todo lo que tenga que ver con dinero o suscripción, coloca todo gratis»)
`/api/pro/*`, `TESORERIA`, the USDC/SOL payment and the `solo_pro` error are deleted from server and app.

## Data
| Method + path | Auth | Body / query | Answer |
|---|---|---|---|
| `GET /api/salud` | — | — | `{ ok, plan, version }` (never the key) |
| `GET /api/buscar?q=&lang=` | — | name, ticker or mint | `{ resultados: [{ id, nombre, simbolo, mint, imagen, rank }], atribucion }` (Solana tokens only; a pasted mint resolves directly) |
| `POST /api/proyecto` | — | `{ mint, perfil: "prudente"\|"normal"\|"arriesgado"\|{...numbers}, lang }` | `{ mint, nombre, simbolo, imagen, precioUsd, cambio24h, creador: { direccion, pct, ventas }, informe: { global, accion, resumen, areas: [{ id, titulo, color, razones[] }], perfil, aviso }, historia, actualizado, atribucion }` |
| `GET /api/cartera/:dir?lang=` | — (free) | — | `{ direccion, totalUsd, filas: [{ simbolo, mint, cantidad, usd }], ultimas: [{ tipo: "compra"\|"venta", simbolo, usd, cuando }], atribucion }` |
| `POST /api/alertas` | — (free for everyone: up to 20 projects + 5 wallets per call; rate limit by IP) | `{ vigilancias: [{ clave, tipo: "proyecto", mint } \| { clave, tipo: "cartera", dir, nombre }], perfil, lang, ultimos: { [clave]: estado } }` | `{ cambios: [{ clave, titulo, texto, color, mint? }], estados: { [clave]: estado } }` (project: estado = color; wallet: estado = last trade tx hash) |
| `POST /api/vender/cotizar` | — | `{ mint, cantidad (raw units, string), direccion, cluster }` | mainnet: `{ cotizacion: { salidaUsdc, impactoPct, ruta }, tx (base64 UNSIGNED, from Jupiter /swap) }`; devnet: `{ cotizacion, simulacion: true, texto }` (real mainnet quote, no tx) |

**v3 — health bars (owner chose concept 3 of docs/conceptos/, 2026-12-07: «la barra de vida con la descripción debajo
con %»).** `POST /api/proyecto` adds, without removing anything:
- `informe.areas[].puntos`: 0–100 or `null` (grey = no data). Band-consistent with `color` for every profile:
  verde 70–100, amarillo 40–69, rojo 0–39 (tested invariant). Areas with one numeric metric map it piecewise-linearly
  against the user's thresholds (e.g. «quién lo tiene»: top-10 % from 0 → 100 down to `top10Amarillo` → 70, to
  `top10Rojo` → 40, to 100 % → 0; «mercado»: liquidity on a log scale around `liquidezRoja`/`liquidezAmarilla`); areas
  with no single metric use verde 85 · amarillo 55 · rojo 20.
- `informe.areas[].detalle`: ONE line with the real numbers behind the bar, in `lang` (e.g. «10 billeteras tienen el
  65 % · 825.008 dueños»). For «quién lo tiene» it adds «puede incluir reservas de liquidez o exchanges; Coingecko no
  las marca» (PROVEN 2026-12-07: `top_holders` has no LP flag, `label` is mostly null).
- `informe.salud`: 0–100 or `null` = the mean of the non-null `puntos`, capped at (lowest `puntos` + 30) so one red area
  can never hide behind the others, AND clamped to the band of `informe.global` (amarillo → ≤ 69, rojo → ≤ 39) so
  the bar's colour always matches the verdict (mockup v2 found JUP at 78 «verde» with verdict «Vigilar»); `null` when
  every area is grey. Labelled «calculado por Semáforo» in the app.
- Tokens NOT listed on Coingecko (`/coins/solana/contract/{mint}` → 404, PROVEN for a fresh pump.fun mint): name,
  symbol, image and price come from `/onchain/networks/solana/tokens/{mint}` (PROVEN: name, symbol, image_url,
  price_usd, launchpad_details), never left empty.

**v4 — project wallets (owner, 2026-12-07: «agrégalo»).** `POST /api/proyecto` adds `carteras`:
`{ creador: { direccion, pct, ventas } | null, mayores: [{ direccion, pct, valorUsd, etiqueta }] (top 5 from
`/onchain/networks/solana/tokens/{mint}/top_holders?holders=5`, PROVEN 2026-12-07: fields rank, address, label (mostly
null), amount, percentage, value), nota }` where `nota` (en/es) says the list may include liquidity pools or exchanges
and Coingecko does not mark them. Cached 1 h per mint (shared). Each row is followable from the app (existing
watched-wallet flow, limit 5) and opens `/cartera/:dir`. No wallet, free.

**v5 — what other apps taught us (audit D, 2026-12-07; zero extra Coingecko calls except the cached trending list).**
Everything is ADDITIVE and OPTIONAL for the app: an app built for v5 hides each new block when the field is absent
(the live server may still be v4).
- `informe.segundaOpinion`: `{ fuente: "GT Score (GeckoTerminal)", puntos: 0–100 | null, banda: "alta" | "media" |
  "baja" | null (70–100 / 50–69 / 0–49, GeckoTerminal's own bands), detalles: { pool, transaction, creation, info,
  holders } (each a number or null, from `gt_score_details` of the token-info call we already make), bajoTuMinimo:
  boolean }`. The GT Score is NOT our score and no longer colours «actividad». Below the user's `gtMin` it caps
  `informe.global` at amarillo and adds one line to `informe.resumen`. Default `gtMin`: prudente 70 · normal 50 ·
  arriesgado 30.
- `informe.areas[].queMide`: `{ texto, fuentes: [endpoint names], noVe }` in `lang`: one sentence on what the bar
  measures, the Coingecko endpoints that feed it, and one honest line on what it cannot see (e.g. «no vemos snipers,
  bundlers ni bloqueo de liquidez; el GT Score sí los incluye»). It feeds the app's «¿Qué mide?» sheet.
- «mercado»: the pools call adds `include_gt_community_data=true`. When `community_sus_report > 0` on the main pool, the
  area gets an amarillo reason «N reportes de pool sospechoso en GeckoTerminal».
- «actividad»: one informative reason with the unique buyers and sellers in 24 h of the main pool
  (`transactions.h24.buyers/sellers`). It does not change the colour.
- `carteras.mayores[].vendiendo`: `true | false | null` from `include_pnl_details=true` on the SAME top_holders call
  (`total_sell_count > 0`). `null` when Coingecko sends no data. PROVEN 2026-12-07: null for all top 5 of JUP and BONK,
  present for small tokens. Never shown as «no vende» when null.
- `atribucion` STAYS a string (older APKs render it as text; an object would crash them): its value becomes the verbatim
  guide phrase «Powered by Coingecko API» on every route. New sibling string `atribucionOnchain`: «On-chain data provided
  by GeckoTerminal» on routes that use onchain data. The app never shows «Data: Coingecko API».
- `GET /api/tendencias?lang=` (new; cached 10 min, shared) → `{ resultados: [{ nombre, simbolo, mint, imagen,
  cambio24h }] (max 8, from `/onchain/networks/solana/trending_pools`, base token of each pool, deduplicated by mint),
  atribucion }`. It feeds the home screen so it is never empty.

**v6 — explain what is missing, who each wallet is, memecoins (owner 2026-12-08; zero extra Coingecko calls: the
top_holders call asks for 10 instead of 5).** Owner: «cuando busque un token muestre la información que falta y explique
y defina esa falta de información o qué exactamente significa esa wallet … modo degen que muestra que es una memecoin y
los peligros comunes». Everything is ADDITIVE and OPTIONAL: the app hides each block when the field is absent. Nothing
here changes a colour or `informe.global`: v6 explains, it does not judge more.
- `informe.areas[].porQueFalta` (only when the area is `gris`, or one of its inputs is missing): `{ causa: "sin-dato" |
  "no-se-pudo-preguntar", texto, significa }` in `lang`. `sin-dato` = Coingecko answered without that field (e.g. «CoinGecko
  no identifica al creador de este token»); `no-se-pudo-preguntar` = the call failed (429/5xx/timeout): «No pude preguntarle
  a CoinGecko ahora; vuelve a intentar». `significa` says what it means for the user, always «desconocido, nunca seguro»
  (e.g. «No sabemos si el creador vende: tómalo como un punto a mirar»). Never «CoinGecko no conoce este token» for a 429.
- `carteras.mayores[]` gains `tipo: "lp" | "creador" | "etiquetada" | "desconocida"` and `queEs` (text in `lang`):
  - `lp` when `label` is «LP» (case-insensitive; PROVEN 2026-12-08: 1–3 of the top 10 of trending memecoins): «Reserva de
    liquidez (LP): el dinero del mercado del token, no una persona.»
  - `creador` when the address equals `developer_address`: «El creador del token.»
  - `etiquetada` for any other non-empty label: «Etiqueta de CoinGecko: <label>.»
  - `desconocida` otherwise (PROVEN: JUP's top 3 have no label): «Sin etiqueta: puede ser una persona, una bóveda, una
    tesorería o un exchange.» Never invent an exchange or project name.
- «duenos» area: one informative reason when at least one LP wallet is in the top 10: «Sin contar la reserva de liquidez,
  las 10 mayores tienen N%» (sum of the non-LP percentages of the top 10 from the same call). It does not change the colour.
- `GET /api/cartera/:dir` gains `queEs: { tipo: "sin-operaciones" | "con-operaciones" | null, texto }`: `sin-operaciones`
  when Coingecko lists no trades for the wallet but it holds value (PROVEN 2026-12-08: JUP's top 3 hold value with 0
  trades): «No tiene compras ni ventas registradas: suele ser una bóveda, tesorería, exchange o reserva (sin confirmar).»
  `null` when the trades call failed.
- `informe.memecoin`: `{ es: true | false | null, senales: [ "categoria-meme" | "pump-fun" | "launchpad" ], texto,
  peligros: [{ id, color: "verde" | "amarillo" | "rojo" | "gris", texto }], noVe }`.
  - Signals (all from calls we already make): a Coingecko category matching /meme/i in `/coins/{id}` (PROVEN: BONK has
    «Meme», «Solana Meme») or in the token-info `categories` / `gt_category_ids`; «pump-fun» in `gt_category_ids`
    (PROVEN on trending tokens); `launchpad_details` present (PROVEN: 5 of 6 trending tokens). `es: null` when neither the
    coin nor the token info was available; `false` when they were and no signal matched.
  - `peligros` only when `es` is true, each from data the report already has, `gris` with «sin dato» when missing:
    `autoridades` (mint/freeze active → rojo), `creador` (sold → rojo; holds more than the profile's devMaxPct → amarillo),
    `concentracion` (top 10 without LP over the profile's top10Amarillo → amarillo, over top10Rojo → rojo), `liquidez`
    (under liquidezAmarilla → amarillo, under liquidezRoja → rojo), `edad` (market younger than 7 days → amarillo),
    `launchpad` (not graduated → amarillo), `reportes` (community_sus_report > 0 → amarillo), `gtScore` (under 50 →
    amarillo). Texts in `lang`, one plain sentence each.
  - `noVe`: «No vemos snipers, bundlers ni si la liquidez está bloqueada; el GT Score sí los incluye.» (the API has no
    such fields, PROVEN-RUN 2026-12-07). The memecoin block never changes `informe.global`.

**v7 — server cleanup (director, 2026-12-11; nothing new for the app to render).**
- The Sign-In With Solana routes `/api/auth/nonce` and `/api/auth/verificar` are deleted (no route needed a session, the
  app never called them, `verificar` answered `pro: null`). The `sin_sesion` (401) error code is gone from server and app.
  Env names `SESION_SECRETO` and `SIWS_DOMINIO` are no longer read.
- `GET /api/salud` → `version` is this contract's version (`"v7"`), from ONE constant (`web/lib/contrato.mjs`
  `CONTRATO_VERSION`); a test keeps it equal to the newest «vN» section of this file. Bump both together.
- CoinGecko 429: one CoinGecko call, retry included, lasts at most 10 s (`PRESUPUESTO_REINTENTO_MS` in
  `web/core/precios.mjs`): first attempt (≤ 8 s), a 2 s pause, and one retry ONLY if at least 1 s is left, capped at
  what is left. Before v7 it could wait 8 s + 20 s + 8 s, over the app's 20 s timeout. The app's provider-error text
  says «hasta 10 segundos por consulta» (a test keeps the number equal to the constant).

**v8 — token history, rug-pull warning, official links (owner 2026-12-12; all optional, absent on older servers).**
`POST /api/proyecto` adds three fields, built in `web/core/historia.mjs` from data the route ALREADY fetches (no extra
CoinGecko call). Only a RED `alertaRug` changes the verdict: it caps `informe.global` at red (health ≤ 39, the
summary adds the warning title; same in `/api/alertas`), like a GT Score under `gtMin` caps at yellow (2026-12-12).
- `historiaDetalle: { caidaDesdeMaximoPct, maximoFecha, minimoFecha, duenosAntes, duenosAhora, duenosCambioPct,
  duenosDesde, liquidezUsd, diasSinOperar, creadorVentas }` — every field may be null (unknown); `liquidezUsd` is the
  best pool (null also when the pool list is empty: a new token may not be indexed yet).
- `alertaRug: null | { nivel: "rojo"|"amarillo"|"gris", titulo, senales: [{ id, fuerte, decisiva?, texto }] }` in
  `lang`. Decisive alone (red): drop ≥ 98% from ATH while its pools hold under $50,000 (or unknown), or pools under
  $1,000. Strong: drop ≥ 95%, no trade in 7+ days, creator sold. Weak: drop ≥ 90%, pools under $10,000, holders down
  ≥ 50%. Red = a decisive signal, 2 strong, or 1
  strong + 2 more; yellow = any signal, EXCEPT a fall under 98% as the only sign on a coin with pools ≥ $50,000 that
traded in the last 7 days (`null`: history, not a warning; e.g. BONK); grey = no price AND no pool data; `null` =
nothing seen (never a green banner).
- `redes: [{ tipo: "x"|"telegram"|"discord"|"web", url }]` (max 6, one per kind first) merged from
  `/onchain/.../tokens/{mint}/info` (websites, twitter_handle, telegram_handle, discord_url) and
  `/coins/solana/contract/{mint}` `links`. Only `https:` URLs with a real host; handles must look like handles. `[]` =
  CoinGecko lists none. The app opens a link only after a caution prompt (stronger when `alertaRug.nivel` is red).

**v9 — the Gecko research agent (owner 2026-12-14: «¿dónde está la parte agéntica?»; new route, nothing removed).**
`POST /api/investigar` with the body of `/api/proyecto` (`{ mint, perfil, lang }`). It runs the verdict pipeline
(cached), then reads the coin page, `GET /news?coin_id=&type=news` and `type=guides` (Analyst plan and up, English
articles, cached 30 min) and plans the report in `web/core/investigar.mjs`. Answer:
`{ mint, nombre, simbolo, imagen, global, pasos: [{ id: "ficha"|"noticias"|"guias"|"x"|"aprender", estado: "ok"|"vacio"|"fallo", texto }],
historia: null | { descripcion, categorias[], lanzamiento, maximoFecha, desdeMaximoPct, seguidores, votosPositivosPct },
noticias: [{ titulo, url, fuente, fecha, tipo: "noticia", sobreEste }], guias: [... tipo: "guia"],
x: [{ id: "cuenta"|"cashtag"|"mint", etiqueta, url }], aprender: [topic id of the app's Q&A base], consejos: [string],
actualizado, atribucion, atribucionUrl }`. Rules: only `https:` article links; X links are the official account or
live `x.com/search` pages (no X key: the user reads real posts there); a step whose call failed is `fallo`, never
reported as «nothing found»; `sobreEste` = the headline names the token (round-ups that only tag it sort last);
`consejos` teach how to check, they never say buy or sell. A token with no Coingecko page still gets `x` and `aprender`.
- v9 search: `GET /api/buscar` merges Coingecko `/search` with `/onchain/search/pools?network=solana&include=base_token,dex`,
  one row per mint, ranked in `web/core/pools.mjs` by CREDIBLE liquidity + 24 h volume + trades (a pool whose reserve
  exceeds the token's value, or a pot ≥ $50,000 with < 10 traders, counts 0: PROVEN 2026-12-14, «ansem» had a $318M
  pool with 2 traders). Listed coins with a market-cap rank come first. Rows add (optional, older APKs ignore them):
  `liquidezUsd, volumen24hUsd, compras24h, ventas24h, precioUsd, cambio24h, capUsd, dex, edadDias, pools`; `imagen`
  is the onchain `image_url` (https only) or the coin thumb. Max 15 rows.
- v9 pools: `POST /api/proyecto` adds `pools: null | { lista: [{ dex, par, direccion, reservaUsd, volumen24hUsd,
  compras24h, ventas24h, edadDias, partePct, sospecha: null|"mayor-que-valor"|"pocos-operadores"|"joven-sin-operadores", sospechaTexto }] (max 5),
  totalCreibleUsd, mejorUsd, slippage: { nivel: "rojo"|"amarillo"|"verde"|"gris", impactoPct, ventaUsd, nota }, reparto,
  sospechosos }` from the SAME pools call (now with `include=dex`). Tier from the best credible pool: < $10,000 red,
  < $50,000 yellow, else green; no credible pool = grey (never green). `impactoPct` = estimated price move of a $500
  sale in a simple 50/50 pool (concentrated pools differ). Education only: it does not change the verdict.

**v10 — the Gecko reads the chain (owner 2026-12-14: «usa también herramientas de Solana»; additive).**
`POST /api/investigar` adds a step `{ id: "cadena" }` right after `ficha`: the server reads the mint account itself with
Solana RPC `getAccountInfo(mint, {encoding:"jsonParsed"})` (`SOLANA_RPC_URL` if set and https, else the public mainnet
endpoint; 6 s timeout; cached 10 min per mint) and compares it with Coingecko (`web/core/cadena.mjs`). New fields:
`cadena: null | { programa: "spl"|"token2022"|"otro", mintAuthority, freezeAuthority (booleans from the chain),
suministro, decimales, extensiones: [{ id, riesgo: "alto"|"medio"|"info", texto }], riesgoMaximo,
coincide: { mint, freeze: "coincide"|"difiere"|"sin-dato" } }` and `verificar: [{ id: "solscan"|"explorer", etiqueta,
url }]`. Token-2022 risk: high = permanent delegate, a real transfer fee, an active transfer hook, non-transferable,
accounts frozen by default, paused; medium = fee/hook that an authority can switch on, mint close authority,
pausable, scaled UI amount; metadata extensions are not shown. A risky extension puts `g-token_2022` first in
`aprender`. RPC failure = step `fallo`. Education only: the verdict does not use the chain yet. PROVEN live
2026-12-14: JUP = SPL, no authorities; PYUSD = Token-2022 with a permanent delegate.

**v10 — Solana's native coin (owner 2026-12-14: «SOL, el token sano de la red»; additive).** The wSOL mint
`So11111111111111111111111111111111111111112` (`web/core/nativo.mjs`) is judged as the native coin: «Who holds it»
(the top wSOL holders are DeFi programs and pools) and «The developer» (SOL has no creator wallet) become grey with
that reason and no points; every other area, the GT cap and the rug warning work as for any token. Story, ATH,
volume, news and guides come from the Coingecko coin `solana`, not `wrapped-solana`. New fields: `nativo: true` on
`/api/proyecto`, on `informe` and on the pinned `/api/buscar` row; a search for «sol», «solana», «$sol» or «wsol» puts
SOL first, once, named «Solana». Research of SOL puts `g-solana` and `g-sol_gas` first in `aprender`. PROVEN live
before: wSOL yellow 69, «solana» search did not list SOL; after (local, live data): SOL green 81, 4 of 6 checks OK.

**v10 — K and L (Gemini 2026-12-14; additive, same payload).** K: `queMide.noVe` of «Token rules» names DAO governance
votes and treasury proposals as a blind spot (lesson `dao_governance`). L (`web/core/descarga.mjs`): from the /trades
already fetched (PROVEN: latest 300 trades, ~28 min to ~2 h), sells of the last 60 min grouped by `tx_from_address`;
one wallet with >= 10,000 USD sold and >= 30% of the best credible pool = «Activity» red; >= 15% of the pool or >= 40%
of the hour's sells = yellow. The reason names the wallet (shortened), the USD and the share. «Activity» `noVe` says
the window is the latest ~300 trades only. Live data 2026-12-14 (SOL, JUP, BONK, ANSEM, HAWKTUAH): no flag, no verdict
changed.

**v10 — stress matrix fixes (Gemini 2026-12-14; additive).** PROVEN live before: USDC red 39 («Token rules» red for
Circle's freeze/mint authority, plus an L flag of 10,699 USD against a 10 billion USD pool). Now regulated stablecoins
(`EMISORES_REGULADOS` in `web/core/nativo.mjs`: USDC/Circle, USDT/Tether, PYUSD/Paxos) show «Token rules» yellow with
the issuer named (never red, never green); L's «40% of the hour's sells» rule also needs >= 1% of the best pool. Token
names from the onchain search are HTML-decoded («&amp;» -> «&»). After (local, live data): USDC yellow 69, USDT yellow
68; PYUSD stays red from its own data (top 10 hold 83%, 92% sells).

Profile numbers (custom profile; same keys as the server's `PERFILES`): `top10Rojo, top10Amarillo, liquidezRoja,
liquidezAmarilla, edadMinDias, devMaxPct, gtMin, ventaMaxPct` (each validated: a number within a sane range, else 400).

## Errors
`{ error: "<code>", mensaje }` with codes `entrada` (400), `limite` (429, Coingecko or ours), `proveedor` (502). (v7: `sin_sesion`
401 is gone with the auth routes.) Never echo upstream bodies (they may carry the URL with the key).

## App-side (no server)
- **Save my rules on Solana:** a Memo transaction `semaforo-reglas:v1:<sha256 of the rules JSON>` the user signs, on the
  app's cluster (mainnet by default: the network fee, ~0.000005 SOL, is shown before signing). Settings keeps a
  «Devnet (test)» switch for judges without SOL: «Get test SOL» copies the address and opens `https://faucet.solana.com`
  (the devnet RPC faucet is CLOSED, PROVEN 2026-12-07: `requestAirdrop` → 410). Never call `requestAirdrop`.
- **Sell:** mainnet only (real Jupiter quote + unsigned tx the user signs); on devnet it shows the quote as a simulation.
- **Server URL:** `EXPO_PUBLIC_API_URL` defaults to `https://semaforo-solana.vercel.app` (deployed 2026-12-07).
- **Alerts:** `expo-background-task` (minimum 15 min) calls `/api/alertas` with the stored `ultimos`, then shows local
  notifications with `expo-notifications`. No Firebase, no server-side push in v1. The notification opens the project with
  the «Sell» button.
- **Seeker bonus:** detect the Seeker Genesis Token / `.skr` name when connected; show a badge. Not required.
- v10 young pools (2026-12-14, owner screenshot of SOL): a pool created under 30 days ago, holding $1,000,000 or more
  and over $50,000 per unique trader today is not credible (`joven-sin-operadores`, `web/core/pools.mjs` POOL_JOVEN).
  PROVEN live: «USOV / SOL» ($120.3M, 1 day old, 117 traders) was 71% of SOL's credible liquidity; «MONERO / USDC»
  ($802M, 5 days) was 98% of USDC's. Checked on 9 tokens: no pool of JUP, BONK, WIF, ANSEM, POPCAT or HAWKTUAH changes.
  Same response shape; only which pools count changes.
- v10 reports vs traffic (2026-12-14): on the main credible pool, `community_sus_report > 0` is an amarillo reason only
  when reports × 200 ≥ that pool's unique traders today (`REPORTES_POR_OPERADOR`, `web/core/semaforo.mjs`); a busier
  pool shows the count as information («… few next to N traders today, not a signal»). Unknown traders keep the v5 rule.
  PROVEN live on 11 tokens: the count is lifetime and common on real pools (Orca SOL/USDC 13 with 6,609 traders; JUP
  1/160; WIF 10/89; POPCAT 11/126; TRUMP 10/355). Only SOL changes (market back to green); the memecoin checklist in
  `memecoin.peligros` keeps «any report = amarillo».
- v10 review of the v29 screenshots (2026-12-14): one lifetime report is never a signal (`REPORTES_MINIMOS` = 2: JUP
  1 report / 160 traders had turned a top-100 token yellow); reports that do colour «Market» are named in its `detalle`.
  The «Market» number is the main credible pool's liquidity and its texts now say so («main pool …»). The GT Score is
  no longer an «Activity» reason or part of its `detalle` (that area's colour never used it; it has its own
  `segundaOpinion` chip and caps the global colour). In `memecoin.peligros` the GT line is yellow below the profile's
  own `gtMin` (was a fixed 50), like the header note. Same response shape.

