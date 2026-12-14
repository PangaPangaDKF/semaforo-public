# Gecko Learn — Product Specification (from the real code)

Written 2026-12-14 from lane `lane/ux-1212` (`semaforo-lane-ux`, HEAD be55e80 plus the uncommitted change in
`web/core/pools.mjs`). Every path is relative to the repo root. Facts are labelled **PROVEN** (run live),
**TRACED** (read in code; the default when no label is given) or **SUSPECTED** (could not be verified).
Live checks quoted here were read-only calls to `https://semaforo-solana.vercel.app` on 2026-12-14.
Line numbers are a snapshot of the working tree at 05:30 on 2026-12-14; `app/src/i18n/en.ts`, `es.ts`,
`learn-term.tsx`, the project screen and `web/app/landing/*` were being edited by other workers at that time.

---

## 1. Mission and who it is for

- **What it is.** «Gecko Learn — The Solana Token Professor»: an Android app (React Native / Expo) plus a stateless
  server. It checks any Solana token against the user's own rules and teaches every word on screen
  (`app/src/i18n/en.ts:3-4`, `app/app.json:23`).
- **Tagline.** «Learn to check Solana tokens and wallets with your own rules. No wallet needed to learn.»
  (`app/src/i18n/en.ts:4`).
- **How.** It reads public Coingecko market data and the Solana chain, grades the token with the user's 8 numbers
  and explains each result in place; no AI, no hidden score, read-only (lesson `how_gecko_learn_works`,
  `app/src/features/glossary/glossary-data.mjs:773`).
- **For whom.** A beginner who knows nothing about Solana (`docs/prompts/2026-12-14-brand-ui-teacher-loop.md:36-38`);
  hackathon judges on any Android phone, no Seeker needed (`web/app/landing/idioma.ts:207-209`).
- **Free, no account.** Everything is free, no Pro, no payments; the app opens on mainnet; a wallet is needed only to
  sign (save rules on Solana, sell) (`docs/CONTRATO_API.md:3-4`, `:39-40`).
- **Never advice.** Every report carries «not financial advice» and says the colours are computed by Gecko Learn with
  the user's rules, not by Coingecko (`web/core/semaforo.mjs:114`).

## 2. The chameleon (4 colours)

The mascot is a chameleon that takes the colour of the verdict (`app/src/features/tour/gecko-mascot.tsx:15-30`,
lesson `gecko_chameleon`, `glossary-data.mjs:739`).

| Colour | Code id (server / app tone) | Word EN / ES (`en.ts:18-23`, `es.ts:20-25`) | Action line (`semaforo.mjs:75`) | Brand hex (owner guide, `docs/MARCA.md:367-369`) | App fill hex (`app/src/global.css`, mascot) | Meaning |
|---|---|---|---|---|---|---|
| Green | `verde` / `ok` | OK / OK | OK | #22C55E | #22C55E (`global.css:79`, `gecko-mascot.tsx:28`) | No yellow or red signal under YOUR rules. Grey areas may still exist. |
| Yellow | `amarillo` / `ojo` | Watch / Vigilar | WATCH | #EAB308 | #FACC15 (`global.css:85`, `gecko-mascot.tsx:27`); #EAB308 only as `--warning` and notification accent (`global.css:383`, `alerts-task.ts:109`) | A caution signal: look closer. |
| Red | `rojo` / `salir` | Exit / Salir | EXIT / DO NOT ENTER | #EF4444 | #EF4444 (`global.css:91`, `gecko-mascot.tsx:29`) | A clear danger under your rules. |
| Grey | `gris` / `gris` | No data / Sin datos | WAIT | #94A3B8 | #94A3B8 (`global.css:98`, `gecko-mascot.tsx:26`) | Data missing or not applicable. Never painted green. |

**Rules of combination** (all in `web/core/semaforo.mjs`):
1. Severity order used by `peor()` is rojo < amarillo < gris < verde (`:15`).
2. Overall colour (`:753`): **red** if any area is red; else **yellow** if any area is yellow; else **grey** only when
   EVERY area is grey; else **green**. So green = «no yellow or red signal»; grey areas do not pull a green token
   down (PROVEN live: SOL green with 2 grey areas, see §10).
3. In practice the overall colour is grey only when Coingecko token info is missing: then 5 grey areas are returned
   (`:608-617`); with info present «Token rules» is never grey (`:632-636`).
4. **GT Score cap:** GeckoTerminal's GT Score below the user's `gtMin` caps the verdict at yellow (`:755-756`).
5. **Rug cap:** a RED rug-pull warning forces red (`:759-760`). Yellow/grey rug warnings never change the colour
   (`web/core/historia.mjs:7`).
6. Missing or unknown colour strings are normalised to grey on the phone, never green
   (`app/src/features/semaforo/util/semaforo-core.mjs:224-255`).

**Health number (`salud`)** stays in the API: area points use bands verde 70–100, amarillo 40–69, rojo 0–39 and
default points 85/55/20 (`semaforo.mjs:19-21`); «Who holds it» and «Market» interpolate against the user's thresholds
(`:46-59`); `salud` = mean of non-null points, at most (lowest + 30), clamped to 69 (yellow) or 39 (red)
(`:773-777`). The app leads with the count «{ok} of {total} checks OK» (`en.ts:174`,
`app/src/features/semaforo/util/presentacion.mjs:139-148`) and one reason line (`presentacion.mjs:156-177`,
`en.ts:178-183`).

## 3. The 6 check areas

Each area returns `{ id, titulo, color, razones[], puntos, detalle, queMide: { texto, fuentes, noVe },
porQueFalta? }` (`semaforo.mjs:619-627`). Endpoints per area: `semaforo.mjs:570-577`. Lesson behind each title:
`app/src/features/semaforo/semaforo-project-screen.tsx:60-67`.

### 3.1 Token rules (`reglas`) — lesson `mint_freeze`
- **Reads:** `/onchain/networks/solana/tokens/{mint}/info` → `freeze_authority`, `mint_authority`.
- **Colour** (`semaforo.mjs:632-636`): freeze authority set → **red**; mint authority set → **yellow** (at least);
  either unknown → **yellow**; both «no» → green. Regulated stablecoins: see §5.2.
