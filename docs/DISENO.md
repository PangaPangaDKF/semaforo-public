# Semáforo de proyectos — diseño (2026-12-07, con el dueño)

Lo que pidió el dueño: «alertarte para vender y que cada persona pueda vigilar y trackear con sus propias reglas … simple
como kingdom watch … eliges el proyecto con CoinGecko … y podrás agregar tu propio track de billeteras … internacional».
Maqueta: `maqueta.html` (5 pantallas; ábrela en el navegador).

## Pantallas (simple, como kingdom.watch: una caja de búsqueda y listas)
1. **Buscar.** Una sola caja donde escribes un nombre o un ticker, pegas una dirección, o escaneas un QR con la cámara.
   Debajo están tus vigilancias con su color.
2. **El proyecto.** Un semáforo grande con el veredicto de tu agente y 5 áreas, cada una con su color y su explicación en
   una línea. Botones «Vigilar» y «Seguir una cartera».
3. **Carteras del proyecto.**
   - El creador, según CoinGecko;
   - las carteras que el proyecto declaró y firmó (abajo);
   - las que agregaste tú, por dirección o por QR.
4. **Mis reglas.** Tres perfiles listos o el tuyo, con cada número editable. Se guardan en Solana firmando con tu billetera.
5. **El aviso.** Te llega un push («el creador vendió; tu regla dice SALIR») y un botón para vender que firmas tú. **El
   agente nunca vende solo.**

## Datos (todos PROBADOS en vivo el 2026-12-07 con la llave pagada)
| Qué | De dónde |
|---|---|
| Elegir el proyecto por nombre | `/search?query=` (devuelve el id de CoinGecko) y `/coins/{id}`, que trae `platforms.solana` = la dirección de su moneda |
| Reglas del token, creador y dueños | `/onchain/networks/solana/tokens/{mint}/info`: `developer_address`, `developer_holding_percentage`, autoridades, `gt_score`, `holders`, `launchpad_details` |
| ¿El creador vendió? | `/onchain/networks/solana/wallets/{creador}/trades`: una operación que sale de la moneda del proyecto es una venta |
| Mercado y actividad | `.../tokens/{mint}/pools`, `.../tokens/{mint}/trades` (sin contar las marcadas `is_anomalous`) |
| Cartera que tú sigues | `/onchain/wallets/{dir}/balances?networks=solana` y `.../wallets/{dir}/trades` |

## El estándar: «Declaración firmada de carteras» (propuesta nuestra, abierta)
- **Lo que existe (LEÍDO):** el Token Transparency Framework de Blockworks.
  - Su plantilla v2 pide por cada cartera la función, la red, la dirección, quién la controla y un enlace de prueba.
  - Pero es voluntario y, según la prensa, solo el 9% de los protocolos lo llenó.
  - Su API respondió 404 para Jupiter, Raydium, Marinade, Metaplex y Streamflow (PROBADO): no se puede leer
    automáticamente.
- **Nuestra versión, adaptada y no copiada:** el proyecto firma **con la misma cartera que CoinGecko dice que es su
  creador** un mensaje corto con su lista (función, dirección, quién la controla). La lista queda guardada en Solana: un
  programa pequeño en Rust en devnet, o un memo.
- **La app comprueba** que la firma coincide con el `developer_address` de CoinGecko y muestra «✅ declarado y verificado»
  o «no declarado».
- **Por qué sirve:**
  - es lo que pediste: «transparencia de cada proyecto mostrando las wallets de los devs y la tesorería»;
  - no depende de que alguien llene un formulario web;
  - y **le da al juez algo real que firmar en devnet**. Un cambio de moneda en devnet no tiene mercado real.

## Qué firma el juez (la regla del track: conectar Y firmar)
1. Conectar la billetera (MWA o Seeker Connect).
2. Guardar sus reglas en Solana (devnet): una firma.
3. Opcional: firmar una declaración de carteras de prueba, para ver el «✅ verificado».
4. La venta con un toque: en mainnet, con Jupiter. En devnet, la app lo dice claro y liquida en USDC de prueba.

## Lo que ya existe y lo que no (honesto)
- **Ya existen escáneres de un solo puntaje para todos:** RugCheck, Solsniffer, Rugsight, DEXTools. RugCheck también
  muestra al creador.
- **Lo nuevo aquí:**
  - el veredicto lo da **tu agente con tus reglas**;
  - **vigilas** al creador y a las carteras que tú eliges, con avisos al teléfono;
  - el proyecto puede **declarar y firmar** sus carteras.

