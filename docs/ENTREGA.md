# ENTREGA — lista para mandar Semáforo al hackatón (2026-12-11)

Hackatón «Long Tail: Seeker Mobile Apps with Coingecko Data». **Cierra el 15 dic 2026 a las 23:59 UTC.**
Fuente de la lista: `coingecko-estudio/notas/03-casos-y-recetas.md` §3.5, §3.6, §3.7 y «WHAT A SEEKER-TRACK JUDGE WILL
CHECK» (texto exacto del hackatón).

Estados: **hecho** = ya está en el código o en el repo · **falta-dueño** = lo haces tú (publicar, grabar, firmar,
llenar) · **falta** = trabajo pendiente nuestro.

## 1. Lo que hay que mandar (§3.7)

| Pide el hackatón | Estado | Detalle |
|---|---|---|
| «A public GitHub repo.» | falta-dueño | El repo `semaforo-solana` sigue privado. Paso 3. |
| «An installable APK, linked from the README (a GitHub release works).» | falta-dueño | El APK v7 está hecho y pasó sus compuertas. Falta el release en GitHub y poner su enlace en el README. Pasos 4 y 6. |
| «A demo video of up to 3 minutes (YouTube, Loom or X), viewable by anyone with the link, showing the wallet flow…» | falta-dueño | Paso 7. |
| README con pasos de instalación y `.env.example` sin llaves | hecho | `README.md` «Setup»; `web/.env.example` y `.env.example` solo tienen nombres. |
| Sección «How Coingecko API is used» | hecho | Endpoints, caché, atribución y llave solo en el servidor. |
| Sección «How Solana Mobile is used» | hecho | Plantilla, MWA (conectar y firmar Memo y venta), Seeker, sin llave en el APK. |
| 2 a 4 capturas o GIF | falta-dueño | Tienen que salir del teléfono real (L-162). Paso 2. |
| Lo construido desde el 1 dic (solo si el proyecto ya existía) | hecho | No aplica: el proyecto es nuevo (primer commit 2026-12-07) y el README lo dice. |
| «Coingecko API data attributed wherever it's shown.» | hecho | «Powered by Coingecko API» en cada pantalla con datos y en la landing. |
| Formulario de Superteam Earn | falta-dueño | Paso 8. |
| Publicar en X etiquetando @coingecko_api y @superteam | falta-dueño | Paso 9. |

## 2. Requisitos (§3.5)

| Requisito | Estado | Detalle |
|---|---|---|
| Plantilla oficial (`npx solana-mobile@latest create`) | hecho | `expo-kit-wallet`, commit 689c6e8. |
| App nativa (Expo/React Native), no web envuelta | hecho | |
| «The app must connect and sign through Mobile Wallet Adapter» | hecho en el código · falta-dueño probarlo | Firma el Memo de reglas y la venta de Jupiter. Falta tu prueba del APK v7 en el teléfono (paso 1) y que salga en el video. |
| Coingecko en el núcleo, con atribución | hecho | |
| Llave fuera del APK y del repo | hecho | APK v7: apk-no-secrets 0. Repo: secret-census --block-unignored 0. |
| «Deployed. The app works against devnet or mainnet.» | falta-dueño | Mainnet por defecto. El servidor publicado sigue en v4: hay que publicar el v7 (paso 5). |

## 3. Elegibilidad (§3.6)

| Punto | Estado | Detalle |
|---|---|---|
| País fuera de la lista excluida de Coingecko | falta-dueño | Confírmalo tú. |
| Hecho durante el hackatón | hecho | Primer commit 2026-12-07. |
| Un proyecto, un track | falta-dueño | En el formulario, elige SOLO este track (Seeker / Mobile). |

## 4. Lo que mira el juez (lista de las notas)

| Punto | Estado |
|---|---|
| El repo abre y el README tiene todo | falta-dueño (repo público + capturas + enlaces) |
| APK enlazado que se instala | falta-dueño (release) |
| App nativa desde plantilla oficial | hecho |
| Conectar Y firmar con MWA cuando el juez lo prueba | hecho en el código · falta-dueño (tu prueba en el teléfono) |
| Red clara (mainnet; devnet con interruptor y faucet) | hecho (README «Try it») |
| Coingecko en el centro y con atribución | hecho |
| Sin llave en el APK ni en el repo | hecho |
| «Solo tiene sentido en un teléfono» (avisos en segundo plano, notificaciones, QR, billetera) | hecho en el código · falta-dueño verlo en el teléfono |
| Más que la plantilla con otra piel | hecho |