- **Teaches:** who can freeze your balance or print more coins (`glossary-data.mjs:108-130`).
- **Cannot see:** the token code; whether the authority is a human wallet; DAO governance votes and treasury proposals
  (`semaforo.mjs:204`). Token-2022 extensions are read only by the research agent, not here (§5.3).

### 3.2 The developer (`creador`) — lesson `creator_wallet`
- **Reads:** token info (`developer_address`, `developer_holding_percentage`) and the developer wallet's trades
  `/onchain/networks/solana/wallets/{dir}/trades` (`semaforo.mjs:572`; Analyst/pro key required,
  `web/core/precios.mjs:254-255`).
- **Colour** (`semaforo.mjs:647-655`): no creator address → grey; holds more than `devMaxPct` → yellow; ANY sale of
  this mint in his latest trades → **red**; trades unreadable → grey (stays yellow if over the limit).
- **Teaches:** why a creator exit often starts a rug pull.
- **Cannot see:** related wallets of the developer: he may sell from another account (`semaforo.mjs:208`).

### 3.3 Who holds it (`duenos`) — lesson `top_holders`
- **Reads:** token info `holders.distribution_percentage.top_10` and `holders.count` (`semaforo.mjs:664-665`); the
  same top_holders call asks for 10 rows (`web/lib/proyecto.mjs:144`).
- **Colour** (`semaforo.mjs:667-670`): top 10 > `top10Rojo` → red; > `top10Amarillo` → yellow; else green; missing →
  grey. If an LP reserve is in the top 10, one extra informative line gives the share without it; it never changes the
  colour (`:671-674`, `:416-425`).
- **Teaches:** concentration: a few wallets selling can move the price alone.
- **Cannot see:** liquidity reserves or exchanges in the list; Coingecko does not mark them (`semaforo.mjs:212`).

### 3.4 Market (`mercado`) — lesson `liquidity`
- **Reads:** `/onchain/networks/solana/tokens/{mint}/pools?page=1&include_gt_community_data=true&include=dex`
  (page 1 only, `precios.mjs:179-184`) and `launchpad_details` from token info.
- **Colour** (`semaforo.mjs:684-708`): only CREDIBLE pools count (§5.4). Liquidity of the best credible pool <
  `liquidezRoja` → red; < `liquidezAmarilla` → yellow; else green (`:693-695`). Oldest credible pool holding at least
  `liquidezRoja` younger than `edadMinDias` → at least yellow (`:699-701`). Community suspicious-pool reports > 0 on the
  best pool → at least yellow (`:703-704`). Still on a launchpad (not graduated) → at least yellow (`:706-708`). Only
  impossible pools → yellow «could not be verified» (`:689-691`). No pool data → grey.
- **Teaches:** real exit money, pool age, launchpads, slippage.
- **Cannot see:** snipers, bundlers or locked liquidity; the GT Score does include them (`semaforo.mjs:216`).

### 3.5 Activity (`actividad`) — lesson `sell_pressure`
- **Reads:** `/onchain/networks/solana/tokens/{mint}/trades` (latest up to 300 trades, `precios.mjs:249-253`,
  `web/core/descarga.mjs:2-3`) and token info `gt_score`.
- **Colour** (`semaforo.mjs:717-727`): sell share of recent USD volume (anomalous trades skipped, `:553-561`) >
  `ventaMaxPct` → **yellow** (sell share alone never makes red); the single-wallet dump signal can make it yellow or
  red (§5.5); no trades → grey. The GT Score is printed but never colours this area (`:715-716`, `:728-729`). Unique
  buyers and sellers in 24 h of the main pool are informative only (`:730-732`).
- **Cannot see:** bots, or several wallets of one owner; the one-wallet check reads only the latest ~300 trades
  (minutes to a few hours) (`semaforo.mjs:220`).

### 3.6 History and vitals (`vida`) — lesson `ath`
- **Reads:** `/coins/{id}` (ATH/ATL, supply, volume), `/onchain/.../tokens/{mint}/holders_chart?days=max` (pro),
  `/coins/{id}/market_chart?days=365`, last trade time (`semaforo.mjs:576`, `precios.mjs:260-279`).
- **Colour** (`semaforo.mjs:796-835`): holders down ≥ 50% → red, ≥ 20% → yellow (`:804`); daily volume down ≥ 90% vs a
  year ago → yellow (`:812`); no trade for > 7 days → red, > 1 day → yellow (`:817-818`); > 50% of max supply still to
  come out → yellow (`:826`); price ≥ 95% below its ATH → yellow (`:835`); no data → grey (`:838`).
- **Cannot see:** unlock schedules or GitHub activity (`semaforo.mjs:224`).

**Explain blocks shared by all areas:** «What does it measure?» sheet = `queMide.texto`, `fuentes`, `noVe`
(`docs/CONTRATO_API.md:86-88`); `porQueFalta` says whether Coingecko answered without the field (`sin-dato`) or the
call failed (`no-se-pudo-preguntar`), and what it means («unknown, never safe») (`semaforo.mjs:400-409`, `:129-153`).

## 4. The 8 rules and the 3 presets (plus «Mine»)

Presets: `app/src/features/semaforo/util/semaforo-core.mjs:7-38` = server `web/core/semaforo.mjs:529-533`
(identical numbers). Labels: `en.ts:116-125`, profile names `en.ts:24-29`.

| Key | App label (EN) | Effect | Cautious (`prudente`) | Normal | Risky (`arriesgado`) | App range (`semaforo-core.mjs:40-49`) | Server range (`semaforo.mjs:536-539`) |
|---|---|---|---|---|---|---|---|
| `top10Rojo` | Red if top 10 wallets exceed (%) | red above | 50 | 80 | 95 | 1–100 | 0–100 |
| `top10Amarillo` | Yellow if top 10 wallets exceed (%) | yellow above | 30 | 50 | 80 | 1–99 | 0–100 |
| `liquidezRoja` | Red if liquidity is below (USD) | red below | 50,000 | 10,000 | 2,000 | 0–100,000,000 | 0–1e12 |
| `liquidezAmarilla` | Yellow if liquidity is below (USD) | yellow below | 250,000 | 100,000 | 20,000 | 0–100,000,000 | 0–1e12 |
| `edadMinDias` | Minimum market age (days) | at least yellow if younger | 30 | 7 | 1 | 0–3,650 | 0–36,500 |
| `devMaxPct` | Max creator holding (%) | yellow above | 5 | 15 | 30 | 0–100 | 0–100 |
| `gtMin` | Minimum GT Score (GeckoTerminal) (0–100) | caps verdict at yellow below | 70 | 50 | 30 | 0–100 | 0–100 |
| `ventaMaxPct` | Max recent sell share (%) | yellow above | 60 | 70 | 85 | 1–100 | 0–100 |

