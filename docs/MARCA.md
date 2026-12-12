# Semáforo: CoinGecko × Solana brand research and a 50/50 design system proposal

Date: 2026-12-07. Author: research subagent (read-only on the web; this is the only file written).
Labels: **PROVEN** means read on the page or in the official source today. **TRACED** means read in an earlier
local note that quotes the page. **SUSPECTED** means inferred and not confirmed.
Owner's request (his words): «con las fuentes de coingecko y los colores, también introduce solana pero que exactamente
cada fuente o color represente una acción, coingecko es el principal … los colores de solana y la brand deben complementar
con pequeños logos que muestren la red donde está el token … fusionados los colores, 50% coingecko 50% solana con ese estilo».
Reference image: a glossy lime/yellow-green cube with the gecko, beside a purple→magenta→cyan cube with the Solana mark,
soft glow, on a light grid background. This is the Long Tail hackathon hero art.

---

## 0. The most important findings

1. **CoinGecko now writes its name «Coingecko»**, with a capital C and a lowercase g, as one word. The brand guide says:
   "Always use a captialized "C" in "Coingecko"" and "Always type out "Coingecko" as a single word". The attribution guide
   and the hackathon pages use the same spelling. Our UI text should say «Coingecko». (PROVEN)
2. **Semáforo mostly uses `/onchain/...` (GeckoTerminal) data.** For that data, the attribution guide gives on-chain
   wording: «On-chain data provided by GeckoTerminal» or «Powered by Coingecko API». «Powered by Coingecko API» is the
   one line that is correct for both kinds of data. (PROVEN)
3. **Solana's guidelines forbid putting the Solana mark next to another logo without written permission.** The Solana
   Foundation Brand Guidelines (June 2026) forbid any use that "Combines any of the Solana Marks with any third-party
   design, word, color, graphic, text, or other element—including … any other company or organization's logos … unless
   you have received explicit, written permission". The guidelines also count "color(s)" and "typeface(s)" as part of the
   Solana Marks. A «Coingecko × Solana» logo lockup like the hero cubes is therefore not ours to make. (PROVEN)
4. **Gecko Green and our «ok» green look almost the same.** Gecko Green #4BCC00 against our verdict «ok» #22C55E has a
   contrast of only **1.08:1**: almost the same lightness, so people with colour blindness cannot tell them apart. Colour
   alone cannot separate them; shape, icon and word must. (PROVEN, computed)
5. **The hackathon judges design directly.** The Seeker track lists "Design and demo: clear mobile UX and a clear 3-minute
   story", and requires that Coingecko data be "attributed wherever it is shown, following the attribution guide".
   (PROVEN, re-read live today)

---

## 1. CoinGecko brand (brand.coingecko.com)

Sources: https://brand.coingecko.com/visual-identity/style ; the full corpus at https://brand.coingecko.com/llms-full.txt
(read today; the `/style` page itself only links to sub-pages) ; https://brand.coingecko.com/resources/attribution-guide

### 1.1 Colors (all PROVEN, exact hex from the guide)
| Group | Name | Hex | Official role |
|---|---|---|---|
| Core | Gecko Green | `#4BCC00` | "core color of our brand … Most notably our primary buttons" |
| Core | Moon Night | `#0D1217` | "base dark color for backgrounds textual elements" |
| Core | Moon Light | `#FFFFFF` | "primary background color used primarily in our interface" |
| Secondary | Bright Green | `#A6EF5F` | contrast to main green; may be full-bleed backgrounds |
| Secondary | Forest Green | `#19412D` | same |
| Accent | Tongue `#FF7761`, Crimson `#4C0F23`, Lambo `#F7931A`, Rust `#B64B25`, Yellow `#FFE866`, Amber `#996316`, Sky `#2FB3FC`, Deep Blue `#032030`, Lime `#B9DA38`, Moss `#3C441E`, **Purple `#7A55FF`**, Deep Purple `#272053`, Pink `#F29FE3`, Plum `#530F47` | | "splashes of color" |
| Semantic | Success Green `#00A83E`, Danger Red `#FF3A33`, Warning Yellow `#FFDD33`, Info Blue `#33C0FF` | | "**ONLY** used to define specific UI states within the Moon Design System. **Avoid using** them in other applications." |
| Light neutrals (Moon Dust 10→1) | `#0F172A #1E293B #334155 #475569 #64748B #94A3B8 #CBD5E1 #EFF2F5 #F1F5F9 #F8FAFC` | | for white backgrounds |
| Dark neutrals (Star Dust 10→1) | `#0D1217 #1B232D #212D3B #384A61 #4A6382 #5D7CA2 #7D96B5 #8EA3BE #BECBDA #DFE5EC` | | for Moon Night backgrounds |

Rules (PROVEN):
- "Avoid combining neutrals from both the Light & Dark palettes."
- The gecko mascot "uses an entirely different hue of green & yellow … Avoid using colors hues similar to those used in our
  current gecko symbol." This matters because the reference cube is lime/yellow, close to the gecko's own hues.
- CoinGecko does not share its tints and shades ("To avoid misuse, we refrain from sharing exact color codes"). Any tint we
  make is ours, not theirs.
- Useful for a 50/50 fusion: CoinGecko's own accent palette already contains **Purple `#7A55FF`** and **Sky `#2FB3FC`**,
  which sit close to Solana's purple and cyan. The two palettes meet naturally. (PROVEN colours; the design reading is
  SUSPECTED.)

### 1.2 Fonts (PROVEN)
- **Primary: Inter (V4)**, "download from https://rsms.me/inter/"; prefer the variable font. Fallback: Inter V3 from
  Google Fonts, then the system fonts (SF Pro, Roboto, Helvetica, Arial).
- Recommended settings:
  - Display: 700, line height 120%, tracking −1%.
  - Headline: 700, 130%, −2%.
  - Subtitle: 600, 140%, −1%.
  - Body: 400, 150%, 0%.
