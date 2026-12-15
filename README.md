# Gecko Learn — The Solana Token Professor

Learn to read any Solana token. Gecko Learn does not just tell you if a token looks healthy: it teaches you why, term by
term, with live Coingecko data. Search a token, see six health areas in green, yellow or red judged by your own rules,
and tap the book next to any number to learn what it means.

- **Landing and judges guide:** https://semaforo-solana.vercel.app (judges: https://semaforo-solana.vercel.app/judges)
- **Android APK:** [gecko-learn-v35.apk](https://github.com/PangaPangaDKF/semaforo-public/releases/download/v35/gecko-learn-v35.apk) (release `v35`, `sha256=5c7cd2af371eddd2a759bacc2756d26bdb72965708d5902a0c94fae98e099801`).
- **Demo video (up to 3 min):** <!-- VIDEO_URL --> not published yet.

**Status (2026-12-15):** the public server at semaforo-solana.vercel.app runs API contract v10, the same as the code in
this repo. The project started as «Semáforo» (traffic light) and was renamed Gecko Learn during the hackathon; some
file and package names keep the old name.

Gecko Learn is a native Android app (Expo, React Native) plus a small Next.js server. It is made for someone in their
first week on Solana, who does not yet know what a rug pull, a liquidity pool or a mint authority is. The app opens on
the search screen with no wallet. For each token it shows a health score and 6 areas (token rules, the developer, who
holds it, market, activity, history), each from 0 to 100 with the numbers behind it. The verdict comes from your rules:
three ready profiles or your own numbers. You can follow the creator or the biggest holders, get a phone alert when a
rule fires, and sell with Jupiter in a transaction your wallet signs. Everything is free: no accounts, no payments.

Built during the Long Tail hackathon (1–15 Dec 2026). It is a new project: the first commit is from 2026-12-07.

## What you learn

- **Learning path.** 34 short lessons in 3 levels (the basics, reading a token, advanced), each level with a 3-question
  quiz. It says what every feature needs you to know first, and keeps your progress on the phone only.
- **Tap to learn.** A book icon next to a number opens the lesson for that number, in plain words: how it works, why it
  matters and what the red flag looks like in the app.
- **Crypto dictionary.** 69 crypto terms from A to Z with a search box: 26 lessons plus 43 short definitions
  (stablecoin, market cap, FDV, honeypot, pump and dump, bonding curve…), including how a memecoin differs from a
  utility token. The other 8 lessons explain the app itself.
- **Research this token.** The Gecko reads the token's Coingecko page, the Solana chain, and Coingecko news and guides,
  and points to the lessons that explain what it found.
- **English and Spanish**, light and dark. Never financial advice.

## Try it (judges)

1. Install the APK on an Android phone or emulator (`npx solana-mobile@latest device install ./gecko-learn.apk`, or
   open the file on the phone). On an emulator, install the Fake Wallet: `npx solana-mobile@latest device install fakewallet`.
2. On the home screen open «Learn Solana from zero» (the learning path) and «Crypto dictionary A–Z»; search `rug`.
3. Search `JUP` with no wallet and open the project: the health score, the 6 areas and «Powered by Coingecko API». Tap
   a book icon next to a number to open its lesson. Then open My rules, change a number, go back: the areas and the
   score change.
4. In Project wallets, tap Follow on the creator or a big holder (no wallet needed).
5. Connect a wallet with Mobile Wallet Adapter and tap «Save my rules on Solana»: the wallet signs a Memo transaction.
6. Sell: the server returns a Jupiter quote and an unsigned swap; your wallet signs it. Mainnet only, real money: use a
   tiny amount.

The app runs on **mainnet** by default. Settings has a «Devnet (testing)» switch for judges without SOL: get test SOL at
https://faucet.solana.com and sign the Memo there for free. On devnet the sell screen shows the real quote as a
simulation and sends nothing.

## Screenshots

Real captures of the release APK running on an Android emulator (not mock-ups): English and Spanish, light and dark.

<p>
  <img src="web/public/capturas/en-claro.png" alt="Gecko Learn in English, light theme" width="200">
  <img src="web/public/capturas/en-oscuro.png" alt="Gecko Learn in English, dark theme" width="200">
  <img src="web/public/capturas/es-claro.png" alt="Gecko Learn in Spanish, light theme" width="200">
  <img src="web/public/capturas/es-oscuro.png" alt="Gecko Learn in Spanish, dark theme" width="200">
</p>

## How Coingecko API is used

Coingecko data is what the app judges: without it there are no areas, no score and no alerts. The app never calls
Coingecko. It calls our server (`web/`), and the only Coingecko client is `web/core/precios.mjs`.

| Coingecko endpoint | What it feeds | Cache |
|---|---|---|
| `/search?query=` | Search by name or ticker | 10 min |
| `/coins/solana/contract/{mint}` | Search by mint; the coin page of a Solana token | 10 min |
| `/coins/{id}` | Price, market data, all-time high, supply | 10 min |
| `/onchain/networks/solana/tokens/{mint}` | Token data when Coingecko has no coin page for the mint | 10 min |
| `/onchain/networks/solana/tokens/{mint}/info` | Mint and freeze authority, developer address, GT Score | 1 h |
| `/onchain/networks/solana/tokens/{mint}/pools` | Market: liquidity, pools, suspicious-pool reports | 10 min |
| `/onchain/networks/solana/tokens/{mint}/trades` | Activity: sells against buys | 10 min |
| `/onchain/networks/solana/tokens/{mint}/top_holders` | The biggest holders and what each one is | 1 h |
| `/onchain/networks/solana/tokens/{mint}/holders_chart` | History: holders over time | 24 h |
| `/coins/{id}/market_chart` | History: volume against a year ago | 24 h |
| `/onchain/networks/solana/wallets/{address}/trades` | Did the creator sell? New trades of a wallet you follow | 10 min |
| `/onchain/wallets/{address}/balances?networks=solana` | What a wallet you follow holds | 30 min |
| `/onchain/networks/solana/trending_pools` | «Trending on Solana» on the home screen | 10 min |
| `/onchain/search/pools?query=&network=solana` | Search: Solana pools that match a name or ticker | 10 min |
| `/onchain/simple/networks/solana/token_price/{mints}` | USD price of Solana mints | 10 min |
| `/simple/price?ids=` | USD price of coins by id | 10 min |
| `/onchain/wallets/{address}/pnl?networks=solana` | Profit and loss of a wallet you follow | 30 min |
| `/news?coin_id=&type=news` and `type=guides` | «Research this token»: news and guides about the coin | 30 min |

- **Key on the server only.** The server reads `COINGECKO_PRO_KEY` (or `COINGECKO_API_KEY`) from its environment and
  sends it as a request header. Error answers never repeat Coingecko's response body. The APK only knows the server URL.
- **Caching.** The cache key is plan + URL. The cache lives in the memory of each server instance: one Coingecko call
  serves every user that the same warm instance answers. On Vercel several instances may run, each with its own cache,
  and a new instance starts empty. Opening one project costs up to 9 Coingecko calls with an empty cache and none
  while it is warm.
- **Spending limits.** At most `CG_MAX_POR_MIN` Coingecko calls per minute per instance (400 by default), 60 requests
  per minute per IP, and on a Coingecko 429 one retry, all within 10 seconds.
- **Attribution.** Every server answer with data carries `Powered by Coingecko API` (and `On-chain data provided by
  GeckoTerminal` when it uses on-chain data). The app shows that line, linked to https://www.coingecko.com/en/api, at
  the foot of every screen with Coingecko data (search, project, project wallets, followed wallets, watches), and the
  landing shows it too.
- **Our logic is labelled as ours.** The score, colours and labels are computed by Gecko Learn (`web/core/semaforo.mjs`)
  with your rules, not by Coingecko. Missing data is grey or yellow, never green.
- With no key the server falls back to the public Coingecko API; wallet balances, wallet trades, holder history, news
  and guides need the paid key.

## How Solana Mobile is used

- **Official template.** Scaffolded from Solana Mobile's `expo-kit-wallet` template (commit 689c6e8): Expo, React
  Native, Solana Kit and Mobile Wallet Adapter. It is a native Android app, not a wrapped web page.
- **Connect with Mobile Wallet Adapter.** Any MWA wallet (Phantom, Solflare, Backpack) or the Fake Wallet on an
  emulator. The wallet is needed only to sign; searching, rules, watches and alerts work without it.
- **Sign 1: the rules Memo.** «Save my rules on Solana» builds a Memo transaction `semaforo-reglas:v1:<sha256 of your
  rules>` and the wallet signs and sends it through MWA, on the app's cluster (mainnet by default, devnet with the
  switch). The network fee is shown before signing.