- **Mine (`mio`)**: the user's own 8 numbers (`en.ts:110`). The phone validates them (numbers, ranges, rounding to 2
  decimals, yellow ≤ red for top 10, red ≤ yellow for liquidity: `semaforo-core.mjs:66-131`); a corrupt set falls back
  to Normal (`:139-145`). The server re-validates any object and answers 400 (`semaforo.mjs:540-550`); an unknown preset
  name is also 400 (`web/lib/proyecto.mjs:26-36`). Default profile: Normal (`semaforo-store.ts:86-93`).
- **Where they live:** «My rules» tab → «Customize the 8 numbers (Advanced)» with a numeric field and a slider per rule
  (`en.ts:112-113`, `semaforo-rules-screen.tsx:270-300`, `:479`); each label opens its lesson
  (`semaforo-rules-screen.tsx:50-59`). The fixed rule «Red if creator sells: Yes» is shown, not editable
  (`en.ts:114-115`).
- **Applied by the server only:** presets travel as a name, «Mine» as numbers, on every `/api/proyecto`,
  `/api/investigar` and `/api/alertas` call (`semaforo-core.mjs:139-145`); the phone never grades.

**Fixed thresholds (not user numbers):**

| Signal | Value | Source |
|---|---|---|
| Creator sold this mint in his latest trades | red | `semaforo.mjs:651` |
| Single-wallet dump (L) | 60 min, ≥ $10,000, red ≥ 30% of best pool, yellow ≥ 15% of pool or ≥ 40% of hour's sells (with ≥ 1% of pool) | `web/core/descarga.mjs:8-10`, `:39-42` |
| Rug warning | see §5.6 | `web/core/historia.mjs:81-114` |
| Pool credibility | < 10 traders with ≥ $50,000; reserve > token value; < 30 days, ≥ $1M and > $50,000 per trader | `web/core/pools.mjs:6-14`, `:22-35` |
| Slippage tier (pools card) | red < $10,000, yellow < $50,000 of best credible pool; $500 example sale | `pools.mjs:7-8`, `:41-55` |
| Memecoin dangers | market < 7 days yellow; GT Score < 50 yellow | `semaforo.mjs:505`, `:520` |
| GT Score bands | high 70–100, medium 50–69, low 0–49 | `semaforo.mjs:595` |
| Sale price impact warning | yellow ≥ 2%, red ≥ 5% | `app/src/features/semaforo/util/presentacion.mjs:97-104` |

## 5. Special cases

### 5.1 Native SOL (`So11111111111111111111111111111111111111112`)
- Treated as Solana's native coin, not as a memecoin (`web/core/nativo.mjs:1-9`). «The developer» and «Who holds it»
  become grey with the real reason and no points: SOL has no creator wallet; the listed holders hold wrapped SOL (wSOL),
  mostly DeFi programs, pools and exchanges (`nativo.mjs:16-27`, `:34-45`). Every other area, the GT cap and the rug
  warning work as for any token (`docs/CONTRATO_API.md:209-213`).
- Story, ATH, volume, news and guides come from the Coingecko coin `solana`, not `wrapped-solana`
  (`web/lib/proyecto.mjs:127-130`). Searching «sol», «solana», «$sol», «wsol», «wrapped sol» pins SOL first, once
  (`nativo.mjs:48-52`, `proyecto.mjs:90-93`). The summary starts with «SOL is the native coin of Solana…»
  (`semaforo.mjs:768`).
- Research of SOL puts lessons `g-solana` and `g-sol_gas` first (`web/core/investigar.mjs:222-223`). The holders list
  shows a wSOL note and the `wrapped_token` lesson (`en.ts:253-255`; lesson `glossary-data.mjs:846`).

### 5.2 Regulated stablecoins (USDC, USDT, PYUSD)
- `EMISORES_REGULADOS`: USDC/Circle, USDT/Tether, PYUSD/Paxos (PayPal) (`nativo.mjs:57-61`). Their issuer keeps
  freeze and mint authority on purpose (legal compliance). When «Token rules» would be yellow or red, it becomes
  **yellow** with the issuer named, never red and never green (`nativo.mjs:67-82`, `semaforo.mjs:750-751`).
- Other areas still judge them: PYUSD stays red from its own data (top 10 hold 83%, 92% sells)
  (`docs/CONTRATO_API.md:230-231`).

### 5.3 Token-2022 (on-chain check, research only)
- The research agent reads the mint account with Solana RPC `getAccountInfo(mint, jsonParsed)` and labels the program
  SPL / Token-2022 / other (`web/core/cadena.mjs:95-113`, `web/lib/rpc.mjs:21`).
- Extension risk (`cadena.mjs:53-87`): **high** = permanent delegate, transfer fee > 0, active transfer hook,
  non-transferable, accounts frozen by default, paused now; **medium** = fee or hook an authority can switch on,
  pausable, mint close authority, scaled UI amount; **info** = confidential transfers, interest-bearing, unknown
  extension; metadata/group extensions are not shown (`cadena.mjs:48`).
- Chain vs Coingecko authorities: `coincide` / `difiere` / `sin-dato`; when they differ «the chain is the source of
  truth» (`cadena.mjs:118-128`, `investigar.mjs:39`). Education only: **the verdict does not use the chain yet**
  (`docs/CONTRATO_API.md:206`).

### 5.4 Fake pools (credible liquidity)
A pool is **not counted** (`web/core/pools.mjs:22-35`) when:
1. its reserve exceeds the token's whole value (market cap, else FDV) — `mayor-que-valor` (`:26`);
2. it has < 10 traders in 24 h with a pot ≥ $50,000 — `pocos-operadores` (`:6`, `:28`);
3. **new:** it is < 30 days old, holds ≥ $1,000,000 and has > $50,000 per trader — `joven-sin-operadores`
   (`:14`, `:29-33`). Unknown traders never make a pool suspicious on their own (`:21`).