## La declaración firmada, con un ejemplo (dueño 2026-12-07: «¿la hace el usuario o el proyecto?»)
**La hace el proyecto, una por proyecto, y solo la puede hacer el proyecto.** El usuario hace otra cosa: sus vigilancias.

Ejemplo inventado, para entender:
1. **Proyecto «Luna» (moneda LUNA).** CoinGecko dice que su creador es la cartera `CREA…1111` (`developer_address`).
2. **El equipo de Luna quiere demostrar que es transparente.** Desde la cartera `CREA…1111`, y solo esa sirve, firma
   este texto: «Declaro: tesorería = `TESO…2222` · equipo = `EQUI…3333` · liquidez = `LIQU…4444`. Fecha 2026-12-07».
   La firma queda guardada en Solana.
3. **Ana abre el semáforo y busca LUNA.** Ve «✅ Declarado y firmado por el creador» y las 3 carteras, cada una con lo que
   tiene y con si vendió hoy.
   - Si la tesorería vende el 30%, Ana recibe el aviso según **sus** reglas.
   - Si Luna cambia su declaración, queda el historial: «cambió su tesorería el 3 dic». Eso también es transparencia.
4. **Proyecto «Sol» no declaró nada.** Ana ve «⚪ Sin declaración». Como un restaurante sin el certificado de sanidad en
   la pared: no prueba que sea malo, pero es información.
5. **¿Y si alguien que no es el creador intenta declarar por Luna?** Su firma no coincide con `CREA…1111` y la app lo
   muestra como «no verificado».

**El usuario no declara proyectos; arma su propia vigilancia.** Ana puede seguir cualquier cartera, por ejemplo una
ballena que vio, y ponerle un nombre. Eso es solo suyo, como una lista de contactos, y no dice nada en nombre del proyecto.

**¿Y CoinGecko?**
- Nosotros no podemos escribir en la API de CoinGecko.
- Hoy ya da la mitad del camino: `developer_address`, que es quién creó la moneda.
- El formulario de entrega del hackathon pregunta «¿algún comentario sobre construir con la API de CoinGecko?». Ahí va la
  propuesta: un campo `declared_wallets` que lea las declaraciones firmadas.
- Mientras tanto, la app muestra «CoinGecko: sin carteras declaradas».

## Área 6: «Historia y signos vitales» (PROBADO 2026-12-07)
- **Si se está muriendo:**
  - dueños antes y ahora (`holders_chart?days=max`): SAMO bajó de 94.484 a 70.237, un 26% menos desde oct 2024;
  - volumen de hoy contra hace un año (`market_chart`): SAMO cayó un 93%;
  - última operación (`trades`): si nadie lo opera hace 7 días, es rojo.
- **Tokenomics:**
  - cuánto circula frente al total (`circulating/max_supply`): de JUP circula el 33%, falta salir el 67% (riesgo de que
    se diluya);
  - CoinGecko **no** tiene el calendario de desbloqueos.
- **Historia:** su precio más alto, con fecha, y cuánto ha caído desde ahí; su precio más bajo, con fecha
  (`ath_date`, `atl_date`).
- **Cuándo actualizaron su información:** `metadata_updated_at` (`/onchain/tokens/info_recently_updated`).
- **Lo que NO hay:** la actividad de GitHub (`developer_data` viene vacío, PROBADO) ni las redes sociales
  (`community_data` viene vacío).

## Decisión del dueño (2026-12-07) — la declaración firmada pasa a OPCIONAL, al final
Sus palabras: «el usuario no es dueño del token, para que declarar? esa informacion la debe hacer el proyecto … no es
algo que se haga o algun estandar aunque sea original, implementalo pero como una opcion al final no algo que de verdad
aporta gran valor ya que nadie lo hace … de resto esta excelente».

**Primera versión, en orden de prioridad:**
1. Buscar un proyecto por nombre, ticker, dirección o QR; los datos salen de CoinGecko.
2. El semáforo con 6 áreas: reglas del token, creador, quién lo tiene, mercado, actividad, e historia y signos vitales.
3. **Tus reglas, que deciden el veredicto de tu agente:** prudente, normal, arriesgado o las tuyas.
4. Vigilar proyectos y carteras que tú eliges (la del creador y las tuyas) y recibir avisos push.
5. Vender con un toque desde el aviso, firmando tú: mainnet con Jupiter; en devnet, explicado en pantalla.

**Qué firma el juez sin la declaración:**
- entrar con Sign-In With Solana, que es una firma;
- guardar sus reglas y su vigilancia con una transacción en devnet (programa Memo, sin programa propio);
- la venta con un toque.

**Al final, si sobra tiempo:** la «declaración firmada» de carteras del proyecto, como opción, y la propuesta a CoinGecko
en el formulario de entrega.