- **Sign 2: the sale.** The server asks Jupiter for a quote and an unsigned swap transaction for your address. The app
  checks that the fee payer is the connected wallet and passes it to the wallet through MWA, which signs and sends it.
  The server never signs or sends anything. Mainnet only.
- **Seeker.** When a wallet is connected, the app checks for the Seeker Genesis Token (`@solana-mobile/skr-genesis-token`)
  and reads the primary `.skr` domain (`@solana-mobile/skr-domain`), both against a mainnet RPC whatever the app's
  cluster, and shows them in Settings. Any Android phone works without them.
- **Things a phone does.** Background checks of your watches (`expo-background-task`, at least every 15 min) with local
  notifications that open the project and its Sell button, and a QR scanner for token addresses.
- **No key in the APK.** The app reads only `EXPO_PUBLIC_API_URL` (the server URL, public by design). The released APK
  passed our `apk-no-secrets` check with exit 0: it scans every file in the built APK for known key shapes and for the
  exact server key value, without printing it. That script is part of our build tooling, not of this repo.

## Setup

### Environment variables

Copy `web/.env.example` to `web/.env.local` and fill it on your machine; never commit it. These are the variables the
server reads:

- `COINGECKO_PRO_KEY` — the Coingecko API key (paid plan). Server only.
- `COINGECKO_API_KEY` — the same key under the name the hackathon kit uses; `COINGECKO_PRO_KEY` wins if both are set.
- `COINGECKO_DEMO_KEY` — optional Coingecko demo key, used only when no paid key is set.
- `JUPITER_API_KEY` — optional Jupiter key, sent with quote and swap requests.
- `CG_MAX_POR_MIN` — optional cap on Coingecko calls per minute per instance (default 400).
- `NEXT_PUBLIC_APK_URL` — the `https://` URL of the APK release. Without it the landing shows «APK coming». Next.js
  writes it into the build, so set it before building.