- Credible liquidity feeds «Market», the rug warning, the memecoin dangers and the pools card (`semaforo.mjs:687`,
  `historia.mjs:47-53`, `semaforo.mjs:494`, `pools.mjs:99-137`). The search ranking only applies rules 1–2: its rows
  carry no creation date (`pools.mjs:159-163`).
- **Status:** rule 3 is an uncommitted change in this lane (git status `M web/core/pools.mjs`). PROVEN live
  2026-12-14: production still counts «USOV / SOL» as 71% of SOL's liquidity and «MONERO / USDC» as 98% of USDC's.

### 5.5 Single-wallet dump (signal L)
- From the same `/trades` payload, sells of the last 60 minutes grouped by `tx_from_address` (`descarga.mjs:15-35`).
- Nothing below **$10,000** sold by that wallet (`:9`, `:34`). **Red:** ≥ 30% of the best credible pool (`:10`,
  `:39`). **Yellow:** ≥ 15% of that pool, or ≥ 40% of the hour's sells when the sale is also ≥ 1% of the pool (or the
  pool is unknown) (`:10`, `:42`). The reason names the wallet (shortened), the USD and the share
  (`semaforo.mjs:104`, `:724-727`).

### 5.6 Rug-pull warning (`alertaRug`)
`web/core/historia.mjs:81-114`, from data already fetched:
- **Decisive (alone → red):** price ≥ 98% below ATH while best credible pool < $50,000 or unknown; pools < $1,000.
- **Strong:** drop ≥ 95%; no trade for 7+ days; creator sold. **Weak:** drop ≥ 90%; pools < $10,000; holders down
  ≥ 50%.
- **Red** = a decisive signal, 2 strong, or 1 strong + 2 more. **Yellow** = any signal, except a drop under 98% as the
  only sign on a coin with pools ≥ $50,000 that traded in the last 7 days (then no banner). **Grey** = no price and no
  pool data. `null` = nothing seen; never a green banner.
- Only a red warning changes the verdict (§2 rule 5). An empty pool list is «unknown», never «$0»
  (`historia.mjs:43-46`). Note: in «Market» an empty list reads as $0 liquidity → red (`semaforo.mjs:693-695`).

### 5.7 Memecoin block («degen mode»)
Signals: a «meme» category, «pump-fun», or `launchpad_details` (`semaforo.mjs:457-471`). If it is a memecoin, 8 common
dangers are listed (authorities, creator, concentration without LP, liquidity, age < 7 days, launchpad, reports,
GT < 50), each grey when data is missing (`:472-522`). In this list a freeze OR mint authority is red (`:478`). The
block explains; it never changes the verdict (`:455`).

## 6. Features

