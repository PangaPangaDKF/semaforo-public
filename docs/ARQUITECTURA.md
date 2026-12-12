# Semáforo de proyectos — cómo se reparten los datos, cuánto cuestan, billetera y Android

Lo que pidió el dueño (2026-12-07):
- «la firma de algo podría ser el pagar el agente para que haga los llamados de la api o como algún tipo de suscripción …
  la api tiene un costo y hay que recuperarlo»;
- «lo de vender con un toque sería que el usuario tendría su wallet dentro de la app? o nosotros creamos esa parte o usamos
  un proveedor?»;
- «analiza bien cómo distribuir los datos dentro de la app»;
- «crear una app no solo para el seeker sino para android con la plantilla de seeker porque no tengo un seeker».

Etiquetas: PROBADO = lo corrí · LEÍDO = está en la fuente · SOSPECHA = estimación mía.

## 1. Android normal, no solo Seeker (LEÍDO)
- La plantilla oficial (Expo/React Native) produce un **APK de Android normal**. Corre en cualquier teléfono Android y en
  el emulador.
- El track lo dice: «¿Necesito un Seeker? No. Cualquier Android o un emulador con la Fake Wallet sirve para construir y
  para el demo» (notas/03 §3.9).
- **Billeteras que funcionan en un Android normal** con la conexión estándar (Mobile Wallet Adapter, MWA): Phantom,
  Solflare, Backpack y otras; en el emulador, la Fake Wallet. **En iPhone no funciona:** MWA no existe en iOS (LEÍDO,
  docs de Solana Mobile).
- **Lo propio del Seeker** (Seeker Genesis Token, nombres `.skr`, Seeker Connect) se detecta al abrir la app y solo
  suma como bono. Sin Seeker, la app funciona igual.

## 2. La billetera y «vender con un toque»: no guardamos la billetera, usamos la del usuario
| Opción | Qué es | Veredicto |
|---|---|---|
| **A. MWA (recomendada)** | La app le pide la firma a la billetera que el usuario ya tiene (Phantom, Solflare…). Nunca vemos ni guardamos sus llaves. | Es la que exige el track, ya viene en la plantilla, y no cargamos con la custodia de dinero ajeno |
| B. Billetera dentro de la app con un proveedor (Privy, Dynamic, Turnkey…) | El proveedor crea una billetera dentro de la app | Más trabajo, otro contrato y más responsabilidad legal; además el juez tiene que firmar con MWA de todos modos. Para después |
| C. Hacer nuestra propia billetera | Guardar las llaves nosotros | **No**: es lo más riesgoso que hay |

**El cambio de monedas lo hace un proveedor: Jupiter** (LEÍDO):
1. Nuestro servidor le pide a Jupiter el precio del cambio (`/quote`) y la transacción sin firmar (`/swap`), con la
   dirección del usuario.
2. La app se la pasa a la billetera del usuario por MWA. Él la ve y la firma.
3. Su billetera la envía.

La llave de Jupiter (`api.jup.ag`) también vive solo en el servidor.

**Limitación honesta:** Jupiter trabaja en mainnet. En devnet la app muestra la cotización real y dice «simulación en
devnet» (SOSPECHA: confirmar en su documentación actual).

## 3. Lo que firma el usuario (diseño actual, contrato v7; todo gratis)
El dueño decidió el 2026-12-07: «a mainnet sin pro… coloca todo gratis». No hay Pro, ni pago, ni suscripción, ni inicio
de sesión. La billetera solo se usa para firmar dos cosas:
1. **Guardar mis reglas en Solana:** una transacción Memo `semaforo-reglas:v1:<sha256 de las reglas>` que el usuario firma
   con MWA (mainnet por defecto; la comisión de red, ~0,000005 SOL, se muestra antes de firmar). Hay un interruptor
   «Devnet (prueba)» para jueces sin SOL.
2. **Vender con un toque:** el servidor pide a Jupiter la cotización y la transacción SIN firmar; el usuario la ve y la
   firma en su billetera. El servidor nunca firma ni envía.

Buscar, ver las barras, vigilar y recibir avisos funcionan sin billetera. El «Sign-In With Solana» (`/api/auth/*`) que se
diseñó para el Pro nunca lo llamó la app y se borró en el contrato v7 (2026-12-11).

