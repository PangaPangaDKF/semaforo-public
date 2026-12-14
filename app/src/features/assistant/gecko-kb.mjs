/**
 * Gecko Learn's question-and-answer base: ONE source for the in-app Gecko assistant and for the MCP server
 * (app/scripts/gecko-mcp.mjs). Deterministic: no AI, no network, no keys, so it cannot fail in a demo.
 *
 * Every answer was written from the code, not from memory (2026-12-13): the verdict rules come from
 * web/core/semaforo.mjs, the rug-pull warning from web/core/historia.mjs, the limits and screens from app/src.
 * Rules for every answer: plain words, at most 3 short sentences, never «buy» or «sell» advice, «Coingecko» spelled
 * exactly like this, and missing data is described as grey, never green.
 */

import { GLOSARIO } from '../glossary/glossary-data.mjs'

/** Screens an answer may open. Nothing outside this list can be navigated to from an answer. */
export const RUTAS = {
  buscar: '/',
  vigilar: '/watch',
  reglas: '/rules',
  carteras: '/carteras',
  ajustes: '/settings',
}

/** A real, stable example token (Jupiter), the same one the tour opens. */
export const MINT_EJEMPLO = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN'

/** Buttons an answer can show. `route` is navigated to; `action` is handled by the app (replay the tour). */
export const ACCIONES = {
  abrir_buscar: { route: RUTAS.buscar, label: { en: 'Open Search', es: 'Abrir Buscar' } },
  abrir_vigilar: { route: RUTAS.vigilar, label: { en: 'Open Watchlist', es: 'Abrir Vigilancias' } },
  abrir_reglas: { route: RUTAS.reglas, label: { en: 'Open My rules', es: 'Abrir Mis reglas' } },
  abrir_carteras: { route: RUTAS.carteras, label: { en: 'Open Wallets', es: 'Abrir Carteras' } },
  abrir_ajustes: { route: RUTAS.ajustes, label: { en: 'Open Settings', es: 'Abrir Ajustes' } },
  abrir_ejemplo: {
    route: `/proyecto/${MINT_EJEMPLO}`,
    label: { en: 'See an example (Jupiter)', es: 'Ver un ejemplo (Jupiter)' },
  },
  repetir_tour: { action: 'replay_tour', label: { en: 'Replay the tour', es: 'Repetir el recorrido' } },
}

/**
 * The knowledge base. `kw` are lower-case words without accents (both languages); `acciones` are ids of ACCIONES.
 * `feature` groups the entries so a test can prove every feature of the app has an answer.
 */
