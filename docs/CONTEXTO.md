# CONTEXTO — Semáforo de proyectos (estado ACTUAL; se reemplaza, no se apila)

> Regla de este archivo: aquí vive SOLO lo que es verdad hoy. Al cerrar una sesión se REEMPLAZA cada sección; lo que
> dejó de ser actual se mueve a `docs/historia/`. Tope: 12 KB (aviso) / 24 KB (error) en `proyecto.mjs --check`.

## 1. Qué es
- App Android nativa (plantilla oficial Solana Mobile `expo-kit-wallet`). Le pone a cualquier token de Solana 6 barras
  de vida (0–100 con su %, color y explicación) con datos de la API de Coingecko. El veredicto lo da TU agente con TUS
  reglas. Además muestra las carteras del proyecto (el creador y los 5 mayores dueños), vigilancias con avisos y venta
  con un toque que firmas tú (Jupiter). Hackatón Solana Mobile × Coingecko, track Long Tail / Seeker; se entrega el
  15 dic 2026 23:59 UTC.
- Todo es gratis y en mainnet. Se abre directo en el buscador: no hace falta billetera para buscar, ver, vigilar ni
  poner reglas. La billetera solo firma: el Memo de «guardar mis reglas en Solana» y la venta.
- Código: `app/` (Android), `web/` (Next.js: landing + API que guarda la llave), `docs/` (marca, contrato, maquetas).

## 2. Estado hoy (fecha: 2026-12-07)
- **Servidor y landing EN VIVO:** https://semaforo-solana.vercel.app (Vercel, proyecto `semaforo-solana`, desplegado con
  el dueño presente). PROVEN en vivo: `/api/proyecto` de JUP da `areas[].puntos`, `salud` 69 (amarillo, dentro de su
  banda) y `carteras.mayores` = 5; `/api/pro/*` responde 404. La landing abre en blanco con la Aurora y tiene el botón
  para pasar a oscuro.
- **App (main, GitHub privado `PangaPangaDKF/semaforo-solana`):**
  - Blanco por defecto; oscuro o «sistema» en Ajustes.
  - La Aurora en cada pantalla: bandas lineales hasta justo antes de la barra, con un brillo en cada esquina.
  - Barra de pestañas A «Brillo por significado».
  - Fuentes Space Grotesk, Manrope y JetBrains Mono; íconos Phosphor; imagen original de cada token.
  - Todo esto está en `docs/MARCA.md` §8–§10.7.
- **APK:**
  - v1 y v2 se instalaban en el teléfono del dueño y se cerraban al abrir. El teléfono es un Lifephone WORLD:
    Android 15 Go, SDK 35, Unisoc SC9863A, PowerVR GE8322, 4 GB, 64 bits.
  - Causa (PROVEN con el informe de errores del teléfono y con `dexdump`): R8 borró
    `androidx.work.impl.WorkDatabase_Impl.<init>`, y WorkManager lo crea por reflexión antes de todo JS (L-156 de la
    forja).
  - Arreglo en main:
    - `app/plugins/with-android-keep-rules.js` (389bd65).
    - El atrapador nativo `app/plugins/with-crash-catcher.js`, que corre en `attachBaseContext` y muestra la falla en
      la siguiente apertura con un botón «Compartir» (22f6387).
  - APK v3 abría, pero 4 de 5 pestañas salían vacías (solo el fondo; Ajustes sí se veía). Causa: Uniwind ignora
    `className` en SafeAreaView de react-native-safe-area-context, el contenedor medía 0 de alto (L-157). Arreglo:
    `style={{ flex: 1 }}` + `app/tests/uniwind-classname.test.mjs`.
  - **APK v4** (main 9f62ee7, con ese arreglo): `C:\Users\Public\Semaforo\semaforo-v4.apk`, apk-arranque 0 y
    apk-no-secrets 0.
  - **APK v5** (main 8c9c270: app v5 + servidor v5 en el código): `C:\Users\Public\Semaforo\semaforo-v5.apk`,
    tsc 0, lint 0, apk-arranque 0, apk-no-secrets 0. Falta que el dueño lo pruebe en el teléfono. Habla con el
    servidor publicado (v4): las partes v5 se ven después de publicar el servidor v5 con el dueño.
  - **APK v7** (2026-12-11, main a7ec3ff: servidor v7 + UI v7): `C:\Users\Public\Semaforo\semaforo-v7.apk`,
    60297954 bytes. Gradle 22 min, prebuild sin cambios en archivos seguidos. apk-arranque 0, apk-no-secrets 0
    (COINGECKO_PRO_KEY), secret-census --block-unignored 0. Falta la prueba del dueño en el teléfono; habla con el
    servidor publicado (v4) hasta que se despliegue el v7 con el dueño.
    `sha256=24e1489f71ae782a60237385350d10008dc7a2bf116522c1346b4030f28926ce`