- **Tabular numbers (tnum)** are "highly recommended" for numeric data. If a column gets too wide, use −3% tracking.
- **Monospace: JetBrains Mono** (https://www.jetbrains.com/lp/mono/). Use it "sparingly … most common use case is when
  sharing code-snippets".
- Don'ts:
  - no positive letter spacing;
  - no ALL CAPS ("impact readability negatively");
  - no all-lowercase;
  - no multi-coloured words; if text must be coloured, use one colour, "preferably our GeckoGreen";
  - no fully justified text;
  - default to sentence case.
- **Licences (PROVEN via GitHub API):** Inter is `OFL-1.1` (rsms/inter) and JetBrains Mono is `OFL-1.1`
  (JetBrains/JetBrainsMono). Both are free to bundle in an app. Expo packages exist (`@expo-google-fonts/inter`,
  `@expo-google-fonts/jetbrains-mono`).

### 1.3 Style (PROVEN)
- Corner radii: up to 24px for "rounded applications" ("Avoid border radii > 24px"); full-round only for pills. "Sharp or
  square edges are generally NOT a part of the Coingecko brand."
- Elevation: "not a big part of the Coingecko visual style … simple flat surfaces"; use an outline or divider instead of
  shadows.
- Spacing: a 4px base unit, Tailwind spacing scale, 0–80px.
- Mobile minimum width: 360px.

### 1.4 Logo usage (PROVEN)
- **The combination mark (symbol + «Coingecko») is used in "99.99% of applications."** Use it unless that is impossible.
- Symbol min size: as small as **16px** (avatars/favicon). In a circular frame, "use the standard circular symbol without
  any additional background".
- Clear space is defined in diagrams only, so no number is given in the text. Do not place anything inside it.
- Please don't:
  - change its colour, squash or skew it;
  - outline it;
  - fill it with images or **gradients**;
  - place it "over a busy background. **Especially one with similar color hues**";
  - rotate it (only 0° or 90° for the logotype; the symbol never);
  - restack the symbol and logotype into your own lockup.
- **Answer to «may we put it on a tinted or gradient container?»** A flat, quiet surface (Moon Night, Star Dust 9, white)
  is fine (SUSPECTED, consistent with the rules). A gradient container, or a green-tinted one, breaks "busy background …
  similar color hues", so **no** (PROVEN rule; applying it to our case is the reading).
- Logos must be downloaded from the Brand Kit (https://brand.coingecko.com/resources/brand-kit). The sample attribution
  images must not be used ("Do NOT download them to use directly").

### 1.5 Required attribution (PROVEN, exact text options)
- **Price and market data** (`/simple/price`, `/coins/...`):
  - "Data provided by Coingecko"
  - "Price data by Coingecko"
  - "Source: Coingecko"
  - "Powered by Coingecko API"
  - Link to https://www.coingecko.com or https://www.coingecko.com/en/api/
- **On-chain data** (`/onchain/...`, GeckoTerminal):
  - "On-chain data provided by GeckoTerminal"
  - "Powered by GeckoTerminal"
  - "Source: GeckoTerminal"
  - "Powered by Coingecko API"
  - Link to https://www.geckoterminal.com or the API page.
- **Logo attribution:** the official logo, hyperlinked, with the words "Data powered by" / "Price data provided by" (or
  "On-chain data powered by") written next to it in our own font. Inter is recommended.
- **Placement:** "visible location, close to where the data is displayed, i.e. above or below the data set."
- **Optional UTM:** `?utm_source=[projectname]&utm_medium=referral`.
- Don'ts:
  - do not alter the logos, or remove or obscure the attribution;
  - do not attribute other providers' data to Coingecko;
  - do not suggest endorsement. Forbidden examples: "We partner with Coingecko", "Coingecko is our official data
    partner", "Endorsed by Coingecko", "Together with Coingecko, we…";
  - "avoid overloading a single page or section with excessive attributions."
- Rules for app or mobile layouts and logo sizes for the attribution: **not specified** on the page (PROVEN absence).

---

## 2. Solana brand

Sources:
- solana.com/branding returned **HTTP 429** (bot block) to both WebFetch and curl.
- So the page was read from its official source repo, `solana-foundation/solana-com`:
  - `apps/web/src/app/[locale]/branding/branding.tsx`;
  - strings in `packages/i18n/messages/web/en/common.json` (key `branding`);
  - assets in `apps/web/public/src/img/branding/`.
- The full guidelines are the Google Doc linked from that page:
  https://docs.google.com/document/d/1gOjdCVI2tp-hpCJciSNZAR93cxgw_gh2 , "Solana Foundation Brand Guidelines (June 2026)",
  exported as text.

All items below are PROVEN, read in that official source.

### 2.1 Colors
- Brand page swatches:
  - **Solana Purple `#9945FF`**;
  - **Solana Green `#14F195`**;
  - "solana gradient" (download `solanaGradient.jpg`).
- **Logomark gradient**, from the official `solanaLogoMark.svg`, running bottom-left to top-right:
  `#9945FF 8% → #8752F3 30% → #5497D5 50% → #43B4CA 60% → #28E0B9 72% → #19FB9B 97%`.
- The site's own CSS uses `linear-gradient(90deg, #9945ff 0%, #14f195 100%)` (`packages/ui-chrome/src/sitewide-top-alert.tsx`).
- Its Tailwind scale (`apps/web/tailwind.config.js`), from purple to green:

  | Token | Hex |
  |---|---|
  | purple | `#9945FF` |
  | violet | `#7F5AF6` |
  | blue-violet | `#6570ED` |
  | blue | `#4B85E4` |
  | steel | `#319ADB` |
  | dark-cyan | `#17B0D2` |
  | cyan | `#00D4FF` |
  | teal | `#00C5C9` |
  | seafoam | `#00EFAD` |
  | mint | `#0AE99F` |
  | green | `#14F195` |

- Solana's own accessibility note (`apps/docs/content/styles/playground.css`): "Contrast (WCAG AA): the panel's lightest
  stop is #9945ff (white text against the panel … Keep the gradient's first stop no lighter than #9945ff". In plain terms,
  white text only passes on the purple end.
- `#DC1FFF` and `#00FFA3` (the older 2020-era gradient) are **not** in the current official page. Only third-party sites
  list them. (SUSPECTED that they are outdated; do not use them.)
- The magenta/cyan in the hackathon purple cube is hackathon art, not Solana's palette. The kit's CSS fallback for that cube
  is `linear-gradient(135deg, #5ef6ff, #ff4cf0 40%, #4b12c9)`. The green cube is `#eaff3d → #1f9a00` (PROVEN, `site/shared/kit.css`).

### 2.2 Fonts
- solana.com uses **ABC Diatype** and **ABC Favorit Mono** (Dinamo foundry; `.woff2` files in the repo under
  `apps/web/src/fonts/`). PROVEN that the files are there.
- These are commercial fonts. A licence for our app is SUSPECTED to be needed and is not granted by Solana.
- The guidelines also list "typeface(s)" as part of the Solana Marks.
- **Conclusion: do not use Solana's fonts.** The «Solana half» must come from colour and behaviour, not from type.

### 2.3 Logo rules and permissions (exact)
Brand page "Logo Don'ts":
- no shadow ("do not add effects to the artwork");
- no outline;
- no change to the lockup's scale or arrangement;
- no blur;
- no photo fill;
- no "Gray logo on a similar-colored background: do not recolor the mark or reduce its contrast."
- Clear space is defined in diagrams (`clearspace-1.png`, `clearspace-2.png`), with no number in the text.

"Use and permissions":
- "Do not imply Foundation sponsorship, endorsement, or affiliation where none exists. Do not use a Solana mark as a
  product or service description, noun, or verb."
- "Do not distort, skew, rotate, recolor, or otherwise alter a mark. **Do not combine it with another name, logo, graphic,
  or generic term without explicit written permission.**"

Full guidelines:
- They forbid anything that "Combines any of the Solana Marks with any third-party design, word, color, graphic, text, or
  other element—including your name, any other company or organization's logos …".
- They also forbid any use that "Is descriptive of any products or services".
- The Solana Marks include "the look and feel … inclusive of … designs, color(s), names, typeface(s)".
- Permission requests: `operations@solana.foundation`.

**Is a small Solana network badge on a token avatar allowed?**
- Nothing on the page explicitly permits it. A strict reading of "combine with … graphic" could cover a mark placed on a
  token logo.
- It is common practice in wallets and explorers (SUSPECTED that it is tolerated as nominative use: it names the network
  and claims no affiliation).
- The lowest-risk form:
  - the official logomark, unaltered, in its own circle, separated from the token image by a ring gap (not fused into it);
  - never a glow or shadow on the mark itself;
  - an accessible label «Red: Solana»;
  - never our app name next to it.
- If the team wants zero risk, it should ask operations@solana.foundation, or use the word «Solana» as a text chip.

---

## 3. The Long Tail hackathon

Sources:
- https://superteam.fun/earn/hackathon/long-tail (read today);
- the Seeker listing https://superteam.fun/earn/listing/long-tail-seeker-mobile-apps-with-coingecko-data (re-read today
  with curl);
- earlier quotes in `/mnt/wsl/trabajo/hackathon-solana/coingecko-estudio/notas/03-casos-y-recetas.md` §3.

### 3.1 The event
- "Long Tail: a Coingecko API Hackathon on Solana". Tagline: "From Bitcoin to tokenized stocks: build on Solana with data
  that covers the long tail."
- Dates: build window 1–15 Dec; results 22 Dec. Prizes: "$31,250 in USDC, Coingecko API plans worth $90,432 and 8 Seeker
  phones, across five tracks and 25 winners." (PROVEN)
- Tracks (TRACED, KIT.md):
  - Consumer Apps;
  - AI Agents;
  - Trading & Financial Markets;
  - Analytics, Data & Media;
  - Seeker Mobile Apps.
  The hackathon page builds its track cards with JavaScript, so it does not show them as text.

### 3.2 Seeker track judging (PROVEN, re-read live today)
- "Usefulness: a real problem for a specific user. Would someone use it next week?"
- "Coingecko data at work: the data drives the product, and it's used well."
- "Execution: it works end to end. Judges install the APK and run the connect and sign flow themselves."
- "Solana integration: meaningful use of Solana through Mobile Wallet Adapter or Seeker Connect …"
- "**Design and demo: clear mobile UX and a clear 3-minute story.**"
- "This track's lens: does it only make sense on a phone, and does the wallet flow work when a judge installs the APK?"
- "Bonus points for Seeker-specific features: SKR, the Seeker Genesis Token, and a project that is ready to submit to the
  dApp Store."
- Requirement: "Coingecko data must be a core part of the product, and **attributed wherever it is shown, following the
  attribution guide**." (PROVEN)

The design consequence:
- the attribution is a judged requirement, not decoration;
- the «connect and sign» moments must be the most visible thing on screen. This supports giving signing its own colour
  (§5).

### 3.3 Visual style of the event and the kit (PROVEN)
- The hackathon page itself uses Coingecko's own palette:
  - `#0D1217` (13 uses) and `#4BCC00`;
  - light paper backgrounds `#F7F7F7` / `#FBF9F7`;
  - Moon Dust neutrals;
  - CSS tracking −0.02em / −0.03em and `tabular-nums`.
- Kit `site/shared/kit.css` (https://github.com/cg-growth/content/tree/main/hackathon-kits/long-tail-builder-kit):
  - Background, surface and text: `--bg:#0d1217`, `--surface:#13191f`, `--surface-2:#19212a`, `--fg:#dfe5ec`,
    `--muted:#8796a6`.
  - Greens: `--green:#4bcc00`, `--green-face:#80e038`, `--green-base:#35af00`, `--green-ink:#0b2a00`.
  - Accents: `--purple:#a855f7`, `--amber:#f5b13d`, `--red:#f0616d`.
  - Fonts: `--font: "Inter"`, `--mono: "JetBrains Mono"`.
  - Radii: 6/10/16px.
- So the kit is the Coingecko style (dark Moon Night, Inter, flat) with the glossy cubes used only as hero art.
- The kit's recipes include an "x-ray" overlay (`xray.json`) that maps every element on screen to the API endpoint behind it.
  That idea is a strong fit for «each colour means one thing».

---

## 4. UI patterns from similar apps (for a phone)

Labels: most items here are SUSPECTED, from general product knowledge. Only the items marked PROVEN were read today.

| Pattern | Seen in | What works on a phone |
|---|---|---|
| **One verdict first, then the reasons list** | RugCheck (labels Good/Warning/Danger plus a risk list where each risk has a name, description, level and points; the label is a summary and the list is what matters; source docs.solanatracker.io/public-data-api/risk, read via search summary, SUSPECTED on exact bands); GeckoTerminal GT Score shown in the pool sidebar (80–100 healthier, 0–50 red flag; via search summary of geckoterminal.com, which returned 403 to direct fetch) | A big verdict at the top, with **icon + word + colour**. Below it, 5–6 rows: each row is an icon, one line of text and a small coloured chip. Tapping a row opens its detail. Never show only a score number. |
| **Network badge on the token avatar** | Phantom, Jupiter, Birdeye, DEX Screener and multichain kits (Avalanche Builder Kit `TokenIconWithChain` is described as bottom-right, about half size, white border; via search summary, and the page did not show it when opened, so SUSPECTED) | Bottom-right corner, 35–45% of the avatar, a 2dp ring in the surface colour so it "cuts" the avatar edge. |
| **Verified mark next to the name** | Phantom: a purple check for verified tokens, using data from providers "such as CoinGecko and Jupiter" (help.phantom.com, via search summary, SUSPECTED) | Keep "verified" separate from the network badge: different position (after the name) and a different shape. |
| **Watchlist rows** | DEX Screener, Birdeye, Coingecko app | Each row: avatar+badge, name, ticker, price (tabular numbers), 24h change, and on the right the **verdict dot with its letter or icon**. Swipe to remove; long-press for the alert. |
| **One-tap sell** | Jupiter Mobile, Phantom swap | A single primary button that shows the amount and the route, and then **a wallet signature sheet**. The button label says it is a signature ("Firmar y vender"). A confirmation sheet must always come before the wallet. |
| **Safety chips** | RugCheck, GeckoTerminal, Birdeye security tab | Short facts: «Mint: revocado», «Freeze: activo», «Top 10: 62%». Use a colour plus an icon (✓ ! ✕). |
| **Data source footnote** | Coingecko-powered apps, the kit's x-ray | One line under each data block, not on every number (Coingecko asks to avoid overload). |

**Accessibility** (PROVEN, quoted from https://www.w3.org/WAI/WCAG22/quickref/):
- 1.4.1 Use of Color (A): "Color is not used as the only visual means of conveying information …"
- 1.4.3 Contrast (AA): "at least 4.5:1" for text. Large text (≥18pt, or 14pt bold) needs 3:1; that threshold is standard
  WCAG wording, not re-read today.
- 1.4.11 Non-text Contrast (AA): "at least 3:1 against adjacent color(s)" for UI components and meaningful graphics.
- 2.5.8 Target Size: the page text was truncated before this criterion, so it was not read. It is SUSPECTED to be 24×24 CSS
  px minimum. Android's Material guidance is 48dp; use **48dp** for every tap target.

The traffic light therefore always carries **shape + icon + word**:
- ✓ «Sigue» green circle;
- ! «Ojo» yellow triangle or rounded diamond;
- ✕ «Salir» red octagon or square.

A colour-blind user must read the verdict without colour.

---

## 5. PROPOSAL: a 50/50 Coingecko × Solana design system for Semáforo

> This section is a **proposal** for the owner to approve. Nothing here is decided yet.

### 5.1 The idea in one sentence
**Coingecko half = data and the app's voice. Solana half = anything the user signs or anything that lives on-chain.
Traffic-light colours = the verdict only.** Each colour and font has exactly one job.

How «50/50» shows:
- Coingecko owns the canvas: Moon Night / Moon Light, Inter, flat surfaces, Gecko Green data accents, the attribution.
- Solana owns every moment of trust and money: signing buttons, wallet sheet, network badge, on-chain values, the Pro badge.
- A short **fusion gradient** appears only on brand moments (splash, landing hero, header hairline), never on a control.

### 5.2 Base tokens (hex)

Dark theme (app default; matches the kit and Coingecko's Moon Night):

| Token | Hex | Source |
|---|---|---|
| `bg` | `#0D1217` | CG Moon Night |
| `surface` | `#1B232D` | CG Star Dust 9 |
| `surface-2` (sheets, pressed) | `#212D3B` | CG Star Dust 8 |
| `border` (decorative) | `#384A61` | CG Star Dust 7 |
| `border-strong` (inputs, needs 3:1) | `#5D7CA2` | CG Star Dust 5 |
| `text` | `#DFE5EC` | CG Star Dust 1 |
| `text-2` | `#BECBDA` | CG Star Dust 2 |
| `muted` | `#8EA3BE` | CG Star Dust 3 |

Light theme (landing; the app when the phone is in light mode; matches the hackathon page's paper look):

| Token | Hex | Source |
|---|---|---|
| `bg` | `#FFFFFF` | CG Moon Light (`#F7F7F7` with a faint grid for the landing hero, like the event page) |
| `surface` | `#F8FAFC` | CG Moon Dust 1 |
| `surface-2` | `#EFF2F5` | CG Moon Dust 3 |
| `border` | `#CBD5E1` | CG Moon Dust 4 |
| `text` | `#0D1217` | CG Moon Night |
| `text-2` | `#334155` | CG Moon Dust 8 |
| `muted` | `#64748B` | CG Moon Dust 6 |

Do not mix the Star Dust and Moon Dust neutrals in one theme (a Coingecko rule).

### 5.3 The semantic map (one meaning per colour)

| Colour | Hex (dark / light) | Means exactly | Used on | Never used on |
|---|---|---|---|---|
| **Gecko Green** | `#4BCC00` text/line on dark; `#19412D` (Forest) text on light; `#4BCC00` fill with `#0D1217` text | «This comes from Coingecko data», plus **data actions** that do not sign (Buscar, Escanear QR, Vigilar, Crear aviso, Actualizar) | attribution link, source dots, the secondary (tonal) buttons, the selected tab | the verdict, any filled circle, anything signed |
| **Solana Purple** | `#9945FF` fill (white text 4.52:1); `#B794FF` for purple text on dark (7.79:1); `#9945FF` text on white (4.52:1) | «**You will sign this with your wallet**», or «this is on-chain» | primary button of: Entrar (SIWS), Guardar reglas en Solana (Memo), Pagar Pro (USDC devnet), Vender (Jupiter); the wallet sheet header; the «Firmado ✓» receipt | data, decoration, generic links |
| **Solana gradient** (purple→green) | `#9945FF → #8752F3 → #5497D5 → #43B4CA → #28E0B9 → #19FB9B` (official logomark stops) | same meaning as Solana Purple, used only as a **ring or glow** around a signing control, and in the network badge artwork | 1.5dp outline of the signing button; the glow on press; the progress ring while the wallet is open | as a text background (white fails on the green end: 3.10:1 on `#5497D5`), and never as a solid green on its own |
| **Fusion gradient** (Coingecko → Solana) | `linear-gradient(90deg, #4BCC00 0%, #14F195 35%, #43B4CA 60%, #9945FF 100%)` | «Semáforo: built with Coingecko data, on Solana», the brand only | splash, landing hero, a 2dp hairline under the app header, the Pro badge outline | buttons, chips, anything with text on it, and never behind either logo |
| **Verdict green «Sigue»** | `#22C55E` dark; `#15803D` light | the user's rules say OK | the traffic-light lamp, verdict chips, the watchlist dot, always with ✓ and the word | buttons, brand, links |
| **Verdict yellow «Ojo»** | `#EAB308` dark; `#A16207` light | the rules say be careful | same, with ! | same |
| **Verdict red «Salir»** | `#EF4444` fill (with `#0D1217` text, 5.00:1); `#F87171` as text on dark; `#B91C1C` light | the rules say exit | same, with ✕; the «Salir» alert push | same; and do not reuse it for form errors (use an outline plus text for errors) |
| **Grey «Sin datos»** | `#7D96B5` | not enough data | the lamp when data is missing | — |

Why the greens do not collide (the owner's worry):
- **Gecko Green vs «ok» green: 1.08:1.** They are almost identical in lightness. A deuteranope sees one colour.
- Rule 1, **form**: verdict colours only appear as *filled lamps and dots with an icon and a word*. Gecko Green only
  appears as *text, thin lines, and tonal pills* (12% green wash with a green label). On the project screen the big lamp is
  the only filled green thing.
- Rule 2, **position**: the verdict sits at the top. Coingecko green sits at the bottom (attribution) and on data buttons.
- Rule 3, **hue**: verdict green `#22C55E` is a cooler green (hue ≈142°) than Gecko Green (≈98°, yellow-green). Never
  shift either toward the other.
- **Solana green `#14F195` vs «ok» green: 1.52:1.** That is why Solana green is **never** used solid. It exists only
  inside the purple→green gradient (rings, badge), so it is never read as a verdict.
- Do **not** use Coingecko's semantic colours (Success `#00A83E`, etc.) for the verdict. Coingecko says they are only
  for its Moon Design System, and the verdict is ours, not Coingecko's.
- Retire the current mock-up accent `#7c5cff`. In the new system purple means only «you sign».

### 5.4 Fonts (one role each)
| Font | Role (the only one) | Settings |
|---|---|---|
| **Inter 700** | headlines and the verdict word | 130% line height, −2% tracking, sentence case (no ALL CAPS, so «Salir», not «SALIR») |
| **Inter 400/600 with tabular numbers (`fontVariant: ['tabular-nums']`)** | body text, and **market numbers from Coingecko** (price, %, volume, holders) | 150% body; numbers −1% to −3% tracking when tight |
| **JetBrains Mono 500** | **on-chain literals the user can verify on Solana**: mint, wallet addresses, tx signature, Memo text, slot | short forms `CREA…1111`, tap to copy, and opens the explorer |

So the fonts also split 50/50: Inter is the Coingecko voice and its data, and Mono means «this is on the Solana chain».
Both are OFL-1.1 and come from Coingecko's own brand.

Load them in Expo with `@expo-google-fonts/inter` and `@expo-google-fonts/jetbrains-mono`, which are already compatible
with the `expo-font` plugin in `app.json`.

### 5.5 Network badge spec
- **Avatar sizes:** 40dp in lists, 64dp on the project screen, 28dp in chips.
- **Badge:** a circle **40% of the avatar** (16dp on 40, 24dp on 64, 12dp on 28; below 16dp, hide it and show the word
  «Solana» in the subtitle instead).
- **Position:** bottom-right. The badge centre sits on the avatar's edge at 45°, offset by `avatar*0.04`.
- **Ring:** 2dp in the current `surface` colour, so the badge «cuts» the avatar. This is a gap, not an outline on the mark.
- **Inside:**
  - the **official Solana logomark SVG, unaltered**, at about 60% of the badge, on `#000000` or `#0D1217`;
  - no glow or shadow on the mark;
  - never recoloured to grey or white on light backgrounds; use the official artwork on its dark disc in both themes.
- **Meaning:** «this coin has a Solana address» (`platforms.solana` in Coingecko).
  - A coin found on Coingecko **without** a Solana address shows no badge, plus the text «No está en Solana».
  - This gives the badge real information, because Semáforo only works on Solana.
- **Accessibility label:** `"{token}, red Solana"`.
- **The Coingecko mark is never a badge on token avatars.** The attribution is a line under the data block (§5.7), using
  the circular symbol at ≥16dp or the combination mark.

### 5.6 Button hierarchy
| Level | Meaning | Look | Examples |
|---|---|---|---|
| **1 — Signed action** (Solana) | your wallet will sign | fill `#9945FF → #8752F3` (white text ≥4.52:1), 1.5dp official gradient ring, a wallet icon on the left, label starting with the verb «Firmar…»/«Entrar con billetera», glow only on press, height 52dp, radius 16dp | Entrar (SIWS) · Guardar reglas en Solana · Pagar Pro · Firmar y vender |
| **2 — Data action** (Coingecko) | uses Coingecko data, nothing is signed | tonal: fill `rgba(75,204,0,0.12)`, text and border `#4BCC00` (dark) or `#19412D` (light), height 48dp, radius 12dp | Buscar · Escanear QR · Vigilar · Crear aviso · Actualizar |
| **3 — Neutral** | navigation and cancel | ghost, `text-2` label, height 48dp | Cancelar · Ver detalles |

Rules:
- At most **one** level-1 button per screen.
- The sell button lives in the alert and on the project screen, and always opens a confirmation sheet (amount, route,
  «Lo firmas tú») before the wallet.
- «El agente nunca vende solo» stays written on that sheet.

### 5.7 Attribution component (required by the track)
- Under each Coingecko-fed block: `[Coingecko circular symbol 16dp] Powered by Coingecko API` in Inter 400, 12sp,
  `muted` colour, linked to `https://www.coingecko.com/en/api/?utm_source=semaforo&utm_medium=referral`.
- On blocks fed only by `/onchain/*`, the alternative is «On-chain data provided by GeckoTerminal» (link to
  geckoterminal.com).
- **One line per block, never per number.**
- On the landing page: the official **combination mark** (dark or light version from the Brand Kit) in the footer, plus
  the same text.
- Text must say «Coingecko», never «CoinGecko».

### 5.8 Contrast table (computed today with the WCAG 2 formula; script at `/tmp/claude-1000/s/427772542762/scratchpad/tools/contrast.mjs`)
| Pair | Ratio | Result |
|---|---|---|
| `#DFE5EC` text on `#0D1217` bg | 14.84 | AAA |
| `#DFE5EC` on `#1B232D` surface | 12.50 | AAA |
| `#BECBDA` text-2 on surface | 9.62 | AAA |
| `#8EA3BE` muted on bg / surface | 7.29 / 6.14 | AAA / AA |
| `#4BCC00` Gecko Green on bg / surface | 8.90 / 7.50 | AAA |
| `#0D1217` on `#4BCC00` (filled green) | 8.90 | AAA |
| `#FFFFFF` on `#4BCC00` | 2.11 | **FAIL**: never white on Gecko Green |
| `#9945FF` purple text on bg / surface | 4.17 / 3.51 | large text/UI only; use `#B794FF` (7.79 / 6.56) for small purple text |
| `#FFFFFF` on `#9945FF` / `#8752F3` (signing button) | 4.52 / 4.63 | AA |
| `#FFFFFF` on `#5497D5` (gradient middle) | 3.10 | FAIL for body text, hence the gradient is a ring only |
| `#22C55E` ok on bg / surface | 8.26 / 6.96 | AAA / AA |
| `#EAB308` warn on bg | 9.81 | AAA |
| `#EF4444` bad on bg / surface | 5.00 / 4.21 | AA / large only, so use `#F87171` for red text (6.80 / 5.73) |
| `#0D1217` on ok / warn / bad fills | 8.26 / 9.81 / 5.00 | AAA / AAA / AA |
| `#FFFFFF` on `#EF4444` | 3.76 | FAIL for small text, so use dark text on red |
| `#384A61` decorative border on bg | 2.08 | decorative only; inputs use `#5D7CA2` |
| ok `#22C55E` vs Gecko `#4BCC00` | 1.08 | indistinguishable by lightness, separated by form (§5.3) |
| ok `#22C55E` vs Solana green `#14F195` | 1.52 | same; Solana green is never solid |
| Light: `#0D1217` / `#334155` / `#64748B` on white | 18.82 / 10.35 / 4.76 | AAA / AAA / AA |
| Light: `#64748B` on `#EFF2F5` | 4.24 | large only, so use `#475569` on surface-2 |
| Light: `#4BCC00` on white | 2.11 | **FAIL**, so Gecko Green text on light is `#19412D` (11.44) |
| Light: `#9945FF` on white | 4.52 | AA |
| Light: verdict `#15803D` / `#A16207` / `#B91C1C` on white | 5.02 / 4.92 / 6.47 | AA (dark-theme verdict colours fail on white: 2.28 / 1.92 / 3.76) |

### 5.9 Style rules that make it feel «with that style» without breaking either brand
- Coingecko side:
  - flat cards with a 1px border instead of shadows;
  - radii 12–16dp, max 24;
  - a 4dp spacing grid;
  - sentence case;
  - tabular numbers.
- Solana side: the **glow** from the reference image belongs only to signing moments (button press, wallet sheet, «Firmado
  ✓»). Then «shine = you are signing» becomes one more one-meaning signal.
- Landing hero:
  - make **our own** object, for example two glossy traffic-light lamps, one in a Coingecko green gradient
    (`#A6EF5F → #4BCC00 → #19412D`) and one in the Solana gradient, on the light grid;
  - **do not** reuse the hackathon cube image (Coingecko/Superteam artwork);
  - **do not** place either logo onto the shapes.
  - Prefer the official Coingecko greens over the lime/yellow of the cubes, because Coingecko asks us to avoid hues close
    to the gecko symbol.
- Mapping to the code: define the tokens once in `app/src/global.css` as Uniwind/Tailwind v4 `@theme` variables (today the
  file only imports tailwind, uniwind and heroui-native styles). Override heroui-native's `accent` → Solana purple only if
  heroui's accent is used for primary buttons, and its `success` → the verdict green only inside the traffic-light
  component (SUSPECTED; check heroui-native's variable names before editing). Mirror the same tokens in
  `web/app/semaforo.module.css`.

---

## 6. Legal and brand risks (what we must NOT do)

1. **No «Coingecko × Solana» lockup or fused logos** (cubes with logos, both marks side by side as our emblem, our app
   name next to either mark).
   - Solana requires explicit written permission to combine its mark with any other logo, name or graphic.
   - Coingecko forbids altered or restacked lockups.
   - Severity: HIGH. (PROVEN rules)
2. **No implied partnership.**
   - Avoid «en colaboración con Coingecko», «socio oficial», «Solana Foundation approved».
   - Allowed and factual: «Hecho para el hackathon Long Tail de Coingecko API y Superteam» and «Powered by Coingecko API».
   - Add a footer line: «Semáforo no está afiliado a Coingecko ni a la Solana Foundation».
   - HIGH. (PROVEN rules)
3. **Never alter either logo.**
   - No recolouring (no white or grey Solana mark), no glow or shadow on the mark, no outline, no gradient fill on the
     Coingecko logo.
   - Neither logo goes on a gradient or green-tinted container.
   - Use only files from the official kits: brand.coingecko.com/resources/brand-kit and solana.com/branding assets.
   - HIGH. (PROVEN rules)
4. **Attribution is a judged requirement.**
   - Every screen showing Coingecko data needs the line, a link, the right source (GeckoTerminal vs Coingecko) and the
     «Coingecko» spelling.
   - Missing it risks both the track and the API terms.
   - HIGH. (PROVEN)
5. **Colour collision in the verdict.**
   - If Gecko Green or Solana green ever fills a circle or chip, users can misread brand as «safe».
   - In a safety app, that is a real harm, and it would breach WCAG 1.4.1.
   - HIGH. (PROVEN numbers; the misreading risk is SUSPECTED)
6. **Solana claims its colours and typefaces as trade dress.**
   - Using its purple→green as our main brand colour everywhere could be read as suggesting affiliation.
   - Keep Solana colours tied to the *signing* meaning, never use the Solana fonts, and never use «Solana» as our product
     name or a verb.
   - MEDIUM. (PROVEN text; how it applies to us is SUSPECTED)
7. **Do not copy the hackathon hero artwork** (the cubes). It belongs to Coingecko/Superteam. MEDIUM. (SUSPECTED)
8. **Coingecko's semantic colours and private tints are not for third parties**, so do not present our colours as
   «Coingecko's». LOW. (PROVEN)
9. **The network badge** is widespread practice but not explicitly permitted by Solana. Keep it unaltered and separated by
   a ring, or ask operations@solana.foundation. LOW–MEDIUM. (SUSPECTED)

---

## 7. Sources
- https://brand.coingecko.com/visual-identity/style (index only) and https://brand.coingecko.com/llms-full.txt. Read in
  full for: color (core, secondary, accent, semantic, neutrals, tints), typography (primary, monospace, hierarchy,
  typesetting, substitutes, do-nots), style (grids, radii, effects, spacing), logo (logotype, symbol, combination mark),
  avatars, brand kit.
- https://brand.coingecko.com/resources/attribution-guide (read in full, `.md`).
- Solana brand page source, `github.com/solana-foundation/solana-com`:
  - `apps/web/src/app/[locale]/branding/branding.tsx`;
  - `packages/i18n/messages/web/en/common.json`;
  - `apps/web/public/src/img/branding/solanaLogoMark.svg`;
  - `apps/web/tailwind.config.js`;
  - `packages/ui-chrome/src/sitewide-top-alert.tsx`;
  - `apps/docs/content/styles/playground.css`.
  solana.com itself returned HTTP 429.
- Solana Foundation Brand Guidelines (June 2026): https://docs.google.com/document/d/1gOjdCVI2tp-hpCJciSNZAR93cxgw_gh2
- https://superteam.fun/earn/hackathon/long-tail ; https://superteam.fun/earn/listing/long-tail-seeker-mobile-apps-with-coingecko-data
- https://github.com/cg-growth/content/tree/main/hackathon-kits/long-tail-builder-kit (README.md and `site/shared/kit.css`;
  styles only, no code harvested).
- Font licences: GitHub API `repos/rsms/inter/license`, `repos/JetBrains/JetBrainsMono/license` (both OFL-1.1);
  `github.com/expo/google-fonts` (packages exist).
- WCAG 2.2 quick reference: https://www.w3.org/WAI/WCAG22/quickref/
- Pattern references, read only through search summaries (SUSPECTED):
  - https://docs.solanatracker.io/public-data-api/risk
  - https://www.geckoterminal.com/features/how-to-spot-a-scam-pool-before-you-trade (403 on direct fetch)
  - https://help.phantom.com/hc/en-us/articles/38425812822419-About-verified-and-unverified-tokens-in-Phantom
  - https://build.avax.network/docs/builderkit/components/tokens/token-icon-with-chain (the page did not show the spec
    when opened)
- Local context: `/mnt/wsl/trabajo/hackathon-solana/semaforo/docs/DISENO.md`, `docs/maqueta.html` (current tokens
  `--ok:#22c55e --warn:#eab308 --bad:#ef4444 --acc:#7c5cff`), and `app/src/global.css`.

---

## 8. Tipografía, íconos e imágenes de token (decisión del dueño, 2026-12-07)

Owner's words: «solo falta que el token tenga su imagen original y que las letras o la fuente no sea tan común, busca en
los ejemplos de otras apps y implementa una fuente que se vea mejor con esos colores y los íconos más suaves, que estén en
armonía con los colores del semáforo sería la mejor opción». Applied in `docs/maqueta.html` (v3). This section replaces
the Inter rows of §5.4 for headlines and body. JetBrains Mono keeps its role.

### 8.1 What other apps use (research, 2026-12-07)
| App | Typeface | How we know |
|---|---|---|
| Phantom | its own custom face «Phantom» (files `Phantom-Regular/Book/Medium/Bold.woff2`) | PROVEN: phantom.com HTML read today; brand post https://phantom.com/learn/blog/introducing-phantom-s-new-brand-identity ; made with F37 Foundry (https://f37foundry.com/modifications/phantom, SUSPECTED, search summary) |
| Jupiter | Inter | PROVEN: jup.ag HTML declares `font-family:'Inter'` (35 times) |
| Birdeye | Geist + JetBrains Mono (+ a custom «indivisible») | PROVEN: birdeye.so CSS read today |
| Coingecko | Inter + JetBrains Mono | PROVEN (§1.2) |
| Coinbase | Coinbase Sans / Coinbase Display (custom, by Moniker) | SUSPECTED: https://the-brandidentity.com/project/moniker-combine-function-and-flair-in-their-lively-identity-refresh-for-crypto-platform-coinbase |
| Robinhood | Capsule Sans (custom) | SUSPECTED, search summary of https://robinhood.com/us/en/newsroom/a-visual-identity-that-better-reflects-our-vision/ |
| Revolut | Aeonik Pro (commercial) | SUSPECTED: https://www.fontsinuse.com/uses/61484/revolut |
| Uniswap | Basel Grotesk (commercial, Optimo) | SUSPECTED, third-party design summaries only |
| Backpack, DEX Screener | not verified | Backpack's CSS came back empty; DEX Screener served a bot-check page |

The pattern: the big brands own a custom face, and the Solana apps that don't (Jupiter, Coingecko) use Inter. That is why
Inter reads as «common». We need a free face with character that is still very easy to read at 11–13 px.

### 8.2 Chosen fonts (one role each)
| Font | Its only role | Licence | Expo package |
|---|---|---|---|
| **Space Grotesk** 600/700 | **display**: text you read at a glance, **16 px and larger only** (screen titles, token name in the header, big numbers such as «78/100» and «4.437,42 USD», the verdict word in the health header) | SIL OFL 1.1 (PROVEN: `google/fonts/ofl/spacegrotesk/OFL.txt`, read today) | `@expo-google-fonts/space-grotesk` (0.4.1 on npm, PROVEN) |
| **Manrope** 400/500/600/700 | **body and UI**: every text line, chips, buttons, and the market numbers in rows (price, %, USD), always with tabular figures | SIL OFL 1.1 (PROVEN: `ofl/manrope/OFL.txt`) | `@expo-google-fonts/manrope` (0.4.3, PROVEN) |
| **JetBrains Mono** 500 | **on-chain literals** only: mint, wallets, tx, Memo (unchanged from §5.4) | SIL OFL 1.1 (PROVEN, §1.2) | `@expo-google-fonts/jetbrains-mono` (0.4.1, PROVEN) |

Why:
- **Space Grotesk** has a «tech» voice with distinctive shapes. It comes from Space Mono, which links it to the Mono on
  addresses. Its bold is calm next to Gecko Green and the purple sign button.
- **Manrope** is open and clear at small sizes, and is a little rounder than Inter, so it matches the soft icons.
- Both font files contain the OpenType `tnum` feature (PROVEN by reading the font files from google/fonts), so prices
  line up. In React Native use `fontVariant: ['tabular-nums']`. That it works with custom fonts on Android is SUSPECTED:
  check it on the Seeker.
- Load the fonts with `useFonts({ SpaceGrotesk_700Bold, SpaceGrotesk_600SemiBold, Manrope_400Regular, Manrope_600SemiBold,
  Manrope_700Bold, JetBrainsMono_500Medium })` and the `expo-font` plugin.
- Typesetting rules carried over from §1.2: sentence case, no ALL CAPS, tracking −1 % to −2 % on display, never positive.
- The Coingecko attribution line may use our own font: their guide says to write the line «in our own font» and only
  *recommends* Inter.

Runner-ups, shown in the «Tipografía» strip at the top of the mock-up:
- **Sora + Plus Jakarta Sans + IBM Plex Mono**: softer, but Sora is wide, so long titles cut sooner at 390 px.
- **Bricolage Grotesque + Geist + Geist Mono**: the most original, but too playful for a safety app, and Geist looks
  close to Inter.

All are OFL 1.1, with `ofl/<name>/OFL.txt` in google/fonts, and have `@expo-google-fonts/*` packages (PROVEN on npm today).

### 8.3 Icons
- **Set:** Phosphor Icons, **MIT** (PROVEN: `@phosphor-icons/core` 2.1.1 licence on npm; LICENSE of phosphor-icons/react-native).
- **App package:** `phosphor-react-native` (3.0.6 on npm, MIT, PROVEN). It needs `react-native-svg`.
- **Weights:**
  - `duotone` for the six area icons: ShieldCheck (Reglas), UserCircle (Creador), ChartPieSlice (Quién lo tiene),
    Drop (Mercado), Pulse (Actividad), ClockCounterClockwise (Historia);
  - `regular` everywhere else: MagnifyingGlass, QrCode, Eye, Bell, SlidersHorizontal, Wallet, GearSix, CaretLeft, Info,
    ArrowSquareOut, Copy, ArrowDown, Key, CloudSlash, TrendUp, Check;
  - `fill` for Heart (the health header).
- The mock-up uses the Phosphor SVG paths unaltered, as inline symbols. Emoji-like glyphs (▲, ✓) were replaced by
  TrendUp and Check.
- **Verdict marks** (always mark + word, never colour alone). Each glyph is cut out of its shape:
  - OK = Phosphor CheckCircle fill, `#22C55E`;
  - Vigilar = Phosphor Warning fill (rounded triangle), `#EAB308`;
  - Salir = our rounded octagon with an ✕, `#F87171`;
  - Sin datos = our rounded square with a ?, `#7D96B5`.
  The octagon and the square are drawn by us in Phosphor's style (round joins), because Phosphor has no «✕ in an
  octagon». The red mark moved from `#EF4444` to `#F87171`; the red bars stay `#EF4444`.
- **Tint rule for area icons:**
  - a **32 dp circle** filled with the area's verdict colour at **16 % opacity**;
  - the 19 dp duotone icon inside it in the same verdict colour (red uses `#F87171`, grey uses `#7D96B5`);
  - the circle sits left of the row and spans its lines, so rows do not grow.
  The icon colour therefore repeats the verdict, and the chip still carries the mark and the word.
- **Chips:** rounded pills (radius 999), verdict colour at **14 %** fill, text and mark in the verdict colour, 12 sp
  bold. On `surface` (`#1B232D`) the grey chip text is `#8EA3BE`, because `#7D96B5` there is only 4.20:1. The «ejemplo»
  tag and the trade tags (Compró/Vendió) are pills too.

### 8.4 Token images
- **Source:** every token avatar shows the token's **original image**: the exact `imagen` URL our server returns from
  `GET /api/buscar?q=…&lang=es` or `POST /api/proyecto`.
- **Hosts:** today those URLs are `coin-images.coingecko.com` or `assets.geckoterminal.com`. They are Coingecko data, so
  the block's attribution line covers them.
- **Never** take an image from the token's own metadata URI, and never from any URL the server did not send.
- **Display:** round crop (`object-fit: cover`), never recoloured, filtered or outlined. The generic «S» network badge
  stays bottom-right, following the §5.5 sizes (28 dp avatar → 11 dp badge).
- **Exception: the SOL avatar.** Its original image *is* the Solana mark, so it gets **no** badge; we put nothing next to
  the Solana mark (§2.3).
- **Fallback** (no `imagen`, or the load fails via `onError`):
  - the symbol's first 2–3 letters (or «+20» for a group);
  - in Manrope 700, `#BECBDA`;
  - on a `#212D3B` circle with a 1 dp `#384A61` ring;
  - the badge stays.
  The avatar's accessibility label stays «{token}, red Solana» (SOL: no network part).
- **Checked today:** all 18 images in the mock-up loaded (JUP, BONK, Let's BONK, SAVIOUR, SOL, GROK, USDC, POPCAT).
  GROK and POPCAT come from `assets.geckoterminal.com`.

### 8.5 Contrast of the changed pairs (WCAG 2 formula, computed today; tints blended onto their real background)
| Pair | Ratio | Result |
|---|---|---|
| ok `#22C55E` text on 14 % chip over bg / surface (`#102B21` / `#1C3A34`) | 6.63 / 5.41 | AA |
| vigilar `#EAB308` on 14 % chip over bg / surface (`#2C2915` / `#383728`) | 7.63 / 6.27 | AAA / AA |
| salir `#F87171` on 14 % chip over bg / surface (`#2E1F24` / `#3A2E37`) | 5.68 / 4.67 | AA |
| salir `#F87171` chip on the red alert box (`#3A2226`) | 5.28 | AA |
| sin datos `#7D96B5` on 14 % chip over bg (`#1D242D`) | 5.14 | AA |
| sin datos `#7D96B5` on 14 % chip over surface (`#293340`) | 4.20 | large/UI only, so use `#8EA3BE` text there |
| area icon ok / vigilar / salir / gris on its 16 % circle over bg | 6.35 / 7.32 / 5.48 / 4.96 | ≥ 3:1 for UI (all also pass AA) |
| area icon salir `#F87171` on its circle over the red alert box (`#3E2428`) | 5.10 | ≥ 3:1 UI |
| salir mark `#F87171` on bg `#0D1217` (was `#EF4444`, 5.00) | 6.80 | AA |
| fallback initials `#BECBDA` on `#212D3B` | 8.48 | AAA |
| trend-up icon + % `#4BCC00` on bg | 8.90 | AAA (unchanged colour, new icon) |
| «ejemplo» pill `#0D1217` on `#BECBDA` | 11.42 | AAA |

Not changed: the fonts do not change any colour pair, and the earlier rows of §5.8 still hold. Brand rules still hold:
no Coingecko × Solana lockup, no recoloured logos, and the «S» badge is ours, not the Solana mark.

---

## 9. Tema claro (propuesta 2026-12-07)

Owner's words: «no es muy similar a jupiter? no es mejor usar blanco como el blanco de la página del hackatón de coingecko
con la branding de coingecko pero el mismo diseño que estás usando? no me gustaría copiar aunque no está mal así, o negro?».
Mock-up: `docs/maqueta-clara.html` (same 7 phones, states strip, data, token images, fonts and icons as `maqueta.html` v3,
which is unchanged). **Proposal only**: the owner chooses dark or light. It refines the §5.2 light table (paper background
instead of pure white, and a darker `muted` so it also passes AA on the paper).

### 9.1 Why light (sources read today, 2026-12-07)
- **Jupiter = dark + lime.** jup.ag HTML: `theme-color #090d10`; `/assets/globals-*.css`: `--background-rgb: 9 13 16`,
  `--primary: oklch(89.37% .1678 134.31)` (a lime), CTA button `#acf47d` with `#0B1117` text. (PROVEN)
  Our dark theme + Gecko Green lands close to that; on paper it does not.
- **Phantom = purple.** phantom.com `/_web_platform_assets/phantom-ui-*.css`: the most used colour is lavender `#ab9ff2`
  (476 times), with dark surfaces `#1c1c1c`. (PROVEN for the CSS; that the wallet app itself is this dark is SUSPECTED.)
  In Semáforo purple only marks «tu billetera firma», so it reads as an action, not as Phantom's brand.
- **Coingecko = light.** Moon Light `#FFFFFF` is the «primary background color used primarily in our interface» (§1.1),
  and the hackathon page uses `#F7F7F7` paper with a `#F1EEEA` 2 px grid every 60 px, faded out (PROVEN, page source).
- **Not copied:** our grid is 1 px every 22 px in `#E6EAE1`, only on the Inicio hero, faded under the search; the glossy
  lime↔purple touch is a soft radial glow plus our own two glossy lamps (§5.9), never the cubes, their artwork or text.

### 9.2 Light tokens
| Token | Hex | Use |
|---|---|---|
| `bg` | `#F8F9F5` | phone background (paper); faint grid `#E6EAE1` on Inicio only |
| `surface` | `#FFFFFF` | cards, tab bar, sheet; 1 px `#E2E8F0` hairline + shadow `0 1px 2px / 0 3px 12px rgba(13,18,23,.05)` |
| `surface-2` | `#EFF2F5` | bar tracks, avatar fallback, pressed |
| `border-strong` | `#7A8699` | inputs, dashed notes, ghost buttons, grey data bars (needs 3:1) |
| `divider` | `#EBEFF3` | row separators (decorative) |
| `text` / `text-2` / `muted` | `#0D1217` / `#334155` / `#56657A` | text levels |
| Gecko Green | `#4BCC00` | **fill** with `#0D1217` text (Seguir, Reintentar), or thin accent line (tab bar, button ring, slider, link underline) |
| Gecko text | `#19412D` (Forest) | green text: links, «Vigilar» label, 24 h up, active tab, search field border |
| Gecko wash | `rgba(75,204,0,.14)` | data-button and selected-profile fill |
| Solana sign | `#9945FF → #8752F3` fill, white text, official-gradient ring | unchanged |
| Purple text | `#8A3BF0` | «Tu billetera firma…» note, key/wallet icons in the sell sheet (`#9945FF` is only 4.23 on the paper) |
| Verdict OK / Vigilar / Salir / Sin datos | `#15803D` / `#A16207` / `#B91C1C` / `#5E6B7D` | marks, bars, area icons, verdict word on cards |
| Chip label «ink» | `#166534` / `#854D0E` / `#B91C1C` / `#4B5768` | word inside verdict chips (12 % tint); area circles use 14 % |
| «ejemplo» pill | `#334155` on `#E4E8EE` | |

Network badge: the «S» stays on its dark `#0D1217` disc in both themes (§5.5), ring gap in the surface colour.

### 9.3 Contrast of every light pair (WCAG 2 formula, computed today; tints blended onto their real background)
| Pair | Ratio | Result |
|---|---|---|
| text `#0D1217` on bg / card / surface-2 | 17.80 / 18.82 / 16.75 | AAA |
| text-2 `#334155` on bg / card / surface-2 | 9.79 / 10.35 / 9.22 | AAA |
| muted `#56657A` on bg / card / surface-2 | 5.61 / 5.94 / 5.28 | AA |
| muted on «ejemplo» pill `#E4E8EE`; `#334155` on that pill | 4.83; 8.42 | AA; AAA |
| Forest `#19412D` on bg / card / surface-2 | 10.82 / 11.44 / 10.18 | AAA |
| Forest on Gecko wash over bg / card (`#E0F3D3` / `#E6F8DB`) | 9.77 / 10.25 | AAA |
| `#0D1217` on Gecko Green fill | 8.90 | AAA |
| white on `#9945FF` / `#8752F3` (sign button) | 4.52 / 4.63 | AA |
| purple text `#8A3BF0` on bg / card | 5.01 / 5.30 | AA |
| verdict `#15803D` / `#A16207` / `#B91C1C` / `#5E6B7D` on card | 5.02 / 4.92 / 6.47 / 5.42 | AA (verdict word on the health card, «Salir» in the push) |
| same on bg | 4.74 / 4.66 / 6.12 / 5.12 | AA |
| same bars on the `#EFF2F5` track | 4.46 / 4.38 / 5.76 / 4.82 | ≥ 3:1 (non-text) |
| chip ink on 12 % tint over bg: ok `#166534`/`#DDEADF`, vig `#854D0E`/`#EEE7D8`, sal `#B91C1C`/`#F0DEDB`, gris `#4B5768`/`#E6E8E7` | 5.74 / 5.56 / 4.98 / 5.96 | AA |
| same over card (`#E3F0E8` / `#F4ECE1` / `#F7E4E4` / `#ECEDEF`) | 6.08 / 5.85 / 5.29 / 6.26 | AA |
| verdict marks inside chips (bg tints) | 4.04 / 4.00 / 4.98 / 4.40 | ≥ 3:1 (non-text) |
| area icons on 14 % circles over bg | 3.94 / 3.90 / 4.83 / 4.27 | ≥ 3:1 (non-text) |
| red alert box (5 % red wash `#F5EEEA`): text / text-2 / muted / Forest | 16.40 / 9.02 / 5.17 / 9.97 | AA–AAA |
| «Salir» chip on its tint over the red wash (`#EED5D1`); its icon circle (`#EDD1CD`) | 4.64; 4.50 | AA; ≥ 3:1 |
| «Vendió» tag `#0D1217` on `#E2E8F0`; fallback initials `#334155` on `#EFF2F5` | 15.26; 9.22 | AAA |
| border-strong `#7A8699` on bg / card / surface-2 | 3.49 / 3.69 / 3.28 | ≥ 3:1 (inputs, grey data bars) |

**Exceptions and their fixes**
1. Verdict colours as small text on their own 12 % tint fail (4.00–4.40). Fix: the chip word uses the deeper «ink» shade
   (rows above); the colour itself stays on the mark, bar and icon.
2. Gecko Green `#4BCC00` as a line on light is 2.00 (bg) / 2.11 (card) / 1.88 (surface-2). Fix: it is **decorative only**
   (data-button ring, active-tab bar, slider fill, link underline); the label in Forest (≥ 9.77) carries the meaning, and the
   search field border, which must reach 3:1, is Forest `#19412D` (10.82) with a soft green focus glow.
3. `#9945FF` as small text on the paper is 4.23. Fix: purple text uses `#8A3BF0` (5.01); `#9945FF` stays a fill.
4. Verdict colours on `#EFF2F5` (4.38–4.46) are used only as bars there, never as text.

Colour-blind check unchanged: verdict OK `#15803D` vs Forest `#19412D` is 2.28 and vs Gecko Green 2.37, so lightness alone
already separates them on light; form (filled mark + word vs text/line) still does the main work (§5.3).

---

## 10. Aurora y colores vivos (decisión del dueño 2026-12-07)

Owner's words: «me encantó ese efecto cuadriculado blanco pero tiene los colores de solana a un lado como una sombra y de
coingecko en otra, uffffff brutal, quiero ese efecto en toda la app no solo arriba de la primera, parece que lo hiciste por
error pero gran hallazgo, también los colores son super opacos, más vivos que estén en armonía con el fondo blanco, si
puedes crear ese efecto en el modo oscuro sería super brutal, si se puede elegir entre ambos y el blanco por defecto claro
aplícalo … quiero ese efecto en todos lados».

Mock-up: `docs/maqueta.html` **v4 = final**. It shows the «Tema» card first, then the 7 phones + states in **light (default)**,
then the same 7 + states in **dark**. `docs/maqueta-clara.html` stays as the earlier proposal. This section replaces the
§9.2 verdict, tint and mark values; the §9.2 text, surface and brand values still hold unless a row below changes them.

**Where it came from (PROVEN, read in `maqueta-clara.html` `.tel.hero`).** The hero was 5 stacked backgrounds:
- a lime glow `radial-gradient(180px 120px at 8% 2%, rgba(166,239,95,.42), transparent 70%)`;
- a purple glow `radial-gradient(200px 130px at 96% 4%, rgba(153,69,255,.16), transparent 70%)`;
- a paper veil that hid the grid below 210 px;
- a 22 px grid of 1 px `#E6EAE1` lines, on `#F8F9F5`.

v4 keeps the grid colour (Forest `#19412D` at 8 % on the paper gives the same `#E6EAE1`). It drops the veil, so the grid
covers the whole screen. It makes both glows larger and more vivid, and adds a cian tail to the purple and a third cian
glow at the bottom.

### 10.1 The Aurora recipe (exact values)
Layers, top to bottom: green glow, Solana glow, cian glow, grid (horizontal + vertical), `fondo`.

| Layer | Light (default) | Dark |
|---|---|---|
| `fondo` | `#F8F9F5` | `#0D1217` |
| grid | 1 px lines every **22 px**, `rgba(25,65,45,.08)` (Forest 8 %), whole screen | 1 px every 22 px, `rgba(255,255,255,.045)` |
| `aurora.verde` (Coingecko), anchored **top-left** | ellipse **270 × 200 px** at `6% 0%`: `rgba(75,204,0,.40)` → `rgba(110,231,183,.14)` at 45 % → transparent at 72 % | same shape: `rgba(94,234,40,.32)` (`#5EEA28`) → `rgba(110,231,183,.08)` → transparent |
| `aurora.morado` (Solana purple → cian), anchored **top-right** | ellipse **290 × 210 px** at `96% 2%`: `rgba(153,69,255,.30)` → `rgba(20,241,149,.12)` at 48 % → transparent at 74 % | `rgba(168,85,247,.30)` (`#A855F7`) → `rgba(20,241,149,.08)` → transparent |
| `aurora.cian`, bottom-centre, very soft | ellipse **340 × 190 px** at `50% 104%`: `rgba(20,241,149,.14)` → transparent at 70 % | `rgba(20,241,149,.10)` |

**Per-screen variation** (same values, glow anchors move a little; nothing animates):

| Screen | Green at | Solana at | Cian at |
|---|---|---|---|
| 1 Inicio | 6% 0% | 96% 3% | 50% 104% |
| 2 Proyecto | 0% 7% (250×210) | 100% 0% | 28% 102% |
| 3 Carteras del proyecto | 12% 1% | 90% 9% (260×200) | 72% 104% |
| 4 Cartera | 3% 12% (240×220) | 98% 4% | 40% 106% |
| 5 Mis reglas | 9% 4% | 94% 0% (310×200) | 62% 103% |
| 6 Aviso | 2% 2% | 100% 10% (270×230) | 50% 100% |
| 7 Vender | 10% 0% | 92% 5% | 35% 70% (300×220) |

The state screens are 300 px tall and use the smaller ellipses 210–240 × 140–160 px.

**Glass cards.** Cards sit on the Aurora:
- **fill:** light `tarjeta = rgba(255,255,255,.86)`; dark `rgba(27,35,45,.82)`;
- **blur:** `backdrop-filter: blur(10px) saturate(1.25)` in the mock-up;
- **covers:** cards, the search field, the tab bar, chips and pills;
- **not glass:** the bottom sheet stays solid (`#FFFFFF` / `#1B232D`), because it sits over a dimmer.

**Legibility rule (from the worst-case numbers in §10.4):**
- Only `texto` and `texto2` may sit directly on a glow core. In practice that is the status bar, the app bar title and
  the section titles.
- `mut`, verdict inks and purple text go on glass, or where the glow has faded to ≤ 18 % (light) / ≤ 16 % (dark). The 7
  screens follow this rule; check it when adding a screen.

### 10.2 Vivid palette tokens (semantic)
**Fill vs ink.**
- *Fills* are bars, chip tints, icon circles, glows and button gradients. They are **decorative**: the % number, the
  verdict word and the shape carry the information, so a fill may be vivid and below 3:1. (For example, the yellow bar on
  its track is 1.35:1.)
- *Inks* are text and must pass AA.
- *Marks* are the shape icon inside chips and the area icons. They must reach 3:1.

| Token | Light | Dark | Use |
|---|---|---|---|
| `fondo` | `#F8F9F5` + Aurora | `#0D1217` + Aurora | every screen |
| `tarjeta` | `rgba(255,255,255,.86)` (solid `#FFFFFF`) | `rgba(27,35,45,.82)` (solid `#1B232D`) | cards, tab bar, search, chips |
| `tarjeta2` | `#EEF1F4` | `#212D3B` | bar tracks, pressed |
| `texto` / `texto2` / `mut` | `#0D1217` / `#334155` / `#56657A` | `#DFE5EC` / `#BECBDA` / `#8EA3BE` | text levels |
| `dato` (Coingecko) fill / ink | `#4BCC00` fill (dark `#0D1217` text on it); wash `rgba(75,204,0,.16)`; ink Forest `#19412D` | `#4BCC00` fill and ink; wash `rgba(75,204,0,.16)` | non-signing actions, links, active tab |
| `dato` accent (glows/lines only) | `#6EE7B7` mint, `#14F195` in the hairline | same | never text |
| `firma` (Solana) ink | `#8A3BF0` | `#B794FF` | «Tu billetera firma…», sheet icons |
| `firmaGradiente` | fill `linear-gradient(100deg,#7C3AED 0%,#9945FF 55%,#8752F3 100%)`; ring = official gradient `#9945FF→…→#19FB9B`; glow `0 8px 22px -6px rgba(153,69,255,.60), 0 6px 20px -10px rgba(20,241,149,.70)`; top sheen `inset 0 1px 0 rgba(255,255,255,.28)` | same fill/ring; glow alphas .70 / .55 | Guardar mis reglas, Vender, Firmar y vender (white text) |
| hairline under the title | `#4BCC00 → #14F195 38% → #43B4CA 62% → #9945FF`, 2 px, full opacity | same | every screen |
| `aurora.verde` / `aurora.morado` / `aurora.cian` | `#4BCC00` .40 / `#9945FF` .30 → `#14F195` .12 / `#14F195` .14 | `#5EEA28` .32 / `#A855F7` .30 → `#14F195` .08 / `#14F195` .10 | §10.1 |
| `veredicto.ok` | fill `#22C55E` · ink `#15803D` · chip ink `#166534` on `rgba(34,197,94,.16)` · mark `#16923F` | fill `#22C55E` · ink/chip/mark `#4ADE80` on `rgba(34,197,94,.18)` | |
| `veredicto.vigilar` | fill `#FACC15` · ink `#A16207` · chip ink `#854D0E` on `rgba(250,204,21,.30)` · mark `#C25E05` | fill `#FACC15` · ink/chip/mark `#FACC15` on `rgba(250,204,21,.16)` | |
| `veredicto.salir` | fill `#EF4444` · ink `#B91C1C` · chip ink `#B91C1C` on `rgba(239,68,68,.13)` · mark `#DC2626` | fill `#EF4444` · ink/chip/mark `#F87171` on `rgba(239,68,68,.18)` | |
| `veredicto.sinDatos` | fill `#94A3B8` · ink `#5E6B7D` · chip ink `#4B5768` on `rgba(100,116,139,.13)` · mark `#64748B` | fill `#7D96B5` · ink/chip/mark `#8EA3BE` on `rgba(125,150,181,.16)` | grey data bars (holders, balances) also use this fill |
| area icon circles | tints .18 / .34 / .15 / .15 with the mark colour | tints .20 / .18 / .20 / .18 with the mark colour | |

Light text inks to remember: `#0D1217`, `#334155`, `#56657A`, Forest `#19412D`, `#8A3BF0`, `#15803D`, `#A16207`, `#B91C1C`,
`#5E6B7D`, plus chip inks `#166534`, `#854D0E`, `#4B5768`. The vivid `#22C55E`, `#FACC15`, `#EF4444`, `#4BCC00`, `#9945FF` and
`#14F195` are **never** text on light.

### 10.3 Theme switch
- **Where:** Ajustes → Tema, with **Claro (por defecto)** and **Oscuro**. The app opens in light.
- **What changes:** only the tokens above. Meanings, fonts, icons and layout stay the same.
- **How to store it:** keep the choice on the device (AsyncStorage), with no account and no wallet. A third «Igual que el
  teléfono» option (`useColorScheme`) is possible later; it is not decided.

### 10.4 Contrast of every text pair (WCAG 2 formula, computed today; glass card = 86 % / 82 % card blended over bg, over the green core and over the purple core)
| Pair | Ratio (bg / over green / over purple) | Result |
|---|---|---|
| L `texto` `#0D1217` on glass card | 18.66 / 17.95 / 17.74 | AAA |
| L `texto2` `#334155` on glass card | 10.27 / 9.88 / 9.76 | AAA |
| L `mut` `#56657A` on glass card | 5.88 / 5.66 / 5.60 | AA |
| L Forest `#19412D` on glass card | 11.35 / 10.91 / 10.79 | AAA |
| L firma ink `#8A3BF0` on glass card | 5.25 / 5.05 / 4.99 | AA |
| L verdict inks `#15803D` / `#A16207` / `#B91C1C` / `#5E6B7D` on glass card (worst) | 4.73 / 4.64 / 6.10 / 5.11 | AA |
| L chip ok `#166534` on its tint (bg / card / card on green) | 5.94 / 6.18 / 5.96 | AA |
| L chip vigilar `#854D0E` on its tint | 5.73 / 5.94 / 5.79 | AA |
| L chip salir `#B91C1C` on its tint | 5.17 / 5.42 / 5.21 | AA |
| L chip sin datos `#4B5768` on its tint | 5.95 / 6.20 / 5.97 | AA |
| L marks `#16923F` / `#C25E05` / `#DC2626` / `#64748B` on their chip tints (worst) | 3.29 / 3.55 / 3.86 / 3.86 | ≥ 3:1 (non-text) |
| L «Salir» chip on the red alert wash | 5.01 | AA |
| L `#0D1217` on Gecko fill `#4BCC00`; Forest on Gecko wash | 8.90; 10.00 | AAA |
| white on the firma gradient stops `#7C3AED` / `#9945FF` / `#8752F3` | 5.70 / 4.52 / 4.63 | AA |
| L straight on a glow core: `texto` / `texto2` | 11.83 / 6.51 | AA (allowed) |
| L straight on a glow core: `mut` / verdict inks / firma ink | 3.73 / 3.10–4.07 / 3.33 | **not allowed**, so put them on glass (rule in §10.1); `mut` is ≥ 4.67 where the green is ≤ 25 % and ≥ 4.78 where the purple is ≤ 12 % |
| D `texto` / `texto2` / `mut` on glass card | 11.71–12.96 / 9.01–9.98 / 5.75–6.37 | AAA / AAA / AA |
| D `dato` `#4BCC00` / firma `#B794FF` on glass card (worst) | 7.03 / 6.15 | AAA / AA |
| D verdict inks `#4ADE80` / `#FACC15` / `#F87171` on glass card (worst) | 8.52 / 9.70 / 5.37 | AA–AAA |
| D chips ok / vigilar / salir / sin datos on tint (bg / card) | 8.00 / 6.77 · 8.70 / 7.35 · 5.69 / 4.97 · 5.85 / 4.97 | AA |
| D «Salir» chip on the red alert wash | 4.51 | AA |
| D straight on the green core: `texto` / `texto2` / `mut` | 6.71 / 5.17 / 3.30 | AA / AA / **not allowed** (≥ 5.19 where green ≤ 16 %) |
| vivid bars on their track (L `#EEF1F4`): ok / vigilar / salir | 2.01 / 1.35 / 3.32 | decorative: the % and the word carry the meaning |

The trend-up arrows, the «ejemplo» pill (`#334155` on `#E4E8EE`; dark `#0D1217` on `#BECBDA`, 11.42) and the tags keep their
§9.3 values.

### 10.5 How to build it in React Native (Expo)
- **`AuroraFondo` component.** An absolute-fill background (`StyleSheet.absoluteFill`, `pointerEvents="none"`) placed
  first in every screen container. It is wrapped in `React.memo`. Its props are `tema` ('claro' | 'oscuro') and `variante`
  (1–7), which picks the §10.1 anchors.
- **Drawing it.** Use `react-native-svg` (already needed by `phosphor-react-native`):
  - one `<Svg width="100%" height="100%">`;
  - in `<Defs>`, a `<Pattern id="rejilla" width={22} height={22} patternUnits="userSpaceOnUse">` with two 1 px `<Rect>`s
    (top and left edge) filled with the grid colour;
  - also in `<Defs>`, three `<RadialGradient>`s (`verde`, `morado`, `cian`) with the stops of §10.1 (`stopOpacity` for the
    alphas);
  - then `<Rect fill="url(#rejilla)" … />` and three `<Ellipse cx cy rx ry fill="url(#…)"/>`, with `cx/cy` = anchor % ×
    the screen size and `rx/ry` = half the ellipse size.
  - Gradient ids must be unique per instance (`useId`), or two mounted screens can share them on Android.
- **No animation.** Do not animate per frame. The background renders once per screen and theme; with `memo` it does not
  re-render while lists scroll.
- **Gradients.** `expo-linear-gradient` cannot draw radial gradients, so use it only for the firma button fill and the
  hairline. The official-gradient ring can be a `LinearGradient` wrapper with 1.5 dp padding around the button.
- **Glass.** Use a semi-opaque fill only (`tarjeta` rgba), which is cheap. `expo-blur` `BlurView` is optional, for the tab
  bar alone: blur on many list cards costs frames on mid-range Android (SUSPECTED for the Seeker; measure before adding).
  §10.4 contrast is computed **without** blur, so it holds either way.
- **Shadows.** The firma glow is an iOS `shadowColor`; Android `elevation` cannot tint. On Android, draw a blurred purple
  `Ellipse` (or `@shopify/react-native-skia`) under the button, or accept a plain elevation there.
- **Tokens.** Put §10.2 in one `tema.ts` (`claro` and `oscuro` objects with the same keys) and read it through a
  `TemaContext`. Never hard-code hex values in screens.

### 10.6 Brand rules (unchanged, checked in v4)
- The glows are **colours**, not logos.
- There is no Coingecko × Solana logo lockup anywhere, and no recoloured logo.
- The «S» on avatars is our generic badge (dark disc + official-gradient ring, §5.5). It is not the Solana mark, and the
  SOL avatar has no badge.
- The Aurora uses no Coingecko cubes, no artwork and no hackathon art. Its grid differs from the event's (1 px / 22 px vs
  2 px / 60 px, §9.1).

### 10.7 Full-height Aurora and tab bar A «Brillo por significado» (owner's choice, 2026-12-07)
The owner said «faltó toda la app hasta abajo, exactamente antes de los botones, los colores boreales», then chose bar A
(«a me encanta a»). The mock-up is `docs/maqueta-pestanas.html`; the app code is `app/src/features/shell/ui/shell-ui-aurora.tsx`
and `shell-ui-tab-bar.tsx`.

| Token (`--color-…`) | Light | Dark | Use |
|---|---|---|---|
| `aurora-banda-verde` | rgba(75,204,0,.18) | rgba(94,234,40,.17) | left LINEAR band, 118 px wide, same strength from the top down to the tab bar (strong part 44 px) |
| `aurora-banda-cian` | rgba(67,180,202,.12) | rgba(67,180,202,.13) | right linear band (the purple top glow sits over it, so the right edge reads purple → cyan) |
| `aurora-esquina-verde` | rgba(75,204,0,.22) | rgba(94,234,40,.24) | bloom 170 × 150 px centred on the LEFT edge, right at the top of the tab bar |
| `aurora-esquina-cian` | rgba(67,180,202,.14) | rgba(67,180,202,.20) | the same bloom on the RIGHT edge |
| `barra-vidrio` | rgba(255,255,255,.72) | rgba(27,35,45,.70) | tab bar glass, so the Aurora shows through |

- «Right before the buttons» means y = screen height − 64 px (2 px fusion line + 62 px bar) − the system's bottom inset,
  measured with `onLayout`, not guessed.
- Tab bar A: a 2 px fusion line on top (#4BCC00 → #14F195 → #43B4CA → #9945FF). Inactive icons are Phosphor regular in
  texto2. Only the ACTIVE tab gets a fill icon in a soft pill, with a glow in the colour of its meaning:
  - Buscar and Vigilancias: Gecko green (data, no signing).
  - Mis reglas: Solana purple (signing happens there).
  - Carteras: cyan; the cyan ink is #0B7285 in light and #5CCFE3 in dark.
  - Ajustes: neutral.
- Contrast: band alphas stay at or below the caps the mock-up checked (light green .18, cyan .12–.14; dark .17). Muted text
  over a band still passes AA (4.79 light, 5.49 dark, computed 2026-12-07). Text never sits on a bloom's centre, because the
  blooms are behind the tab bar's edge corners.
- Fallback if a mid-range Android renders the glow badly: bar C, which is the same glass and line but drops the glow.