| # | Feature | What it does | Source |
|---|---|---|---|
| 6.1 | **Search** | Name, ticker or mint (1–100 chars); pasted mint resolves directly; Coingecko `/search` merged with on-chain pool search, one row per mint, ranked by credible liquidity + 24 h volume + trades (+1 if listed); listed coins with a rank first; max 15 rows. Paste an address → open as token or wallet. QR scan. Home shows «Trending on Solana» (max 8, cached 10 min). | `web/lib/proyecto.mjs:49-95`, `pools.mjs:144-200`, `en.ts:48-69`, `en.ts:362-368`, `precios.mjs:286-289`, `:318-319` |
| 6.2 | **Token page** (`/proyecto/[mint]`) | Price/24 h, chameleon verdict, «N of 6 checks OK», reason line, 6 areas with 📖 and «What does it measure?», GT Score second opinion chip, memecoin chip, native chip, «Where it trades» pools card (top 5, share, slippage), token history + rug banner, official links (max 6, caution prompt), project wallets (creator + top 5), profile switcher, Watch / Follow / Sell / Research buttons. | `app/src/features/semaforo/semaforo-project-screen.tsx`, `en.ts:173-227`, `:494-555`, `proyecto.mjs:150-177` |
| 6.3 | **Tap-to-Learn 📖** | Any 📖 opens a lesson sheet: summary, how it works, why it matters, red flag in Gecko Learn, optional guide link, 2–3 «Related lessons» chips, «Ask the Gecko more». 34 lessons, EN+ES, one source shared with the assistant. «How it works 📖» sits next to feature buttons. | `glossary-data.mjs:1-12`, `:937-972`, `glossary-data.d.ts:6-20`, `learn-term.tsx:15`, `:53`, `en.ts:639-651` |
| 6.4 | **Research agent** («Research this token») | 6 steps: `ficha` (Coingecko coin page), `cadena` (mint account on Solana RPC vs Coingecko), `noticias` (Coingecko news), `guias` (Coingecko guides), `x` (official account + live x.com searches for the cashtag and the mint; no X key), `aprender` (≤ 3 topics to learn first). Each step is ok / empty / failed, never «nothing found» on a failure. ≤ 3 tips that teach how to check, never buy/sell. News and guides need the Analyst key, 30 min cache. Verify links: Solscan, Solana Explorer. | `investigar.mjs:161-236`, `proyecto.mjs:185-232`, `cadena.mjs:131-137`, `en.ts:556-603`, `CONTRATO_API.md:171-207` |
| 6.5 | **Ask the Gecko** | Deterministic Q&A, no AI, no network: 76 entries = 42 app topics + 34 lessons (`g-<id>`); keyword scoring, minimum score 2, else a fallback; buttons open only whitelisted screens; suggested questions per screen; a token summary built only from the server report. Also served as an MCP server (tools `gecko_ask`, `gecko_topics`, `gecko_answer`). | `app/src/features/assistant/gecko-kb.mjs:1-8`, `:43`, `:832-856`, `:889-902`, `:932-966`, `:983-1020`, `app/scripts/gecko-mcp.mjs:1-43`, `en.ts:519-530` |
| 6.6 | **My rules + Advanced** | Pick Cautious / Normal / Risky / Mine; Advanced shows the 8 numbers with sliders; a live preview and a «With these rules» panel re-judge the watchlist; a worse colour warns like an alert. | `semaforo-rules-screen.tsx`, `rules-impact-panel.tsx:19-22`, `watch-sync.ts:95-99`, `:165-170`, `en.ts:99-172`, `:461-479` |
| 6.7 | **Rules memo** | Optional: canonical JSON `{alertas, numeros, perfil, v:1}` with sorted keys → SHA-256 hex → Memo `semaforo-reglas:v1:<sha256>`, signed with Mobile Wallet Adapter on the app's cluster (mainnet default; fee ≈ 0.000005 SOL). Only the hash goes on-chain; numbers stay on the phone. | `semaforo-core.mjs:160-221`, `solana-actions.ts:177-207`, `en.ts:139-140`, `:161-171`, `CONTRATO_API.md:241-244` |
| 6.8 | **Watchlist and alerts** | Up to 20 tokens + 5 wallets, free. `expo-background-task` with `minimumInterval: 15` (minutes; Android decides when) calls `/api/alertas` and shows local `expo-notifications`; no Firebase, no server push. Token state = the same verdict as the page; notify only when the new colour is red (if «red» is on) or yellow (if «yellow» is on); the first check never notifies. «Check alerts now» runs at once. A notification opens the token with the alert banner and Sell. | `semaforo-store.ts:187`, `:271`, `alerts-task.ts:53-120`, `:179`, `:207`, `web/lib/alertas.mjs:6`, `:45-57`, `proyecto.mjs:105-112`, `semaforo-core.mjs:364-421`, `en.ts:86`, `:149-157`, `:204-205`, `:449` |
| 6.9 | **Follow wallet** | Read-only, by address or QR, no connection, no fees; creator or top holders from the token page. Wallet page: Solana balances (Analyst key), last 10 trades, «what it is» (trades / no trades / unknown). Wallet alert = its latest trade hash changed; sent as a yellow alert, so it fires only when yellow alerts are on. A liquidity pool's own wallet usually shows no trades of its own (people sign the trades). | `proyecto.mjs:234-251`, `alertas.mjs:54`, `:65`, `semaforo-core.mjs:391-396`, `semaforo.mjs:441-447`, `en.ts:228-291`, `:250-251` |
| 6.10 | **Prepare sale** (`/vender/[mint]`) | Amount → raw units with decimals read on mainnet; server asks Jupiter (`lite-api.jup.ag/swap/v1`) for a quote to mainnet USDC, slippage 50 bps, checks the route; mainnet: returns an UNSIGNED swap transaction; the app checks the fee payer is the connected wallet and the user signs with MWA. Devnet: real mainnet quote, no transaction (simulation). Impact warning 2% / 5%. | `web/lib/jupiter.mjs:7-8`, `:16-50`, `solana-actions.ts:210-267`, `presentacion.mjs:97-104`, `en.ts:292-326` |
| 6.11 | **Tour** | 8 steps on Jupiter (JUP): search, verdict, measure, profile, follow, alert, rules, sell; shown once, replay in Settings; it only looks, never buys, follows or signs. | `app/src/features/tour/tour-store.ts:15-33`, `semaforo-store.ts:332-340`, `en.ts:417-459` |
| 6.12 | **Languages EN/ES** | English by default; Spanish only when chosen in Settings; server texts follow the `lang` field; landing has `?lang=es`. | `semaforo-store.ts:103-106`, `app/src/i18n/index.ts:7-14`, `web/app/api/_lib/http.ts:15-17`, `web/app/landing/idioma.ts:12-15` |
| 6.13 | **Themes** | Light (default), Dark, System; stored on the phone (MMKV `semaforo-tema`). | `app/src/features/shell/data-access/use-theme.ts:20-33`, `global.css:139-141`, `:269`, `en.ts:349-353` |
| 6.14 | **Settings extras** | Optional wallet connect; Devnet switch and faucet link for judges; RPC/cluster editor; Seeker Genesis badge and `.skr` domain; last error copy; About with «not affiliated». | `en.ts:327-361`, `app/package.json:43-44`, `en.ts:9` |

In progress, not yet committed (brand/teacher loop W5): a «Learning path» screen with 3 levels and lessons-read
progress (`en.ts:604-638`). It is not specified here until it lands.

## 7. Lessons catalogue (34)

All in `app/src/features/glossary/glossary-data.mjs` (line = the `id:` line). Tone: ok / ojo (watch) / salir (exit) /
gris. Guide source = the lesson `url` (null = in-app only). Hosts: CG = `coingecko.com/learn/`.

| # | id | Term (EN) | Tone | Guide source | Line |
|---|---|---|---|---|---|
| 1 | memecoin | Memecoin | ojo | CG memecoin-supercycle-crypto | 15 |
| 2 | liquidity_pool | Liquidity pool (LP) | ok | CG liquidity-pools-crypto-defi | 38 |
| 3 | slippage | Slippage / price impact | ojo | CG slippage-crypto | 62 |
| 4 | rugpull | Rug pull | salir | CG how-to-identify-and-protect-from-rug-pull-crypto-scam | 85 |
| 5 | mint_freeze | Mint & freeze authority | salir | CG how-to-identify-and-protect-from-rug-pull-crypto-scam | 108 |
| 6 | gt_score | GT Score | gris | support.coingecko.com «What is the GT Score» | 131 |
| 7 | ath | All-time high (ATH) | ojo | none | 154 |
| 8 | creator_wallet | Creator wallet | ojo | CG how-to-identify-and-protect-from-rug-pull-crypto-scam | 177 |
| 9 | top_holders | Top holders & whales | ojo | CG how-to-identify-and-protect-from-rug-pull-crypto-scam | 200 |
| 10 | market_age | Pool age | ojo | CG how-to-track-new-tokens-onchain | 223 |
| 11 | sell_pressure | Sell pressure | ojo | CG what-is-exit-liquidity-crypto-and-how-to-protect-yourself | 246 |
| 12 | onchain_memo | On-chain memo | ok | none | 269 |
| 13 | devnet | Mainnet & devnet | gris | none | 292 |
| 14 | dex | DEX (Raydium, Meteora, Orca) | ok | CG what-is-an-automated-market-maker-amm | 315 |
| 15 | liquidity | Liquidity | ok | CG liquidity-crypto | 338 |
| 16 | token_2022 | Token-2022 (token extensions) | ojo | solana.com/docs/tokens/extensions | 361 |
| 17 | feature_book_lessons | The 📖 lessons | ok | none | 393 |
| 18 | feature_research | Research this token | ok | none | 429 |
| 19 | feature_watch | Watch | ok | none | 462 |
| 20 | feature_follow_wallet | Follow wallet | ok | none | 486 |
| 21 | feature_my_rules | My rules | ok | none | 510 |
| 22 | feature_prepare_sale | Prepare sale | ok | none | 545 |
| 23 | solana | Solana and SOL | ok | CG what-is-solana-sol-and-how-does-it-work | 569 |
| 24 | sol_gas | Gas (fees paid in SOL) | ok | solana.com/docs/core/fees | 592 |
| 25 | wallet_seed | Wallet and recovery phrase | ojo | CG ultimate-guide-to-solana-phantom-wallet | 615 |
| 26 | mint_address | Mint address (the token ID) | ok | none | 649 |
| 27 | dao_governance | DAO and governance attack | salir | CG decentralized-autonomous-organization-dao | 681 |
| 28 | hacked_wallet | Hacked or dumped wallet | salir | none | 716 |
| 29 | gecko_chameleon | The chameleon Gecko (the 4 colours) | ok | none | 739 |
| 30 | how_gecko_learn_works | Why and how Gecko Learn works | ok | none | 773 |
| 31 | dex_vs_cex | DEX vs. CEX | ok | CG cexs-dexs-which-one-is-right | 810 |
| 32 | wrapped_token | Wrapped token (wSOL) | ok | solana.com/docs/tokens/basics/sync-native | 846 |
| 33 | staking | Staking | ok | CG solana-liquid-staking-top-liquid-staking-sol-platforms | 869 |
| 34 | concentrated_liquidity | Concentrated liquidity (CLMM) | ok | CG what-is-concentrated-liquidity | 903 |