- **Unido a main y subido (privado), SIN publicar en Vercel** (eso va con el dueño):
  - Landing nueva (aa1a94f): menos texto, teléfonos 3D alternados por función, «Powered by Coingecko API», página de
    jueces con el endpoint de cada barra. Capturas en `C:\Users\Public\Semaforo\capturas\landing-v3b-*.png`.
  - App v5 (contrato v5, auditoría D): inicio con «Tendencias en Solana» o chips de ejemplo, chip «GT Score
    (GeckoTerminal)» como segunda opinión, «¿Qué mide?» por barra, etiqueta «vendiendo», atribución exacta. Cada bloque
    se oculta si el servidor no manda el campo (el servidor publicado sigue en v4).
  - Servidor v5 (`docs/CONTRATO_API.md` «v5», 8c9c270): segunda opinión GT Score, «¿Qué mide?» con fuentes,
    reportes de la comunidad, compradores/vendedores únicos, `vendiendo`, `atribucionOnchain`, `GET /api/tendencias`.
    Revisado por el director: web test/tsc, app test (perfiles iguales) y censo en 0.

- **Prueba del dueño 2026-12-08 (APK v5):** todas las pestañas con contenido. Pidió: logos de ejemplo, carteras sin
  «Sin datos», menos texto repetido (hecho en W14, 83ac064) y las funciones v6 (servidor hecho y probado en vivo,
  b7d6fb7; app v6 unida 594924c; APK v6 2026-12-08 11:00 en C:\Users\Public\Semaforo\semaforo-v6.apk, apk-no-secrets 0 y apk-arranque 0; el servidor publicado sigue en v4: los bloques v5/v6 aparecen cuando el dueño apruebe desplegar). **Decisiones del dueño:** idioma por defecto = el del
  teléfono (español); inglés después como opción secundaria. Fuentes y diseño SE QUEDAN como están por ahora; luego
  rediseño: le parecen «ai slop» los bordes planos y las divisiones, y el logo de semáforo + el nombre «muy común».
  Toda elección de gusto se muestra en capturas de la app real (L-162).

## 3. Cómo arrancar y cómo probar
- **Servidor:** `cd web && npm install && npm run dev`. La llave va solo en `web/.env.local` (ignorado) y en Vercel;
  nunca en el APK.
- **APK, sin ningún obrero vivo** (L-151):
  1. `cd app && CI=1 npx expo prebuild --platform android --clean --no-install`.
  2. `cd android && ./gradlew assembleRelease --no-daemon --max-workers=2 -PreactNativeArchitectures=arm64-v8a -Pkotlin.compiler.execution.strategy=in-process -Dorg.gradle.jvmargs="-Xmx1536m -XX:MaxMetaspaceSize=512m"`.
  - Toolchain: `JAVA_HOME=/mnt/wsl/trabajo/tools/jdk-17`, `ANDROID_HOME=/mnt/wsl/trabajo/tools/android-sdk`,
    `GRADLE_USER_HOME=/mnt/wsl/trabajo/tools/gradle-home`. Tarda unos 30 min.
- **Compuertas:**
  - `web`: typecheck, test, build.
  - `app`: tsc, lint:check, test, prebuild.
  - Desde la raíz: `secret-census . --block-unignored`.
  - Sobre el APK, cada una con exit 0:
    - `apk-no-secrets.mjs` (con la llave cargada solo en ese proceso).
    - `apk-arranque.mjs`.
- **Entrega al teléfono:** copia a `C:\Users\Public\Semaforo\semaforo-vN.apk`; el dueño lo pasa por Telegram/Drive.
  Si se cierra al abrir: informe de errores desde Opciones de desarrollador (skill solana-mobile-ship §9).

## 4. Siguiente paso
1. El dueño prueba el APK v4 (cada pestaña con contenido).
2. Servidor v5: revisar y unir; con el dueño presente, publicar en Vercel la landing nueva y el servidor v5.
3. APK v5 (app v5 + servidor v5 publicado), con las mismas dos compuertas.
4. README: 2–4 capturas reales del teléfono, enlace del APK y video de ≤ 3 min.
5. Ensayo del juez de punta a punta y una auditoría profunda con revisión de otro proveedor.
6. Con el dueño presente, al final: repo público + release del APK en GitHub, y entrega.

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
- La llave de Coingecko: solo en el entorno del servidor; nunca en `EXPO_PUBLIC_*`, el repo, un log o el chat.

## 7. Lo dicho hacia fuera
- Publicado: https://semaforo-solana.vercel.app (landing + API). El repo de GitHub sigue privado.