## 4. Cuánto cuesta la API y cómo se controla el gasto (SOSPECHA: estimación, revisar con los precios oficiales)
- **Plan Analyst:** el track valora un año en 1.548 USD (LEÍDO), unos 129 USD al mes por 500.000 créditos. Cada
  consulta cuesta unos **0,00026 USD** (1 crédito por consulta REST, LEÍDO).
- **No hay ingresos:** todo es gratis. El costo se controla con tres frenos del servidor (LEÍDO en el código):
  - **Caché por tipo de dato** (ficha 1 h, mercado y operaciones 10 min, historia 24 h, mayores dueños 1 h, carteras
    30 min). **Ojo, corrección honesta:** el caché vive en la memoria de CADA instancia del servidor. Una consulta sirve a
    todos los que atiende esa misma instancia mientras sigue encendida. En Vercel pueden correr varias instancias, cada
    una con su propio caché, y una instancia nueva empieza vacía. Por eso «1.000 personas = 1 consulta» no está
    garantizado: es lo mejor posible, no lo normal.
  - **Tope de consultas a CoinGecko** por proceso y minuto: `CG_MAX_POR_MIN` (400 por defecto). Pasado el tope, el
    servidor responde `limite` (429) en vez de gastar más.
  - **Límite por persona (IP):** 60 peticiones por minuto, por instancia.
- **Si CoinGecko dice 429 (demasiadas consultas):** un solo reintento tras 2 s, y toda la consulta dura como máximo 10 s,
  bien por debajo de los 20 s que espera la app (contrato v7).
- **Costo aproximado por proyecto vigilado:** unas 3 consultas cada 10 minutos ≈ 13.000 al mes ≈ 3,4 USD al mes por
  proyecto y por instancia caliente.

## 5. Cómo se reparten los datos dentro de la app (pantalla → dato → fuente → frescura)
Todo pasa por nuestro servidor (la llave nunca sale de él) y todo es gratis.

| Pantalla | Qué ve el usuario | Fuente | Frescura del caché |
|---|---|---|---|
| **Inicio** | «Tendencias en Solana» | `/onchain/networks/solana/trending_pools` → `GET /api/tendencias` | 10 min |
| **Buscar** | resultados por nombre, ticker o mint | `/search`; `/coins/solana/contract/{mint}` → `GET /api/buscar` | 10 min |
| **Proyecto: barras de vida** | 6 áreas con %, color y «¿Qué mide?», salud total, GT Score como segunda opinión, bloque memecoin | `tokens/{mint}/info`, `pools`, `trades`, `coins/{id}`, `holders_chart`, `market_chart` → `POST /api/proyecto` (el veredicto lo calcula `web/core/semaforo.mjs` con TUS reglas, que manda el teléfono) | ficha 1 h · mercado 10 min · historia 24 h |
| **Proyecto: carteras** | el creador y los 10 mayores dueños, con qué es cada una (LP, creador, etiquetada, desconocida) | `tokens/{mint}/top_holders`, `wallets/{creador}/trades` | 1 h · 10 min |
| **Cartera seguida** | qué tiene y sus últimas compras y ventas | `wallets/{dir}/balances`, `wallets/{dir}/trades` → `GET /api/cartera/{dir}` | 30 min · 10 min |
| **Vigilancias y avisos** | cambios de color de proyectos y operaciones nuevas de carteras | el teléfono llama `POST /api/alertas` en segundo plano (mínimo cada 15 min; hasta 20 proyectos y 5 carteras por llamada) y muestra notificaciones locales; el servidor no envía push | lo de arriba |
| **Mis reglas** | perfiles y números | se guardan en el teléfono; opcional: Memo en Solana firmado por el usuario | — |
| **Vender** | cotización y firma | Jupiter `/quote` y `/swap` desde el servidor (`POST /api/vender/cotizar`) + MWA | al momento |

**Reglas que vienen de la forja y de las lecciones:**
- la llave nunca va dentro del APK;
- el caché guarda también el plan con que se pidió cada dato;
- un dato vacío es gris o amarillo, nunca verde;
- toda respuesta con datos lleva «Powered by Coingecko API» (y «On-chain data provided by GeckoTerminal» cuando usa
  datos on-chain);
- el agente nunca vende solo.