- Related lessons (2–3 per lesson): `glossary-data.mjs:937-972`. Area → lesson: `semaforo-project-screen.tsx:60-67`;
  rule → lesson: `semaforo-rules-screen.tsx:50-59`.
- Incidents, told as reported: BONK DAO, July 2026, ~1% of BONK bought, a low-turnout BonkDAO proposal passed, ~$20M
  of treasury moved and sold, «reported by Coindesk» (`glossary-data.mjs:693`). ANSEM, 24 Nov 2026: a wallet linked
  to Ansem sold and the price fell ~50–60% in an hour; «He reported a hack … some on-chain analysts doubt it»
  (`glossary-data.mjs:728`).

## 8. Architecture and data sources

```
Android app (Expo SDK 58, React Native 0.88)                 Stateless server (Next.js ~15.5 on Vercel, Node runtime)
 nanostores atoms + react-native-mmkv  --HTTPS JSON-->        web/app/api/*  ->  web/lib/*.mjs  ->  web/core/*.mjs (pure)
 MWA signs memo / sale                                         | Coingecko API (key server-side only)  | Solana RPC (read-only)
 local notifications (expo-background-task)                    | Jupiter lite-api (quote + unsigned swap)
```

- **App stack:** Expo ~58.0.20, React Native 0.88.0, expo-router, expo-background-task, expo-notifications,
  nanostores + @nanostores/react, react-native-mmkv, @solana/kit, @solana-program/memo, @wallet-ui/react-native-kit
  (MWA), heroui-native, uniwind/Tailwind 4 (`app/package.json:36-85`). State = nanostores atoms persisted as JSON in
  MMKV store `semaforo-v1` (keys `semaforo:lang`, `semaforo:rules`, `semaforo:watch`, `semaforo:tour:v1`)
  (`app/src/features/semaforo/data-access/semaforo-store.ts:60-66`, `:141-143`). No Zustand, no AsyncStorage.
- **Server stack:** Next.js ~15.5 (`web/package.json:15`), every route `runtime = 'nodejs'`, `force-dynamic`.
- **No database:** rules and watchlists live on the phone; the server only caches and computes
  (`docs/CONTRATO_API.md:11-13`). One verdict implementation for screen and alerts (`CONTRATO_API.md:13-14`).
- **Key only server-side:** `COINGECKO_PRO_KEY` (or kit synonym `COINGECKO_API_KEY`) → pro base + `x-cg-pro-api-key`;
  `COINGECKO_DEMO_KEY` → demo; none → public API (`web/core/precios.mjs:30-36`). The app knows only
  `EXPO_PUBLIC_API_URL`, default `https://semaforo-solana.vercel.app` (`app/src/features/semaforo/data-access/api.ts:23`).
  Other server env: `SOLANA_RPC_URL` (https only, else public mainnet, `web/lib/rpc.mjs:7-11`), `JUPITER_API_KEY`
  (optional, `jupiter.mjs:16`), `CG_MAX_POR_MIN` (`precios.mjs:98-103`).
- **Contract version:** `v10` (`web/lib/contrato.mjs:4`), reported by `/api/salud`. PROVEN live:
  `{"ok":true,"plan":"pro","version":"v10"}`.

**Endpoints** (all rate-limited to 60 requests/min per IP, `web/lib/limite.mjs:3`, `web/app/api/_lib/http.ts:48-52`):

| Route | Input | Output | Source |
|---|---|---|---|
| `GET /api/salud` | — | `{ ok, plan, version }` | `web/app/api/salud/route.ts:12` |
| `GET /api/buscar?q=` | name / ticker / mint | `{ resultados[≤15], atribucion }` | `buscar/route.ts`, `proyecto.mjs:49-95` |
| `GET /api/tendencias` | — | `{ resultados[≤8] }` | `tendencias/route.ts`, `proyecto.mjs:255-258` |
| `POST /api/proyecto` | `{ mint, perfil, lang }` | ficha, `informe` (global, areas, salud, segundaOpinion, memecoin, nativo), `carteras`, `historiaDetalle`, `alertaRug`, `redes`, `pools`, attributions | `proyecto/route.ts`, `proyecto.mjs:115-178` |
| `POST /api/investigar` | `{ mint, perfil, lang }` | `pasos[6]`, historia, cadena, verificar, noticias, guias, x, aprender, consejos | `investigar/route.ts`, `proyecto.mjs:185-232` |
| `GET /api/cartera/:dir?lang=` | wallet address | balances, last 10 trades, `queEs` | `cartera/[dir]/route.ts`, `proyecto.mjs:235-251` |
| `POST /api/alertas` | `{ vigilancias ≤20+5, perfil, lang, ultimos }` | `{ cambios, estados }` | `alertas/route.ts`, `web/lib/alertas.mjs` |
| `POST /api/vender/cotizar` | `{ mint, cantidad (raw), direccion, cluster }` | quote + unsigned tx (mainnet) or simulation (devnet) | `vender/cotizar/route.ts`, `jupiter.mjs` |