## 5. Tus pasos, en orden

1. **Prueba el APK v7 en tu teléfono.** Archivo: `C:\Users\Public\Semaforo\semaforo-v7.apk`.
   `sha256=24e1489f71ae782a60237385350d10008dc7a2bf116522c1346b4030f28926ce`
   Mira que cada pestaña tenga contenido, conecta tu billetera y firma el Memo de «Guardar mis reglas en Solana» (en
   devnet es gratis). Ojo: hasta el paso 5 el APK habla con el servidor v4.
2. **Saca 2 a 4 capturas del teléfono real** y guárdalas así (los nombres ya están en el README):
   `docs/capturas/telefono/01-buscar.png`, `02-proyecto.png`, `03-reglas.png`, `04-firma.png` (la billetera
   firmando). Nada de imágenes de la landing ni maquetas. Mejor después del paso 5, para que salgan los bloques v7.
3. **Haz público el repo** en GitHub (Settings → Danger Zone → Change visibility). Antes, que el cerebro corra el censo
   de secretos sobre el repo (hoy da 0).
4. **Crea el release en GitHub** (por ejemplo, etiqueta `v7`) y sube `C:\Users\Public\Semaforo\semaforo-v7.apk`.
   Después de subirlo, comprueba que el archivo descargado tenga el mismo `sha256` de arriba (en Windows:
   `certutil -hashfile semaforo-v7.apk SHA256`). Copia el enlace directo del archivo
   (`https://github.com/.../releases/download/v7/semaforo-v7.apk`).
5. **Publica el v7 en Vercel** (proyecto `semaforo-solana`), en este orden:
   - En Vercel → Settings → Environment Variables, pon `NEXT_PUBLIC_APK_URL` = el enlace del paso 4 y
     `NEXT_PUBLIC_REPO_URL` = la URL del repo. **Antes de construir:** Next la escribe dentro del build.
   - Puedes borrar `SESION_SECRETO` y `SIWS_DOMINIO` (ya nadie las lee). No es obligatorio.
   - Despliega desde main. Comprueba: `https://semaforo-solana.vercel.app/api/salud` dice `"version":"v7"`, y el
     botón de la landing dice «Download the Android APK» en vez de «APK coming».
6. **Pon los enlaces en el README** (el cerebro lo hace contigo): el enlace del APK en lugar de
   `<!-- APK_URL … -->`, el del video en lugar de `<!-- VIDEO_URL -->`, descomenta las capturas y borra la línea
   «Status» cuando el servidor ya sea v7.
7. **Graba el video (máximo 3 minutos)** en el teléfono, con la billetera de verdad. Guion sugerido:
   buscar JUP sin billetera → las 6 barras y «Powered by Coingecko API» → cambiar una regla y ver moverse el % →
   seguir una cartera del proyecto → conectar la billetera (MWA) → firmar el Memo de reglas → verlo en el explorador →
   cotizar una venta y firmarla (monto mínimo) o mostrar la simulación en devnet → un aviso en el teléfono.
   Súbelo a YouTube (oculto, no privado), Loom o X, que se vea con el enlace.
8. **Llena el formulario** en https://superteam.fun/earn/hackathon/long-tail. Campos vistos: repo público, video,
   nombre y frase de una línea, qué papel juega la API de Coingecko, cómo usa Solana, los @ de X del equipo y
   comentarios sobre Coingecko. Puedes copiar la frase y las dos secciones del README.
9. **Publica en X** con el enlace al repo o al video, etiquetando @coingecko_api y @superteam.

## 6. Lo que no se pudo comprobar en este carril

- El APK v7 no se probó en un teléfono: solo sus compuertas (apk-arranque 0, apk-no-secrets 0).
- La URL exacta del release no existe todavía: el ejemplo del paso 4 es la forma habitual de GitHub.