export const KB = [
  // ---- The app ------------------------------------------------------------------------------------------------
  {
    id: 'que-es',
    feature: 'app',
    leccion: 'how_gecko_learn_works',
    q: { en: 'What is Gecko Learn?', es: '¿Qué es Gecko Learn?' },
    a: {
      en: 'A free app that teaches you to check Solana tokens and wallets with real Coingecko data and YOUR own rules. No account, and you never need to connect a wallet to learn. I am the Gecko: ask me about any screen.',
      es: 'Una app gratis que te enseña a revisar tokens y carteras de Solana con datos reales de Coingecko y TUS propias reglas. Sin cuenta, y nunca necesitas conectar tu billetera para aprender. Yo soy el Gecko: pregúntame por cualquier pantalla.',
    },
    kw: ['que es', 'gecko learn', 'app', 'aplicacion', 'para que sirve', 'what is', 'about', 'sirve', 'semaforo'],
    acciones: ['repetir_tour', 'abrir_ejemplo'],
  },
  {
    id: 'asistente',
    feature: 'app',
    q: { en: 'What can you do, Gecko?', es: '¿Qué puedes hacer, Gecko?' },
    a: {
      en: 'I explain every feature of the app and take you to the right screen with one tap. On a token page I also tell you, in plain words, why it got its colour under your rules. I never tell you to buy or sell.',
      es: 'Te explico cada función de la app y te llevo a la pantalla correcta con un toque. En la página de un token también te digo, en palabras simples, por qué tiene ese color con tus reglas. Nunca te digo que compres o vendas.',
    },
    kw: ['ayuda', 'help', 'asistente', 'assistant', 'gecko', 'que puedes', 'what can you', 'como funciona'],
    acciones: ['repetir_tour'],
  },
  {
    id: 'empezar',
    feature: 'app',
    q: { en: 'Where do I start?', es: '¿Por dónde empiezo?' },
    a: {
      en: 'Search any token, open it and read the big colour first. Then check the rug-pull warning, the creator, the money in the pools and who holds it. The tour shows this path in 8 steps.',
      es: 'Busca cualquier token, ábrelo y mira primero el color grande. Después revisa el aviso de rugpull, el creador, el dinero en los pools y quién lo tiene. El recorrido te muestra este camino en 8 pasos.',
    },
    kw: [
      'empiezo',
      'empezar',
      'start',
      'principiante',
      'beginner',
      'primero',
      'first',
      'aprender',
      'learn',
      'que miro',
      'what to look',
    ],
    acciones: ['repetir_tour', 'abrir_buscar'],
  },
  {
    id: 'consejo',
    feature: 'app',
    q: { en: 'Should I buy this token?', es: '¿Debo comprar este token?' },
    a: {
      en: 'I never say buy or sell: the colours are not financial advice. I show what the data says under the rules YOU chose, and what the data cannot see. The decision is always yours.',
      es: 'Nunca digo compra o vende: los colores no son consejo financiero. Te muestro lo que dicen los datos con las reglas que TÚ elegiste, y lo que los datos no pueden ver. La decisión siempre es tuya.',
    },
    kw: [
      'comprar',
      'compro',
      'buy',
      'invertir',
      'invest',
      'consejo',
      'advice',
      'deberia',
      'should',
      'vale la pena',
      'worth',
      'ganar',
      'profit',
    ],
    acciones: ['abrir_reglas'],
  },
  {
    id: 'datos',
    feature: 'app',
    q: { en: 'Where does the data come from?', es: '¿De dónde salen los datos?' },
    a: {
      en: 'Market and token data come from the Coingecko API (GeckoTerminal on Solana). The verdict, the colours and the labels are computed by Gecko Learn with YOUR rules, not by Coingecko. Gecko Learn is not affiliated with Coingecko or the Solana Foundation.',
      es: 'Los datos del mercado y del token vienen de la API de Coingecko (GeckoTerminal en Solana). El veredicto, los colores y las etiquetas los calcula Gecko Learn con TUS reglas, no Coingecko. Gecko Learn no está afiliado a Coingecko ni a la Solana Foundation.',
    },
    kw: [
      'datos',
      'data',
      'fuente',
      'source',
      'coingecko',
      'geckoterminal',
      'api',
      'de donde',
      'where from',
      'afiliado',
      'affiliated',
    ],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'privacidad',
    feature: 'app',
    q: { en: 'Is my data private?', es: '¿Mis datos son privados?' },
    a: {
      en: 'There is no account and no tracking. Your rules and your watchlist are saved on this phone; the server only gets them to judge a token and keeps nothing. Alerts are local notifications, without Firebase.',
      es: 'No hay cuenta ni rastreo. Tus reglas y tus vigilancias se guardan en este teléfono; el servidor solo las recibe para juzgar un token y no guarda nada. Los avisos son notificaciones locales, sin Firebase.',
    },
    kw: [
      'privado',
      'privacy',
      'private',
      'datos personales',
      'cuenta',
      'account',
      'rastreo',
      'tracking',
      'guardan',
      'stored',
    ],
    acciones: ['abrir_ajustes'],
  },
  {
    id: 'gratis',
    feature: 'app',
    q: { en: 'Is it free? Are there limits?', es: '¿Es gratis? ¿Tiene límites?' },
    a: {
      en: 'It is free. You can watch up to 20 projects and 5 wallets, with alerts. Only signing on Solana costs a network fee, and you pay it from your own wallet.',
      es: 'Es gratis. Puedes vigilar hasta 20 proyectos y 5 carteras, con avisos. Solo firmar en Solana cuesta una comisión de red, y la pagas desde tu propia billetera.',
    },
    kw: [
      'gratis',
      'free',
      'precio',
      'price plan',
      'limite',
      'limit',
      'cuantos',
      'how many',
      'pagar',
      'pay',
      'costo',
      'cost',
    ],
    acciones: ['abrir_vigilar'],
  },

  // ---- Search ------------------------------------------------------------------------------------------------
  {
    id: 'buscar',
    feature: 'search',
    q: { en: 'How do I search a token?', es: '¿Cómo busco un token?' },
    a: {
      en: 'On Search, type a name, a ticker or the mint address, or scan a QR code. You can also tap a trending Solana token. If you paste a wallet address, I offer to inspect or watch it.',
      es: 'En Buscar escribe un nombre, un símbolo o la dirección mint, o escanea un código QR. También puedes tocar un token en tendencia de Solana. Si pegas una dirección de cartera, te ofrezco revisarla o vigilarla.',
    },
    kw: [
      'buscar',
      'busco',
      'search',
      'encontrar',
      'find',
      'qr',
      'tendencia',
      'trending',
      'ticker',
      'simbolo',
      'nombre',
    ],
    acciones: ['abrir_buscar'],
  },
  {
    id: 'mint',
    feature: 'search',
    leccion: 'mint_address',
    q: { en: 'What is a mint address?', es: '¿Qué es la dirección mint?' },
    a: {
      en: 'It is the unique address of a token on Solana. Anyone can copy a name or a logo, but never the mint. Before trusting a token, check its mint, not only its name.',
      es: 'Es la dirección única de un token en Solana. Cualquiera puede copiar un nombre o un logo, pero nunca el mint. Antes de confiar en un token, revisa su mint, no solo su nombre.',
    },
    kw: ['mint', 'direccion', 'address', 'contrato', 'contract', 'falso', 'fake', 'copia', 'copy', 'logo'],
    acciones: ['abrir_buscar'],
  },

  // ---- The verdict -------------------------------------------------------------------------------------------
  {
    id: 'colores',
    feature: 'verdict',
    leccion: 'gecko_chameleon',
    q: { en: 'What do the colours mean?', es: '¿Qué significan los colores?' },
    a: {
      en: 'Green (OK) passed your rules, yellow (Watch) shows caution signs, red (Exit) shows a clear danger. Grey means data is missing: a missing piece is never shown as green. The worst area decides the colour.',
      es: 'Verde (OK) pasó tus reglas, amarillo (Vigilar) muestra señales de cuidado, rojo (Salir) muestra un peligro claro. Gris es que faltan datos: lo que falta nunca se muestra verde. El área peor decide el color.',
    },
    kw: [
      'color',
      'colores',
      'colour',
      'colors',
      'verde',
      'green',
      'amarillo',
      'yellow',
      'rojo',
      'red',
      'gris',
      'grey',
      'gray',
      'significa',
      'mean',
      'semaforo',
      'traffic',
    ],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'por-que-color',
    feature: 'verdict',
    q: { en: 'Why does this token have this colour?', es: '¿Por qué este token tiene este color?' },
    a: {
      en: 'The colour is the worst of the 6 areas under your rules. Two extra checks can lower it: a GT Score below your minimum keeps it at most yellow, and a red rug-pull warning makes it red. Open a token and tap me there to see its own reasons.',
      es: 'El color es el peor de las 6 áreas con tus reglas. Dos revisiones extra pueden bajarlo: un GT Score bajo tu mínimo lo deja como mucho en amarillo, y un aviso rojo de rugpull lo pone en rojo. Abre un token y tócame ahí para ver sus propias razones.',
    },
    kw: [
      'por que',
      'why',
      'why is',
      'por que esta',
      'por que es',
      'razon',
      'reason',
      'este color',
      'this colour',
      'this color',
      'veredicto',
      'verdict',
    ],
    acciones: ['abrir_ejemplo', 'abrir_reglas'],
  },
  {
    id: 'salud',
    feature: 'verdict',
    q: { en: 'What is Token health?', es: '¿Qué es la salud del token?' },
    a: {
      en: 'The number says how many of the 6 checks are OK under your rules, and the line below says why the colour is what it is. The bar fills with the areas that have data, but it never goes past the band of the worst area: one red area keeps the token red.',
      es: 'El número dice cuántas de las 6 áreas están OK con tus reglas, y la línea de abajo dice por qué el color es el que es. La barra se llena con las áreas que tienen datos, pero nunca pasa la franja del área peor: un área roja deja al token en rojo.',
    },
    kw: ['salud', 'health', 'nota', 'score', 'puntos', 'points', 'numero', '100', 'barra', 'bar'],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'areas',
    feature: 'verdict',
    q: { en: 'What are the 6 areas?', es: '¿Cuáles son las 6 áreas?' },
    a: {
      en: 'Token rules, The developer, Who holds it, Market, Activity, and History and vitals. Each one gets its own colour and bar. Tap «What does it measure?» under any of them to learn more.',
      es: 'Reglas del token, El creador, Quién lo tiene, Mercado, Actividad, e Historia y signos vitales. Cada una tiene su propio color y su barra. Toca «¿Qué mide?» debajo de cualquiera para aprender más.',
    },
    kw: ['areas', 'area', 'seis', 'six', '6', 'revisiones', 'checks', 'secciones'],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'que-mide',
    feature: 'verdict',
    q: { en: 'What is «What does it measure?»', es: '¿Qué es «¿Qué mide?»?' },
    a: {
      en: 'It is the green button under each bar. It tells you what that bar checks, which Coingecko data it uses, and what it cannot see. Knowing the blind spots is half of checking a token.',
      es: 'Es el botón verde debajo de cada barra. Te dice qué revisa esa barra, qué datos de Coingecko usa y qué no puede ver. Conocer los puntos ciegos es la mitad de revisar un token.',
    },
    kw: [
      'que mide',
      'what does it measure',
      'mide',
      'measure',
      'no ve',
      'cannot see',
      'fuentes',
      'sources',
      'de donde sale',
    ],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'area-reglas',
    feature: 'areas',
    q: { en: 'What is «Token rules»?', es: '¿Qué es «Reglas del token»?' },
    a: {
      en: 'It checks two powers of the token: whether someone can FREEZE your coins, and whether they can mint more coins. Either one is a risk. If Coingecko does not say, the area stays grey.',
      es: 'Revisa dos poderes del token: si alguien puede CONGELAR tus monedas y si pueden crear más monedas. Cualquiera de los dos es un riesgo. Si Coingecko no lo dice, el área queda gris.',
    },
    kw: [
      'reglas del token',
      'token rules',
      'autoridad',
      'authority',
      'congelar',
      'freeze',
      'crear mas',
      'mint more',
      'acunar',
    ],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'area-creador',
    feature: 'areas',
    q: { en: 'Why does the creator matter?', es: '¿Por qué importa el creador?' },
    a: {
      en: 'The creator launched the token. If they hold more than your limit it is yellow, and if they sold, it is always red: many rug pulls start this way. You can follow the creator wallet to get a notice when it trades.',
      es: 'El creador lanzó el token. Si tiene más que tu límite es amarillo, y si vendió, siempre es rojo: muchas estafas empiezan así. Puedes seguir la cartera del creador para recibir un aviso cuando opere.',
    },
    kw: ['creador', 'creator', 'developer', 'dev', 'desarrollador', 'lanzo', 'launched', 'vendio', 'sold'],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'area-duenos',
    feature: 'areas',
    q: { en: 'What is «Who holds it»?', es: '¿Qué es «Quién lo tiene»?' },
    a: {
      en: 'It is the share held by the 10 biggest wallets. When a few hands hold almost everything, one sale can sink the price. Some of those wallets can be pools or exchanges, and Coingecko does not mark them.',
      es: 'Es la parte que tienen las 10 billeteras más grandes. Si pocas manos tienen casi todo, una sola venta hunde el precio. Algunas de esas billeteras pueden ser pools o exchanges, y Coingecko no las marca.',
    },
    kw: [
      'quien lo tiene',
      'who holds',
      'duenos',
      'holders',
      'top 10',
      'concentracion',
      'concentration',
      'ballena',
      'whale',
      'billeteras grandes',
    ],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'area-mercado',
    feature: 'areas',
    q: { en: 'What is «Market»?', es: '¿Qué es «Mercado»?' },
    a: {
      en: 'It checks the money in the pools (liquidity) and how old the main market is. Little liquidity means selling costs a lot or is impossible; a very new market is abandoned more often. It also shows if the token is still on a launchpad and how close it is to graduating.',
      es: 'Revisa el dinero en los pools (liquidez) y qué tan viejo es el mercado principal. Poca liquidez significa que vender cuesta mucho o no se puede; un mercado muy nuevo se abandona más. También muestra si sigue en un launchpad y cuánto le falta para graduarse.',
    },
    kw: ['mercado', 'market', 'liquidez', 'liquidity', 'edad', 'age', 'launchpad', 'graduar', 'graduate', 'antiguedad'],
    acciones: ['abrir_ejemplo', 'abrir_reglas'],
  },
  {
    id: 'area-actividad',
    feature: 'areas',
    q: { en: 'What is «Activity»?', es: '¿Qué es «Actividad»?' },
    a: {
      en: 'It looks at recent trades: what share of the money traded was selling. Above your limit it turns yellow, because there is strong selling pressure. Unique buyers and sellers are shown only as information.',
      es: 'Mira las operaciones recientes: qué parte del dinero operado fueron ventas. Si pasa tu límite se pone amarillo, porque hay mucha presión de venta. Los compradores y vendedores únicos se muestran solo como información.',
    },
    kw: [
      'actividad',
      'activity',
      'ventas',
      'sells',
      'presion',
      'pressure',
      'operaciones',
      'trades',
      'volumen',
      'volume',
      'compradores',
      'buyers',
    ],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'area-historia',
    feature: 'areas',
    q: { en: 'What is «History and vitals»?', es: '¿Qué es «Historia y signos vitales»?' },
    a: {
      en: 'It is the token story: how far it fell from its all-time high, how its holders changed, the money left in its pools and its last trade. It tells a living token from an abandoned one.',
      es: 'Es la historia del token: cuánto cayó desde su máximo, cómo cambiaron sus dueños, el dinero que queda en sus pools y su última operación. Distingue un token vivo de uno abandonado.',
    },
    kw: [
      'historia',
      'history',
      'signos vitales',
      'vitals',
      'maximo',
      'ath',
      'all time high',
      'abandonado',
      'abandoned',
      'ultima operacion',
      'last trade',
    ],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'gt-score',
    leccion: 'gt_score',
    feature: 'verdict',
    q: { en: 'What is the GT Score?', es: '¿Qué es el GT Score?' },
    a: {
      en: "It is GeckoTerminal's own 0–100 score, a second opinion that includes signals we do not see. It never colours an area, but if it is below your minimum the verdict can never be green. You choose that minimum in My rules.",
      es: 'Es la nota propia de GeckoTerminal, de 0 a 100, una segunda opinión que incluye señales que nosotros no vemos. Nunca colorea un área, pero si está bajo tu mínimo el veredicto nunca puede ser verde. Ese mínimo lo eliges en Mis reglas.',
    },
    kw: ['gt score', 'gt', 'geckoterminal', 'segunda opinion', 'second opinion', 'puntaje'],
    acciones: ['abrir_reglas'],
  },
  {
    id: 'liquidez',
    leccion: 'liquidity_pool',
    feature: 'verdict',
    q: { en: 'What is a liquidity pool (LP)?', es: '¿Qué es un pool de liquidez (LP)?' },
    a: {
      en: 'It is real money locked in a market so people can buy and sell the token. The more money in the pools, the easier it is to get out without moving the price. An LP wallet in the top holders is that pool, not a person.',
      es: 'Es dinero real puesto en un mercado para que la gente pueda comprar y vender el token. Cuanto más dinero hay en los pools, más fácil es salir sin mover el precio. Una cartera LP entre los mayores dueños es ese pool, no una persona.',
    },
    kw: ['liquidez', 'liquidity', 'pool', 'pools', 'lp', 'liquidity pool', 'pool de liquidez', 'salir', 'exit'],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'rugpull',
    leccion: 'rugpull',
    feature: 'history',
    q: { en: 'What is the rug-pull warning?', es: '¿Qué es el aviso de rugpull?' },
    a: {
      en: 'It appears at the top of the token page when the story looks like a scam or an abandoned coin: a fall of 90% or more from its peak, under $10,000 in pools, 7+ days without trades, the creator selling, or holders dropping by half. A red warning makes the whole verdict red. A coin that only fell long ago but has deep pools and traded this week gets no warning.',
      es: 'Aparece arriba en la página del token cuando su historia parece una estafa o un token abandonado: caída de 90% o más desde su máximo, menos de $10,000 en pools, 7 días o más sin operar, el creador vendiendo o la mitad de los dueños yéndose. Un aviso rojo pone rojo todo el veredicto. Un token que solo cayó hace tiempo pero tiene pools grandes y operó esta semana no recibe aviso.',
    },
    kw: ['rugpull', 'rug pull', 'rug', 'estafa', 'scam', 'abandonado', 'abandoned', 'aviso', 'warning', 'cayo', 'fell'],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'memecoin',
    leccion: 'memecoin',
    feature: 'history',
    q: { en: 'What is the Memecoin chip?', es: '¿Qué es la etiqueta Memecoin?' },
    a: {
      en: 'It shows when Coingecko data says the token is a memecoin: meme category, made on pump.fun, or from a launchpad. Memecoins move on hype, so the page lists their common risks. The API cannot see snipers, bundlers or locked liquidity.',
      es: 'Sale cuando los datos de Coingecko dicen que el token es una memecoin: categoría meme, hecho en pump.fun o salido de un launchpad. Las memecoins se mueven por moda, así que la página lista sus riesgos comunes. La API no ve snipers, bundlers ni liquidez bloqueada.',
    },
    kw: ['memecoin', 'meme', 'pump.fun', 'pumpfun', 'pump', 'launchpad', 'sniper', 'bundler', 'hype', 'moda'],
    acciones: ['abrir_buscar'],
  },
  {
    id: 'enlaces',
    feature: 'history',
    q: { en: 'Can I trust the official links?', es: '¿Puedo confiar en los enlaces oficiales?' },
    a: {
      en: 'They come from Coingecko and Gecko Learn does not check them, so I ask before opening one. Scammers often keep their social accounts alive. Never connect your wallet or type your secret phrase on a site you reached from a link.',
      es: 'Vienen de Coingecko y Gecko Learn no los revisa, por eso te pregunto antes de abrir uno. Los estafadores suelen mantener vivas sus redes sociales. Nunca conectes tu billetera ni escribas tu frase secreta en un sitio al que llegaste por un enlace.',
    },
    kw: [
      'enlaces',
      'links',
      'redes',
      'social',
      'twitter',
      'x',
      'telegram',
      'discord',
      'web',
      'sitio',
      'website',
      'frase secreta',
      'seed',
    ],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'gris',
    feature: 'verdict',
    q: { en: 'Why is something grey?', es: '¿Por qué algo sale gris?' },
    a: {
      en: 'Grey means the data is missing or Coingecko did not answer in time (we wait up to 10 seconds). We never show old colours as if they were current. Each grey area tells you why it is missing.',
      es: 'Gris significa que falta el dato o que Coingecko no respondió a tiempo (esperamos hasta 10 segundos). Nunca mostramos colores viejos como si fueran actuales. Cada área gris te dice por qué falta.',
    },
    kw: ['gris', 'grey', 'gray', 'sin datos', 'no data', 'falta', 'missing', 'error', 'no carga', 'not loading'],
    acciones: ['abrir_ejemplo'],
  },

  // ---- My rules ----------------------------------------------------------------------------------------------
  {
    id: 'mis-reglas',
    feature: 'rules',
    q: { en: 'How do My rules work?', es: '¿Cómo funcionan Mis reglas?' },
    a: {
      en: 'Your rules are your agent: 8 numbers decide every colour in the app. Move one and the live preview and your watched tokens are judged again right away. Each number says under it what it checks.',
      es: 'Tus reglas son tu agente: 8 números deciden cada color de la app. Mueve uno y la vista previa y tus tokens vigilados se juzgan de nuevo al instante. Cada número dice debajo qué revisa.',
    },
    kw: [
      'reglas',
      'rules',
      'mis reglas',
      'my rules',
      'agente',
      'agent',
      'numeros',
      'numbers',
      'slider',
      'cambiar',
      'change',
    ],
    acciones: ['abrir_reglas'],
  },
  {
    id: 'perfiles',
    feature: 'rules',
    q: { en: 'What are Cautious, Normal and Risky?', es: '¿Qué son Prudente, Normal y Arriesgado?' },
    a: {
      en: 'They are ready-made sets of the 8 numbers, from strict (Cautious) to loose (Risky); «Mine» is your own set. You can switch them on any token page and see the colour change at once. A stricter profile turns more tokens yellow or red.',
      es: 'Son juegos listos de los 8 números, de estricto (Prudente) a flojo (Arriesgado); «Mío» es tu propio juego. Puedes cambiarlos en la página de cualquier token y ver el color cambiar al momento. Un perfil más estricto pone más tokens en amarillo o rojo.',
    },
    kw: [
      'perfil',
      'perfiles',
      'profile',
      'profiles',
      'prudente',
      'cautious',
      'normal',
      'arriesgado',
      'risky',
      'mio',
      'mine',
      'estricto',
      'strict',
    ],
    acciones: ['abrir_reglas'],
  },
  {
    id: 'regla-numeros',
    feature: 'rules',
    q: { en: 'What does each of the 8 numbers do?', es: '¿Qué hace cada uno de los 8 números?' },
    a: {
      en: 'Creator holding limit (if they sell, always red); top-10 share for yellow and for red; pool money for yellow and for red; minimum market age; minimum GT Score; and the maximum share of recent selling. Missing data is never judged green by any of them.',
      es: 'Límite de lo que tiene el creador (si vende, siempre rojo); parte de las 10 mayores para amarillo y para rojo; dinero en pools para amarillo y para rojo; edad mínima del mercado; GT Score mínimo; y la parte máxima de ventas recientes. Ninguno juzga verde un dato que falta.',
    },
    kw: ['8', 'ocho', 'eight', 'cada numero', 'each number', 'limite', 'umbral', 'threshold', 'porcentaje', 'percent'],
    acciones: ['abrir_reglas'],
  },
  {
    id: 'memo',
    feature: 'rules',
    q: { en: 'What is «Save my rules on Solana»?', es: '¿Qué es «Guardar mis reglas en Solana»?' },
    a: {
      en: 'It is optional. You sign a Memo transaction that writes only a fingerprint (hash) of your rules on Solana, as public proof of your criteria. It costs about 0.000005 SOL and your numbers stay on your phone.',
      es: 'Es opcional. Firmas una transacción Memo que escribe en Solana solo una huella (hash) de tus reglas, como prueba pública de tu criterio. Cuesta unos 0.000005 SOL y tus números se quedan en tu teléfono.',
    },
    kw: [
      'memo',
      'guardar',
      'save',
      'solana',
      'hash',
      'huella',
      'fingerprint',
      'on chain',
      'onchain',
      'blockchain',
      'firmar reglas',
    ],
    acciones: ['abrir_reglas'],
  },

  // ---- Watch, wallets, alerts --------------------------------------------------------------------------------
  {
    id: 'vigilar',
    feature: 'watch',
    q: { en: 'How do I watch a token?', es: '¿Cómo vigilo un token?' },
    a: {
      en: 'Open the token and tap «Watch». It appears in the Watchlist tab and I tell you when its colour changes under your rules. You can watch up to 20 projects, free and without a wallet.',
      es: 'Abre el token y toca «Vigilar». Aparece en la pestaña Vigilancias y te aviso cuando su color cambia con tus reglas. Puedes vigilar hasta 20 proyectos, gratis y sin billetera.',
    },
    kw: ['vigilar', 'vigilo', 'watch', 'watchlist', 'seguir token', 'lista', 'list', 'guardar token'],
    acciones: ['abrir_vigilar'],
  },
  {
    id: 'seguir-cartera',
    feature: 'wallets',
    q: { en: 'How do I follow a wallet?', es: '¿Cómo sigo una cartera?' },
    a: {
      en: 'Paste its address or scan its QR in Watchlist or Wallets, or tap «Follow» next to the creator or a top holder of a token. You can follow up to 5 wallets. It is read-only: no connection, no signatures, no fees.',
      es: 'Pega su dirección o escanea su QR en Vigilancias o Carteras, o toca «Seguir» junto al creador o a un gran dueño de un token. Puedes seguir hasta 5 carteras. Es solo lectura: sin conectar, sin firmas, sin comisiones.',
    },
    kw: [
      'seguir',
      'sigo',
      'follow',
      'cartera',
      'wallet',
      'sigo una cartera',
      'follow a wallet',
      'billetera',
      'ballena',
      'whale',
      'agregar',
      'add',
      'direccion',
    ],
    acciones: ['abrir_carteras', 'abrir_vigilar'],
  },
  {
    id: 'seguir-creador',
    feature: 'wallets',
    q: { en: 'How do I track the creator?', es: '¿Cómo vigilo al creador?' },
    a: {
      en: 'On a token page, go down to «Project wallets» and tap «Follow creator wallet». I will tell you when that address trades. If Coingecko does not report the creator, the card stays grey.',
      es: 'En la página de un token, baja a «Carteras del proyecto» y toca «Seguir cartera del creador». Te aviso cuando esa dirección opere. Si Coingecko no informa quién es el creador, la tarjeta queda gris.',
    },
    kw: [
      'seguir creador',
      'sigo al creador',
      'seguir al creador',
      'vigilo al creador',
      'follow the creator',
      'track the creator',
      'follow creator',
      'track creator',
      'vigilar creador',
      'cartera del creador',
      'creator wallet',
      'dev wallet',
    ],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'seguir-seguro',
    feature: 'wallets',
    q: { en: 'Is it safe to follow a wallet?', es: '¿Es seguro seguir una cartera?' },
    a: {
      en: 'Yes: following is read-only. Gecko Learn only reads that address’s public trades; it never connects to it and never signs anything. Your own wallet is not involved at all.',
      es: 'Sí: seguir es solo lectura. Gecko Learn solo lee las operaciones públicas de esa dirección; nunca se conecta a ella ni firma nada. Tu propia billetera no participa para nada.',
    },
    kw: ['seguro', 'safe', 'peligro', 'danger', 'riesgo', 'risk', 'solo lectura', 'read only', 'read-only'],
    acciones: ['abrir_carteras'],
  },
  {
    id: 'mayores',
    feature: 'wallets',
    q: { en: 'What are the top 5 holders?', es: '¿Qué son los 5 mayores dueños?' },
    a: {
      en: 'They are the 5 wallets that hold the most of a token, each with its share and value. A label tells you if it is a liquidity pool, the creator, a Coingecko-labelled wallet or unknown; tap it to learn more. A «selling» chip shows when one is selling.',
      es: 'Son las 5 carteras que más tienen de un token, cada una con su parte y su valor. Una etiqueta te dice si es un pool de liquidez, el creador, una cartera etiquetada por Coingecko o desconocida; tócala para saber más. Una etiqueta «vendiendo» sale cuando una está vendiendo.',
    },
    kw: [
      'mayores',
      'top 5',
      'top holders',
      'cinco',
      'five',
      'etiqueta',
      'label',
      'vendiendo',
      'selling',
      'carteras del proyecto',
      'project wallets',
    ],
    acciones: ['abrir_ejemplo'],
  },
  {
    id: 'ver-cartera',
    feature: 'wallets',
    q: { en: 'What do I see when I open a wallet?', es: '¿Qué veo al abrir una cartera?' },
    a: {
      en: 'Its Solana tokens today, its total tracked value and its latest buys and sells. You can copy the address or open it on Solscan. A wallet that buys early and sells after every jump is one to keep an eye on.',
      es: 'Sus tokens de Solana de hoy, su valor total y sus últimas compras y ventas. Puedes copiar la dirección o abrirla en Solscan. Una cartera que compra temprano y vende después de cada subida es una para vigilar.',
    },
    kw: [
      'abrir cartera',
      'open wallet',
      'inspeccionar',
      'inspect',
      'tenencias',
      'holdings',
      'solscan',
      'compras',
      'buys',
    ],
    acciones: ['abrir_carteras'],
  },
  {
    id: 'avisos',
    feature: 'alerts',
    q: { en: 'How do alerts work?', es: '¿Cómo funcionan los avisos?' },
    a: {
      en: 'Once you allow notifications, the app checks your watchlist in the background about every 15 minutes and notifies you on this phone when a token turns yellow or red. In My rules you choose «Red and yellow» or «Red only». «Check alerts now» checks right away.',
      es: 'Cuando permites las notificaciones, la app revisa tus vigilancias en segundo plano cada 15 minutos más o menos y te avisa en este teléfono cuando un token pasa a amarillo o rojo. En Mis reglas eliges «Rojo y amarillo» o «Solo rojo». «Revisar avisos ahora» revisa al momento.',
    },
    kw: [
      'aviso',
      'avisos',
      'alert',
      'alerts',
      'notificacion',
      'notification',
      'push',
      'revisar avisos',
      'check alerts',
      'segundo plano',
      'background',
    ],
    acciones: ['abrir_vigilar', 'abrir_reglas'],
  },

  // ---- Sell, wallet, settings --------------------------------------------------------------------------------
  {
    id: 'vender',
    feature: 'sell',
    q: { en: 'How does selling work?', es: '¿Cómo funciona vender?' },
    a: {
      en: 'From a yellow or red token you can ask Jupiter for a quote to USDC: you see the output, the price impact and the route. The agent never sells alone: you check it and sign in your own wallet. On devnet it is only a simulation.',
      es: 'Desde un token amarillo o rojo puedes pedir a Jupiter una cotización a USDC: ves lo que recibes, el impacto en el precio y la ruta. El agente nunca vende solo: tú lo revisas y firmas en tu propia billetera. En devnet es solo una simulación.',
    },
    kw: ['vender', 'sell', 'venta', 'jupiter', 'swap', 'cotizacion', 'quote', 'usdc', 'salir', 'cash out'],
    acciones: ['abrir_vigilar'],
  },
  {
    id: 'billetera',
    feature: 'wallet',
    q: { en: 'Do I need to connect my wallet?', es: '¿Necesito conectar mi billetera?' },
    a: {
      en: 'No. Searching, learning, watching and alerts never ask for it. You connect only when you want to sign: to save your rules on Solana or to sell. Gecko Learn never holds your keys.',
      es: 'No. Buscar, aprender, vigilar y los avisos nunca la piden. Solo la conectas cuando quieres firmar: para guardar tus reglas en Solana o para vender. Gecko Learn nunca guarda tus llaves.',
    },
    kw: [
      'conectar',
      'connect',
      'billetera',
      'wallet',
      'phantom',
      'solflare',
      'seeker',
      'llaves',
      'keys',
      'firmar',
      'sign',
      'mwa',
    ],
    acciones: ['abrir_ajustes'],
  },
  {
    id: 'devnet',
    feature: 'wallet',
    q: { en: 'What is devnet?', es: '¿Qué es devnet?' },
    a: {
      en: 'It is Solana’s test network, with test SOL that has no value. In Settings you can switch to devnet and get test SOL from the faucet. Sales there are only a simulation.',
      es: 'Es la red de pruebas de Solana, con SOL de prueba que no vale dinero. En Ajustes puedes cambiar a devnet y pedir SOL de prueba en el faucet. Ahí las ventas son solo una simulación.',
    },
    kw: ['devnet', 'prueba', 'test', 'testnet', 'faucet', 'sol de prueba', 'test sol', 'mainnet', 'red', 'network'],
    acciones: ['abrir_ajustes'],
  },
  {
    id: 'ajustes',
    feature: 'settings',
    q: { en: 'What is in Settings?', es: '¿Qué hay en Ajustes?' },
    a: {
      en: 'Your wallet (optional), the Solana network, language, light or dark theme, replaying the tour and the last error. It also says where the data comes from.',
      es: 'Tu billetera (opcional), la red de Solana, el idioma, el tema claro u oscuro, repetir el recorrido y el último error. También dice de dónde salen los datos.',
    },
    kw: [
      'ajustes',
      'settings',
      'configuracion',
      'idioma',
      'language',
      'tema',
      'theme',
      'oscuro',
      'dark',
      'claro',
      'light',
      'error',
    ],
    acciones: ['abrir_ajustes'],
  },
  {
    id: 'recorrido',
    feature: 'tour',
    q: { en: 'Can I see the tour again?', es: '¿Puedo ver el recorrido otra vez?' },
    a: {
      en: 'Yes. The tour walks you through search, the verdict, «What does it measure?», profiles, watching, alerts, My rules and selling, on a real token. It only looks: it never buys, follows or signs.',
      es: 'Sí. El recorrido te lleva por buscar, el veredicto, «¿Qué mide?», los perfiles, vigilar, los avisos, Mis reglas y vender, con un token real. Solo mira: nunca compra, sigue ni firma.',
    },
    kw: ['recorrido', 'tour', 'tutorial', 'guia', 'guide', 'otra vez', 'again', 'repetir', 'replay'],
    acciones: ['repetir_tour'],
  },
]