**Coingecko calls per token report** (`proyecto.mjs:118-145`): `/coins/solana/contract/{mint}`; on-chain token page
(only when not listed); token `info`; token `pools`; token `trades`; developer wallet `trades`; `/coins/{id}`;
`holders_chart`; `market_chart` (365 d); `top_holders?holders=10&include_pnl_details=true`. Wallet trades, wallet
balances, holders chart and news require the pro (Analyst) plan (`precios.mjs:239-275`).

**Caching and budgets** (cache in the memory of each server process; key = plan + URL; LRU 10,000 entries):

| Data | TTL | Source |
|---|---|---|
| token info, top holders | 1 h | `precios.mjs:40-44` |
| pools, trades, coin page, trending (default) | 10 min | `precios.mjs:40`, `:46`, `:52` |
| holders chart, market chart | 24 h | `precios.mjs:47` |
| news and guides, wallet balances/PnL | 30 min | `precios.mjs:49-50` |
| wallet trades | 10 min | `precios.mjs:51` |
| Solana RPC mint account | 10 min, 2,000 entries | `web/lib/rpc.mjs:10` |

- Upstream budget 400 Coingecko calls/min per process (`precios.mjs:81-103`); each attempt ≤ 8 s
  (`precios.mjs:117`, `web/lib/tiempo.mjs:5`); a whole call incl. one retry after a 429 ≤ 10 s, wait 2 s
  (`precios.mjs:106-113`); RPC ≤ 6 s (`rpc.mjs:10`); Jupiter ≤ 8 s (`jupiter.mjs:16`); app request timeout 20 s
  (`api.ts:377`). Errors: `entrada` 400, `limite` 429, `proveedor` 502; never echo upstream bodies
  (`web/lib/errores.mjs:12-14`, `precios.mjs:132`).
- Attribution on every data response: «Powered by Coingecko API» + «On-chain data provided by GeckoTerminal», link
  `https://www.coingecko.com/en/api` (`proyecto.mjs:12-14`).

## 9. Limits and honesty rules

1. **Never financial advice.** Reports, lessons, research tips and Ask the Gecko never say buy or sell
   (`semaforo.mjs:114`, `gecko-kb.mjs:6-7`, `CONTRATO_API.md:182`, `en.ts:529`).
2. **Never green on missing data.** Missing data is grey (or yellow for unknown authorities) (`CONTRATO_API.md:20`,
   `semaforo-core.mjs:224-226`); a failed call is told as «could not ask», not «no data» (`semaforo.mjs:400-409`).
3. **Brand:** always «Coingecko»; a test fails on the other spelling in user-facing strings
   (`web/core/marca.test.mjs:9-18`); news titles from the provider feed are rewritten (`investigar.mjs:100`).
   «Gecko Learn is not affiliated with Coingecko or the Solana Foundation» (`en.ts:9`).
4. **Incidents told as reported**, with source or doubt stated (`glossary-data.mjs:693`, `:728`).
5. **The agent never sells alone:** the server only prepares an unsigned transaction; the user signs
   (`CONTRATO_API.md:23`, `en.ts:300`).
6. **Blind spots (stated in the app):** snipers, bundlers, locked liquidity; developer's other wallets; bots and
   same-owner wallets; only the latest ~300 trades; DAO votes; unlock schedules and GitHub; LP/exchange wallets not
   marked in holders (`semaforo.mjs:204-224`). Pools: page 1 only (`precios.mjs:179`). The chain check does not feed
   the verdict (`CONTRATO_API.md:206`). X: links only, no X key, posts are not read (`investigar.mjs:119-130`).
7. **Freshness:** a verdict can use data up to 1 h old (info) or 10 min old (pools, trades) (§8). Each warm serverless
   instance has its own cache; a cold start is empty (`CONTRATO_API.md:15-17`).
8. **Plan dependency:** without the pro key the developer trades, wallet pages, holders history and news fail, so those
   parts turn grey or «failed» (`precios.mjs:239-275`, `proyecto.mjs:194-202`).
9. **Links leave the app only after a caution prompt**, stronger on a red rug warning (`en.ts:510-517`, `:596-598`).
10. **Background alerts are best effort:** at least 15 minutes apart and scheduled by Android (`en.ts:449`).

## 10. Pitch facts

**Demonstrable live (PROVEN 2026-12-14, production, profile Normal, EN):**

| Case | Result |
|---|---|
| `/api/salud` | `ok`, plan `pro`, contract `v10` |
| SOL | green, health 81; Token rules, Market, Activity, History green; Developer and Who holds it grey → 4 of 6 checks OK; GT 90 |
| JUP | yellow, health 68; Who holds it, Market, History yellow → 3 of 6 checks OK; GT 90; 0 suspicious pools |
| USDC | yellow, health 69; Token rules yellow (issuer Circle) |
| Research JUP | 6 steps all ok; SPL Token, mint and freeze authority revoked, «Coingecko agrees»; 6 news, 4 guides, 3 X links |

From the owner's QA battery against production, earlier the same day (39/39 PASS, before the stablecoin fix was
deployed; `/mnt/c/Users/Public/Semaforo/qa-produccion-2026-12-14.md`): HAWKTUAH and LIBRA red 39 with a red rug
warning; POPCAT yellow with a yellow rug warning; BONK yellow 69; max latency 3,072 ms; 0 HTTP 500.

**Real cases behind the code (PROVEN live 2026-12-14 as recorded in code comments):** an «ANSEM / USDC» pool claimed
$318,994,167 with 2 unique traders (`pools.mjs:2-4`); «USOV / SOL» claimed $120,289,224 one day after creation with 117
traders (`pools.mjs:9-13`); USDC was red 39 before the regulated-stablecoin rule (`nativo.mjs:54-56`).