- `NEXT_PUBLIC_REPO_URL` — this repository's URL, for the landing footer.

The app has one variable, listed in the root `.env.example`: `EXPO_PUBLIC_API_URL`, the server URL (default
`https://semaforo-solana.vercel.app`). It is bundled inside the APK, so it must never hold a key.

### Run the server and the landing

```bash
cd web
npm install
npm run dev
```

Checks: `npm run typecheck`, `npm test`, `npm run build`.

### Run the app

It needs a development build (Expo Go does not work: Mobile Wallet Adapter needs native code), JDK 17 and the Android
SDK.

```bash
cd app
npm install
npm run android
```

`npm run android` builds and installs the development build on a connected device or emulator; `npm run dev` starts
the dev server for it. Checks: `npx tsc --noEmit`, `npm run lint:check`, `npm test`.

### Build the APK

```bash
cd app
CI=1 npx expo prebuild --platform android --clean --no-install
cd android
./gradlew assembleRelease --no-daemon --max-workers=2 -PreactNativeArchitectures=arm64-v8a
```

The APK is written to `app/android/app/build/outputs/apk/release/app-release.apk`. With JDK 17 and the Android SDK
set in `JAVA_HOME` and `ANDROID_HOME`, the build takes about 20–30 minutes on our machine.

## Architecture

```
app/src/features/semaforo/   screens (search, project, wallets, watches, rules, sell), api.ts (the one API client),
                             solana-actions.ts (Memo and swap signing through MWA)
app/src/features/glossary/   the 34 lessons, the learning path, the quiz and the crypto dictionary
app/src/features/assistant/  «Ask the Gecko» and «Research this token»
app/src/features/tour/       the Gecko mascot and the first-launch tour
app/src/features/wallet/     MWA connect, Seeker Genesis Token and .skr reads
app/src/features/cluster/    mainnet by default, devnet switch
app/plugins/                 Android build fixes (R8 keep rules, crash catcher)
web/app/api/                 salud, buscar, tendencias, proyecto, cartera/[dir], alertas, vender/cotizar
web/core/precios.mjs         the only Coingecko client: key from env, cache, call cap, 429 retry
web/core/semaforo.mjs        the verdict, computed with the rules the phone sends
web/lib/                     project assembly, alerts, Jupiter quote, per-IP limit
docs/CONTRATO_API.md         the API contract between the app and the server
```

The server keeps no database and no session: rules and watches live on the phone.

## Honest limits

- This is a hackathon demo on mainnet. A sale uses real money and real fees, so sell only tiny amounts. Not financial
  advice.
- The app never sells on its own. A sale happens only when you sign it in your wallet.
- Selling works only on mainnet, because Jupiter works only there. On devnet the app shows the quote and sends nothing.
- The cache is per server instance, so the same token can cost more than one Coingecko call when several instances run.
- Alerts depend on Android's background scheduler: at least 15 minutes apart, sometimes later. They are local
  notifications; the server sends no push.
- The scores are Gecko Learn's own judgement from Coingecko data, not a Coingecko rating. A token can look healthy and
  still fail. The lessons and the dictionary explain terms; they never tell you what to buy or sell.
- The app uses Mobile Wallet Adapter, not the Seeker Connect SDK. It does not run on iPhone, where Mobile Wallet
  Adapter does not exist.

## License

MIT. See `LICENSE` (Copyright (c) 2026 Semáforo contributors).
