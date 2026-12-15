# ENTREGA — lista para mandar Gecko Learn al hackatón (2026-12-15)

Hackatón «Long Tail: Seeker Mobile Apps with Coingecko Data». **Cierra el 15 dic 2026 a las 23:59 UTC.**
Fuente de la lista: `coingecko-estudio/notas/03-casos-y-recetas.md` §3.5, §3.6, §3.7 y «WHAT A SEEKER-TRACK JUDGE WILL
CHECK» (texto exacto del hackatón).

Estados: **hecho** = ya está en el código o en el repo · **falta-dueño** = lo haces tú (publicar, grabar, firmar,
llenar) · **falta** = trabajo pendiente nuestro.

## 1. Lo que hay que mandar (§3.7)

| Pide el hackatón | Estado | Detalle |
|---|---|---|
| «A public GitHub repo.» | falta-dueño | La copia pública está lista en `semaforo-public` (censo de secretos 0). Paso 1. |
| «An installable APK, linked from the README (a GitHub release works).» | falta-dueño | `gecko-learn-v35.apk` pasó sus 4 compuertas y el dueño la probó en su teléfono. Falta el release. Pasos 2 y 4. |
| «A demo video of up to 3 minutes (YouTube, Loom or X), viewable by anyone with the link, showing the wallet flow…» | falta | Corte de 90 s armado con la app real. Falta el clip del dueño conectando y firmando. Paso 5. |
| README con pasos de instalación y `.env.example` sin llaves | hecho | `README.md` «Setup»; `web/.env.example` y `.env.example` solo tienen nombres. |
| Sección «How Coingecko API is used» | hecho | Endpoints, caché, atribución y llave solo en el servidor. |
| Sección «How Solana Mobile is used» | hecho | Plantilla, MWA (conectar y firmar Memo y venta), Seeker, sin llave en el APK. |
| 2 a 4 capturas o GIF | hecho | 4 capturas de la app real (tomadas en el emulador) en el README: `web/public/capturas/`. |
| Lo construido desde el 1 dic (solo si el proyecto ya existía) | hecho | No aplica: el proyecto es nuevo (primer commit 2026-12-07) y el README lo dice. |
| «Coingecko API data attributed wherever it's shown.» | hecho | «Powered by Coingecko API» en cada pantalla con datos, en la landing y en el video. |
| Formulario de Superteam Earn | falta-dueño | Paso 6. |
| Publicar en X etiquetando @coingecko_api y @superteam | falta-dueño | Paso 7. |

## 2. Requisitos (§3.5)

| Requisito | Estado | Detalle |
|---|---|---|
| Plantilla oficial (`npx solana-mobile@latest create`) | hecho | `expo-kit-wallet`, commit 689c6e8. |
| App nativa (Expo/React Native), no web envuelta | hecho | |
| «The app must connect and sign through Mobile Wallet Adapter» | conectar probado · firmar falta-dueño | El dueño conectó su billetera en la v35 (15 dic). Falta que firme «Save my rules on Solana» y que salga en el video. |
| Coingecko en el núcleo, con atribución | hecho | |
| Llave fuera del APK y del repo | hecho | APK v35: apk-no-secrets 0. Repo: secret-census --block-unignored 0. |
| «Deployed. The app works against devnet or mainnet.» | hecho · landing falta-dueño | Servidor en vivo con el contrato v10 (el mismo del código). La landing nueva está sin desplegar. Paso 3. |

## 3. Elegibilidad (§3.6)

| Punto | Estado | Detalle |
|---|---|---|
| País fuera de la lista excluida de Coingecko | falta-dueño | Confírmalo tú. |
| Hecho durante el hackatón | hecho | Primer commit 2026-12-07. |
| Un proyecto, un track | falta-dueño | En el formulario, elige SOLO este track (Seeker / Mobile). |

## 4. Lo que mira el juez (lista de las notas)

| Punto | Estado |
|---|---|
| El repo abre y el README tiene todo | falta-dueño (publicar el repo y poner los 2 enlaces) |
| APK enlazado que se instala | falta-dueño (release) |
| App nativa desde plantilla oficial | hecho |
| Conectar Y firmar con MWA cuando el juez lo prueba | conectar probado · firmar falta-dueño |
| Red clara (mainnet; devnet con interruptor y faucet) | hecho (README «Try it») |
| Coingecko en el centro y con atribución | hecho |
| Sin llave en el APK ni en el repo | hecho |
| «Solo tiene sentido en un teléfono» (avisos en segundo plano, notificaciones, QR, billetera) | hecho |
| Más que la plantilla con otra piel | hecho (34 lecciones, diccionario de 69 términos, 6 áreas con reglas propias) |

## 5. Tus pasos, en orden

1. **Publica el repo.** En la carpeta `semaforo-public` corre `git push` y, si el repo de GitHub sigue privado, hazlo
   público (Settings → Danger Zone → Change visibility).
2. **Crea el release en GitHub** con la etiqueta `v35` y sube `C:\Users\Public\Semaforo\gecko-learn-v35.apk`.
   `sha256=5c7cd2af371eddd2a759bacc2756d26bdb72965708d5902a0c94fae98e099801`
   Comprueba que el archivo subido tenga esa misma huella (en Windows:
   `certutil -hashfile gecko-learn-v35.apk SHA256`). Copia el enlace directo del archivo
   (`https://github.com/.../releases/download/v35/gecko-learn-v35.apk`).
3. **Despliega la landing nueva en Vercel** (proyecto `semaforo-solana`): pon `NEXT_PUBLIC_APK_URL` = el enlace del
   paso 2 y `NEXT_PUBLIC_REPO_URL` = la URL del repo **antes de construir** (Next las escribe dentro del build), y
   despliega desde main. Comprueba que `https://semaforo-solana.vercel.app/api/salud` siga diciendo `"version":"v10"`
   y que el botón de la landing diga «Download the Android APK» en vez de «APK coming».
4. **Enlaces en el README** (el cerebro lo hace contigo): el del APK en lugar de `<!-- APK_URL … -->` y el del video
   en lugar de `<!-- VIDEO_URL -->`. Después, otro `git push`.
5. **Video (máximo 3 minutos).** Graba en tu teléfono `billetera.mp4`: conectar la billetera y firmar «Save my rules
   on Solana» (la billetera necesita 0.000005 SOL para la comisión). El cerebro lo mete en el corte. Sube el video
   final a YouTube (oculto, no privado) y a X; que se vea con el enlace.
6. **Llena el formulario** en https://superteam.fun/earn/hackathon/long-tail. Campos vistos: repo público, video,
   nombre y frase de una línea, qué papel juega la API de Coingecko, cómo usa Solana, los @ de X del equipo y
   comentarios sobre Coingecko. Puedes copiar la frase y las dos secciones del README.
7. **Publica en X** con el video, etiquetando @coingecko_api y @superteam.

## 6. Lo que no se pudo comprobar

- La firma con la billetera en un teléfono real: conectar sí se vio (captura del dueño); firmar todavía no.
- Las voces del video: el cerebro midió su volumen pero no puede oírlas; las escucha el dueño.
- La URL exacta del release no existe todavía: el ejemplo del paso 2 es la forma habitual de GitHub.
