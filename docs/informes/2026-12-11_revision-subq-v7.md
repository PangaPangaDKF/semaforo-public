# Review — Semáforo v7 diff

I read the whole diff (app + web + docs + tests). The large mechanical parts check out: the SIWS/session removal leaves no dangling references in the diff (`dominioDe`, `tokenDe`, `sinSesion`, `SESION_SECRETO`/`SIWS_DOMINIO` are gone from the touched files, and the two deleted test files go with the deleted modules), the es/en key sets added in this diff match one by one (`wallet` 21/21, `cluster` 18/18, `brand.networkSolana`, `rules.alertsChannelName`, `project.creatorWalletName`, and `errors.sin_sesion` removed from both), `apkUrl()` only accepts `https://\S+` (no `javascript:`/protocol-relative) and React escapes it in `href`, and both animation layers honour reduced motion (`useReducedMotion` in `motion.ts`, `prefers-reduced-motion` in `Movimiento.tsx`). The retry budget is bounded correctly: the retry only starts when `resta() - esperaMs >= INTENTO_MIN_MS`, the retry timeout is `min(tiempoMs, resta())` measured after the pause, so worst case `T1 + espera + min(8000, resta) ≤ 10 s`.

Real defects found (all minor):

**1. LOW — `web/lib/contrato-v7.test.mjs:13` (`for (const ruta of ['web/app/api/auth', ...])`)**
- Scenario: `existe()` tests a *directory*. Git tracks no directories: after applying this commit to an existing checkout, `web/app/api/auth/` still exists on disk (empty), so `assert.equal(existe(ruta), false)` fails locally while passing on a fresh clone/CI. A test that fails for a non-reason.
- Fix: assert on the route files instead (`web/app/api/auth/nonce/route.ts`, `web/app/api/auth/verificar/route.ts`), or `fs.rmdirSync` if it exists.

**2. LOW — `app/src/features/semaforo/data-access/api.ts:~243` (`statusToFallbackCode`)**
- Scenario: with `sin_sesion` removed, a 401 (e.g. a deployment/proxy guard in front of the API) now falls through to `'proveedor'`, so the user is told “Upstream data provider is temporarily unavailable / Coingecko did not answer” when the actual cause is an auth/proxy failure.
- Fix: map 401 to `'entrada'` (or a generic message) so the provider is not blamed; the v7 server never emits 401 itself.

**3. LOW — `web/app/landing/Movimiento.tsx:17` (`SUELTA`) and `:60` (`soltar`)**
- Scenario: `SUELTA` uses `fill: 'forwards'`, so after the first press/release the button keeps a finished animation holding `transform: scale(1)`, which wins in the cascade over the stylesheet's `:hover`/`:active` transform (`semaforo.module.css` has `transform: scale(0.99)` rules for these buttons). The hover/active effect is dead on that element for the rest of the page life. Also `quieto()` is read once at mount, so toggling reduced motion while the page is open is ignored.
- Fix: drop `fill: 'forwards'` from `SUELTA` (the natural state is already `scale(1)`), or `cancel()` the previous animations before starting a new one; re-check the media query in a `change` listener.

Nothing here blocks: no secret reaches the client bundle, no unsafe URL is accepted, no i18n key is missing on one side, and no animation can end in a state other than its intended final one.

VERDICT: PASS_STOP