/** Lower case, no accents, only letters, digits and spaces. */
/**
 * Tap-to-Learn (owner 2026-12-14): every glossary lesson is also a question the Gecko answers, from the SAME text
 * (glossary-data.mjs), so the lesson sheet and the chat never contradict each other. Appended last: on a keyword tie
 * the app-feature answer above wins.
 */
for (const g of GLOSARIO) {
  KB.push({
    id: `g-${g.id}`,
    feature: 'glossary',
    leccion: g.id,
    q: g.ask ?? { en: `What is ${g.term.en}?`, es: `¿Qué es ${g.term.es}?` },
    a: { en: `${g.summary.en} ${g.why.en}`, es: `${g.summary.es} ${g.why.es}` },
    // «what is X» / «qué es X» beats the generic «what is Gecko Learn» answer (a phrase scores 3, a word 2).
    kw: [
      ...g.kw,
      ...g.kw.flatMap((k) => [
        `what is ${k}`,
        `what is the ${k}`,
        `what is a ${k}`,
        `what is an ${k}`,
        `que es ${k}`,
        `que es el ${k}`,
        `que es la ${k}`,
        `que es un ${k}`,
        `que es una ${k}`,
      ]),
    ],
    acciones: ['abrir_ejemplo'],
  })
}

export function normalizar(texto) {
  return String(texto ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function puntaje(entrada, q) {
  const palabras = new Set(q.split(' '))
  let p = 0
  for (const kw of entrada.kw) {
    const k = normalizar(kw)
    if (!k) continue
    if (k.includes(' ')) {
      if (q.includes(k)) p += 3
    } else if (palabras.has(k)) p += 2
    else if (k.length >= 5 && q.includes(k)) p += 1
  }
  for (const lang of ['en', 'es']) {
    if (normalizar(entrada.q[lang]) === q) p += 10
  }
  return p
}

/**
 * Finds the best answer for a typed question (any language). Returns null when nothing matches, so the caller can
 * show the fallback with the topic list instead of guessing.
 */
export function buscarRespuesta(pregunta) {
  const q = normalizar(pregunta)
  if (!q) return null
  let mejor = null
  let mejorP = 0
  for (const entrada of KB) {
    const p = puntaje(entrada, q)
    if (p > mejorP) {
      mejor = entrada
      mejorP = p
    }
  }
  return mejorP >= 2 ? mejor : null
}

export function entradaPorId(id) {
  return KB.find((e) => e.id === id) ?? null
}

/** The buttons of an entry, in the given language. Unknown ids are dropped (the route list is closed). */
export function accionesDe(entrada, lang) {
  const l = lang === 'es' ? 'es' : 'en'
  const leccionBtn = entrada?.leccion
    ? [
        {
          id: 'leccion',
          label: l === 'es' ? 'Abrir la lección' : 'Open the lesson',
          route: null,
          action: 'open_lesson',
          leccion: entrada.leccion,
        },
      ]
    : []
  return [
    ...leccionBtn,
    ...(entrada?.acciones ?? [])
      .map((id) => ({ id, ...ACCIONES[id] }))
      .filter((a) => a.route || a.action)
      .map((a) => ({ id: a.id, label: a.label[l], route: a.route ?? null, action: a.action ?? null })),
  ]
}

/** Suggested questions for the screen the user is on. */
export function sugerenciasPara(ruta) {
  const r = String(ruta ?? '')
  if (r.startsWith('/proyecto/'))
    return [
      'por-que-color',
      'g-feature_research',
      'liquidez',
      'seguir-creador',
      'que-mide',
      'g-token_2022',
      'rugpull',
      'consejo',
    ]
  if (r.startsWith('/rules'))
    return ['g-feature_my_rules', 'mis-reglas', 'perfiles', 'regla-numeros', 'gt-score', 'memo']
  if (r.startsWith('/watch'))
    return ['avisos', 'g-feature_watch', 'g-feature_follow_wallet', 'g-feature_prepare_sale', 'gratis']
  if (r.startsWith('/carteras') || r.startsWith('/cartera/'))
    return ['seguir-cartera', 'seguir-seguro', 'mayores', 'g-liquidity_pool', 'g-wrapped_token', 'ver-cartera']
  if (r.startsWith('/vender/'))
    return ['g-feature_prepare_sale', 'vender', 'g-slippage', 'g-dex_vs_cex', 'billetera', 'devnet']
  if (r.startsWith('/settings'))
    return ['ajustes', 'billetera', 'g-wallet_seed', 'g-sol_gas', 'g-staking', 'devnet', 'privacidad', 'recorrido']
  return [
    'g-how_gecko_learn_works',
    'g-gecko_chameleon',
    'g-solana',
    'g-staking',
    'g-dex_vs_cex',
    'empezar',
    'buscar',
    'g-wallet_seed',
    'consejo',
  ]
}

/** Every route an answer can open (for the whitelist check). */
export function rutasPermitidas() {
  return new Set(
    Object.values(ACCIONES)
      .map((a) => a.route)
      .filter(Boolean),
  )
}

const TONO = { verde: 'ok', green: 'ok', amarillo: 'ojo', yellow: 'ojo', rojo: 'salir', red: 'salir' }

/**
 * Plain-words summary of ONE token's verdict, built only from the server's report (the phone never judges).
 * Returns the gecko tone and up to 2 sentences; educational, never «buy» or «sell».
 */
export function resumenToken(ctx, lang) {
  const es = lang === 'es'
  const tono = TONO[ctx?.global] ?? 'gris'
  const nombre = ctx?.nombre || (es ? 'Este token' : 'This token')
  const malas = (ctx?.areas ?? []).filter((a) => a.color === 'rojo').map((a) => a.titulo)
  const ojo = (ctx?.areas ?? []).filter((a) => a.color === 'amarillo').map((a) => a.titulo)
  const lista = (xs) => xs.slice(0, 3).join(', ')
  // «4 of 6 checks OK», the same count the Token health header shows (never the opaque «/100», QA 2 2026-12-14).
  const areasCtx = Array.isArray(ctx?.areas) ? ctx.areas : []
  const okN = areasCtx.filter((a) => TONO[String(a?.color ?? '').toLowerCase()] === 'ok').length
  const cuenta = areasCtx.length
    ? es
      ? `${okN} de ${areasCtx.length} áreas OK`
      : `${okN} of ${areasCtx.length} checks OK`
    : null
  let texto
  if (tono === 'gris') {
    texto = es
      ? `${nombre} sale gris: faltan datos para juzgarlo, y lo que falta nunca se pinta verde.`
      : `${nombre} is grey: data is missing to judge it, and missing data is never painted green.`
  } else if (tono === 'ok') {
    texto = es
      ? `${nombre} pasó tus reglas${cuenta ? ` (${cuenta})` : ''}. Revisa igual lo que la API no puede ver en «¿Qué mide?».`
      : `${nombre} passed your rules${cuenta ? ` (${cuenta})` : ''}. Still check what the API cannot see in «What does it measure?».`
  } else {
    const color = es ? (tono === 'salir' ? 'rojo' : 'amarillo') : tono === 'salir' ? 'red' : 'yellow'
    const partes = []
    if (malas.length) partes.push(es ? `${lista(malas)} en rojo` : `${lista(malas)} red`)
    if (ojo.length) partes.push(es ? `${lista(ojo)} en amarillo` : `${lista(ojo)} yellow`)
    if (ctx?.rugRojo) partes.push(es ? 'aviso rojo de rugpull' : 'a red rug-pull warning')
    if (ctx?.gtBajo) partes.push(es ? 'GT Score bajo tu mínimo' : 'GT Score below your minimum')
    const porque = partes.length ? (es ? ` Motivos: ${partes.join('; ')}.` : ` Reasons: ${partes.join('; ')}.`) : ''
    texto = es
      ? `${nombre} está en ${color}${cuenta ? ` (${cuenta})` : ''} con tus reglas.${porque}`
      : `${nombre} is ${color}${cuenta ? ` (${cuenta})` : ''} under your rules.${porque}`
  }
  return { tono, texto }
}
