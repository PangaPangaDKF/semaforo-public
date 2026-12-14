# CONTEXTO — Gecko Learn (antes Semáforo de proyectos) (estado ACTUAL; se reemplaza, no se apila)

> Regla de este archivo: aquí vive SOLO lo que es verdad hoy. Al cerrar una sesión se REEMPLAZA cada sección; lo que
> dejó de ser actual se mueve a `docs/historia/`. Tope: 12 KB (aviso) / 24 KB (error) en `proyecto.mjs --check`.

## 1. Qué es
- **Gecko Learn — The Solana Token Professor** (antes «Semáforo de proyectos»). App Android nativa (plantilla Solana
  Mobile `expo-kit-wallet`) que enseña a alguien que no sabe nada de Solana qué significa cada dato de un token. Revisa
  6 áreas (reglas, creador, dueños, mercado, actividad, vida) con datos de Coingecko y de la cadena, y las colorea con
  LAS REGLAS DEL USUARIO: verde = ninguna señal amarilla ni roja, amarillo = vigilar, rojo = peligro claro, gris = sin
  datos (nunca se pinta verde). Nunca es consejo financiero. Hackatón Solana Mobile × Coingecko, entrega el
  15 dic 2026 23:59 UTC.
- Gratis y en mainnet; se abre en el buscador sin billetera. La billetera solo firma el Memo de las reglas y la venta.
- Código: `app/` (Android), `web/` (Next.js: landing + API que guarda la llave), `docs/` (contrato, marca, spec).
  Spec de producto: `docs/GECKO_LEARN_SPEC.md`. Estado viejo: `docs/historia/`.

## 2. Estado hoy (fecha: 2026-12-14)
- **Servidor EN VIVO, contrato v10:** https://semaforo-solana.vercel.app (desplegado 2026-12-14 dentro del loop que
  el dueño ordenó). PROVEN en vivo: SOL 81 verde, JUP 68, BONK 69, ANSEM 68. Reglas nuevas de v10: pool joven sin
  operadores (< 30 días, ≥ 1 M USD, > 50 000 USD por operador) no cuenta como liquidez creíble; los reportes de
  pools sospechosos solo ponen amarillo si son 2 o más y `reportes × 200 ≥ operadores del día` del pool principal.
  «Mercado» mide el pool principal y lo dice; el GT Score ya no es razón de «Actividad». Una fecha de pool en el
  primer minuto del 2026-05-01 es el piso de GeckoTerminal: se muestra «más de N días» (L-211). Números en un solo
  formato (1,234) en inglés y español.
- **Carril `lane/ux-1212`** (worktree `semaforo-lane-ux`), unido a main por turno hasta 7888f63 (bac59fc); después:
  8ce4827 y 0a88737 (revisión v29), 8ad16d3 (revisión v30: L-210, L-211), b76a56b (capturas en la landing), 67da50a.
- **App:** marca de la imagen 123 (camaleón con cara por estado y 5 poses: investigador, profesor, vigía, firmante,
  asistente), ícono propio (ya no la «A» de Expo, L-208), ruta de aprendizaje en 3 niveles con 34 lecciones y quiz
  de 9 preguntas, el gecko del asistente en la fila del título de cada pestaña (nunca flota sobre el contenido),
  barra de salud = parte de áreas OK, español y oscuro.
- **APK:** en `C:\Users\Public\Semaforo\`: v24 y de v29 en adelante (4 compuertas en 0 cada una). v26-v28 se
  borraron: su tour atrapaba al usuario (L-209). Llave de firma debug igual en todos (SHA-256 FA:C6:17:45…3B:9C).
- **Emulador** (C:, AVD «gecko», Android 14 x86_64): `capturas/capturar.sh` toma unas 156 capturas por versión,
  SIEMPRE con el tour (L-209). Revisiones ciegas: `capturas/v29/HALLAZGOS.md` (7 P1) y `capturas/v30/HALLAZGOS.md`
  (3 P1); todos los P1 arreglados y probados.
- **Landing:** secciones «Conoce al camaleón» y «El Gecko te enseña», EN/ES, claro/oscuro, y «La app real» con 4
  capturas de la ronda v31 (`web/public/capturas/`, `CAPTURAS_APP`).

## 3. Cómo arrancar y cómo probar
- **Servidor:** `cd web && npm install && npm run dev`. La llave va solo en `web/.env.local` (ignorado) y en Vercel.
- **APK:** `cd app && npx expo prebuild --platform android --no-install` (siempre que cambien íconos o plugins,
  L-208), luego en `app/android`: `./gradlew :app:createBundleReleaseJsAndAssets --rerun assembleRelease --no-daemon
  --max-workers=2 -PreactNativeArchitectures=arm64-v8a -Pkotlin.compiler.execution.strategy=in-process` (el
  `--rerun` evita un bundle viejo, L-206). Toolchain en `/mnt/wsl/trabajo/tools/`.
- **Compuertas:** app (prettier, eslint, tsc, test), web (test, tsc), `secret-census --block-unignored` desde la raíz,
  y sobre el APK, cada una con exit 0: `apk-bundle-fresco`, `apk-no-secrets`, `apk-arranque`, `apk-icono`
  (skill `solana-mobile-ship/scripts/`).
- **Entrega al teléfono:** copia a `C:\Users\Public\Semaforo\gecko-learn-vNN.apk`.

## 4. Siguiente paso
1. APK más nueva: 4 compuertas y captura completa con el tour; arreglar lo que salga.
2. Unir `lane/ux-1212` a main por turno; preparar el export público (sin `docs/tickets` ni `docs/prompts`).
3. Con el dueño presente: publicar el repo público y la release del APK.
4. Entrega antes del 15 dic 23:59 UTC: repo público, release del APK, video ≤ 3 min.

## 5. Decisiones del dueño que siguen vigentes
- 2026-12-07: todo gratis, sin Pro ni suscripción, en mainnet («a mainnet sin pro… coloca todo gratis»).
- 2026-12-07: primero el buscador, sin billetera obligatoria; la billetera solo para firmar.
- 2026-12-07: barras de vida con % y una descripción debajo (concepto 3); carteras del proyecto en el servidor y la app.
- 2026-12-07: 50 % Coingecko / 50 % Solana, y cada color significa una acción: verde = datos, morado = firmas.
- 2026-12-07: blanco por defecto y oscuro opcional; la Aurora en toda la app y la landing, de arriba hasta justo antes
  de los botones; barra A («a me encanta a»).
- 2026-12-07: el repo de la landing se creó hoy, para que conste la fecha de inicio ante los jueces.
- 2026-12-07: vender con Jupiter y la billetera del usuario por MWA; nunca guardamos llaves.

## 6. No tocar
- Despliegues (Vercel), publicar el repo y la release del APK: solo con el dueño presente.
  (Hecho, no regla: el 2026-12-14 el dueño ordenó en su loop «actualizar el servidor»; los despliegues de ese día
  salieron de esa orden.)
- La llave de Coingecko: solo en el entorno del servidor; nunca en `EXPO_PUBLIC_*`, el repo, un log o el chat.

## 7. Lo dicho hacia fuera
- Publicado: https://semaforo-solana.vercel.app (landing + API, v10). Repo público de exportación:
  `semaforo-public` (sin docs/tickets, censo 0); el repo privado sigue privado.