**Constructed example (must be told as such):** Gemini's hook («$300 million in liquidity … unrevoked freeze authority
… top holder 30% … a single wallet just dumped 15% of the true liquidity … in 5 minutes retail traders will lose
everything») is not a real token. If used, say «imagine a token like this» and keep the numbers consistent with the
code: a fake $300M pool would not be counted (§5.4); freeze authority makes «Token rules» red; one wallet selling 15%
of the best pool is **yellow**, red only from 30% (`descarga.mjs:10`); «lose everything in 5 minutes» and «the first
token professor» are not claims the app can prove.

**Corrections to the scripted walkthrough:** JUP shows 3 of 6 OK today, not 4 of 6; JUP shows 0 suspicious pools, not
10 (SOL shows 11); green means «no yellow or red signal», not «passed all rules».

**Check before the pitch:** the mint used as «ANSEM» (9cRCn9…pump) is named «The Black Bull» on Coingecko; that it is
the token of the 24 Nov 2026 incident is **SUSPECTED**, not verified. The young-pool rule (§5.4) is not deployed: live
SOL still shows «USOV / SOL» as 71% of its liquidity.

## 11. Glossary of internal names (Spanish code identifier → English meaning)

| Identifier | Meaning | Identifier | Meaning |
|---|---|---|---|
| `semaforo` | traffic light (old product name) | `informe` | the verdict report |
| `global` | overall colour | `areas` / `razones` / `detalle` | check areas / reasons / one-line numbers |
| `puntos` / `salud` | area points / token health 0–100 | `accion` / `resumen` / `aviso` | action word / summary / disclaimer |
| `verde` `amarillo` `rojo` `gris` | green yellow red grey | `ok` `ojo` `salir` `gris` | app tones (OK, watch, exit, no data) |
| `peor` | the worse of two colours | `perfil` / `PERFILES` | rule profile / the 3 presets |
| `prudente` `normal` `arriesgado` `mio` | Cautious, Normal, Risky, Mine | `top10Rojo` / `top10Amarillo` | red / yellow top-10 share (%) |
| `liquidezRoja` / `liquidezAmarilla` | red / yellow liquidity floor (USD) | `edadMinDias` | minimum market age (days) |
| `devMaxPct` | max creator holding (%) | `gtMin` / `ventaMaxPct` | minimum GT Score / max sell share (%) |
| `reglas` | Token rules area | `creador` | The developer / creator |
| `duenos` | Who holds it (holders) | `mercado` | Market |
| `actividad` | Activity | `vida` / `signosVitales` | History and vitals |
| `queMide` / `fuentes` / `noVe` | what it measures / sources / what it cannot see | `porQueFalta` | why data is missing |
| `sin-dato` / `no-se-pudo-preguntar` | field absent / call failed | `segundaOpinion` / `bajoTuMinimo` | GT Score second opinion / below your minimum |
| `banda alta/media/baja` | GT band high/medium/low | `memecoin` / `senales` / `peligros` | memecoin block / signals / dangers |
| `alertaRug` | rug-pull warning | `historiaDetalle` | story numbers |
| `fuerte` / `decisiva` | strong / decisive signal | `redes` | official links |
| `pools` / `poolsDetalle` | pools card | `partePct` / `reparto` | share of liquidity / spread note |
| `motivoSospecha` | why a pool is not counted | `mayor-que-valor` | reserve above token value |
| `pocos-operadores` | big pot, < 10 traders | `joven-sin-operadores` | young pool, too few traders for its size |
| `liquidezCreible` | credible liquidity | `descarga` | single-wallet dump |
| `nativo` / `NATIVOS` | native coin (SOL) | `EMISORES_REGULADOS` / `emisor` | regulated stablecoins / issuer |
| `cadena` / `leerMint` | chain check / read the mint account | `coincide` / `difiere` | agrees / differs |
| `extensiones` / `riesgo alto/medio/info` | Token-2022 extensions / high, medium, info | `verificar` | explorer links |
| `investigar` / `investigacion` | research agent / its report | `pasos` / `estado ok/vacio/fallo` | steps / ok, empty, failed |
| `ficha` `noticias` `guias` `aprender` `consejos` | coin page, news, guides, learn first, tips | `cartera` / `carteras` | wallet / project wallets |
| `mayores` | top holders | `tipo lp/creador/etiquetada/desconocida` | LP / creator / labelled / unknown wallet |
| `queEs` (`sin-operaciones`/`con-operaciones`) | what the wallet is (no trades / trades) | `vigilancias` / `clave` | watches / watch key |
| `ultimos` / `estados` / `cambios` | last known states / current states / changes | `proyecto` | token (project) |
| `vender` / `cotizar` / `cotizacion` | sell / quote / the quote | `salidaUsdc` / `impactoPct` / `ruta` | USDC out / price impact / route |
| `simulacion` | devnet simulation | `buscar` / `tendencias` | search / trending |
| `atribucion` | data attribution | `entrada` / `limite` / `proveedor` | errors 400 / 429 / 502 |
| `fallos` | calls that failed | `presupuesto` | call budget |
| `GLOSARIO` / `leccion` | lesson list / one lesson | `KB` | Ask-the-Gecko base |
| `LECCION_DE_AREA` / `LECCION_DE_REGLA` | area → lesson / rule → lesson | `conteoAreas` / `motivoVeredicto` | checks count / verdict reason |

## Appendix — drift found between documents and code (2026-12-14)

- «Token rules»: a set MINT authority alone is **yellow**, not red (`semaforo.mjs:635`, confirmed by the lesson text
  `glossary-data.mjs:124`); only the memecoin danger list paints mint OR freeze red (`semaforo.mjs:478`).
- `docs/CONTRATO_API.md:11` still says the phone stores rules in AsyncStorage; the code uses MMKV (§8).
- `docs/CONTRATO_API.md:190` lists `sospecha` values without the new `joven-sin-operadores` (§5.4).
- Lesson `slippage` says a $500 sale in a $14,000 pool moves the price «about 6.5%»; `impactoEstimado` gives 6.7%
  (`glossary-data.mjs:70`, `pools.mjs:41-46`).
- Lesson `gecko_chameleon` says «the worst area decides it»; precisely, grey areas never pull a token to grey unless all
  are grey (§2).
- Brand yellow: guide and `docs/MARCA.md:368` say #EAB308; the app's verdict fill and mascot use #FACC15 (§2).
