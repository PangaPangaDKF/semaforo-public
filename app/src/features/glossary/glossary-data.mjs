/**
 * Tap-to-Learn glossary (owner 2026-12-14: «que cada icono … el usuario lo seleccione y que gecko le defina … y un
 * artículo explicando»). ONE source: the lesson sheet shows these entries and the Gecko assistant (gecko-kb.mjs) and
 * its MCP server answer «what is X?» from the same text, so they never contradict each other.
 *
 * Rules (tests/glossary.test.mjs): English first, Spanish with the same fields; «Coingecko» spelled like this; never
 * buy/sell advice; `url` is null or an https link found on coingecko.com / its help centre (search of 2026-12-14),
 * never guessed. Numbers quoted here are the app's own thresholds (web/core/semaforo.mjs, historia.mjs, pools.mjs).
 */

const CG = 'https://www.coingecko.com/learn/'

export const GLOSARIO = [
  {
    id: 'memecoin',
    tone: 'ojo',
    term: { en: 'Memecoin', es: 'Memecoin' },
    summary: {
      en: 'A token born from a joke, a meme or a community, usually with no product or income behind it. Its price moves on hype and attention.',
      es: 'Un token nacido de un chiste, un meme o una comunidad, casi siempre sin producto ni ingresos detrás. Su precio se mueve por moda y atención.',
    },
    how: {
      en: 'On Solana anyone can launch one in minutes on a launchpad like pump.fun or LetsBONK. Early buyers get in cheap; the price rises while new people arrive and falls when attention moves on.',
      es: 'En Solana cualquiera puede lanzar una en minutos en un launchpad como pump.fun o LetsBONK. Los primeros compran barato; el precio sube mientras llega gente nueva y cae cuando la atención se va.',
    },
    why: {
      en: 'Most memecoins lose almost all their value. Knowing a token is a memecoin tells you its price depends on people, not on a business.',
      es: 'La mayoría de las memecoins pierden casi todo su valor. Saber que un token es una memecoin te dice que su precio depende de la gente, no de un negocio.',
    },
    redFlag: {
      en: 'In Gecko Learn: the Memecoin chip plus a red «Who holds it» or a rug-pull warning. The API cannot see snipers or bundled buys.',
      es: 'En Gecko Learn: la etiqueta Memecoin junto a «Quién lo tiene» en rojo o un aviso de rugpull. La API no ve snipers ni compras en bloque.',
    },
    url: `${CG}memecoin-supercycle-crypto`,
    kw: ['memecoin', 'meme coin', 'meme', 'pump.fun', 'launchpad', 'hype'],
  },
  {
    id: 'liquidity_pool',
    tone: 'ok',
    term: { en: 'Liquidity pool (LP)', es: 'Pool de liquidez (LP)' },
    summary: {
      en: 'A shared pot of two tokens (for example the token + SOL or USDC) on a Solana exchange. You trade against the pot, not against a person.',
      es: 'Un fondo común con dos tokens (por ejemplo el token + SOL o USDC) en un exchange de Solana. Operas contra el fondo, no contra una persona.',
    },
    how: {
      en: 'People deposit both tokens into the pool on exchanges like Raydium, Meteora or Orca. When you sell, your tokens go in and USDC or SOL comes out; the pool moves the price by itself.',
      es: 'La gente deposita los dos tokens en el pool en exchanges como Raydium, Meteora u Orca. Cuando vendes, tus tokens entran y sale USDC o SOL; el pool mueve el precio por sí solo.',
    },
    why: {
      en: 'The money in the pools is what lets you get out. An LP wallet among the top holders is that pool, not a person.',
      es: 'El dinero de los pools es lo que te permite salir. Una cartera LP entre los mayores dueños es ese pool, no una persona.',
    },
    redFlag: {
      en: 'Under $10,000 in its best pool, or a pool that claims more money than the whole token is worth (Gecko Learn does not count those).',
      es: 'Menos de $10,000 en su mejor pool, o un pool que dice tener más dinero que lo que vale todo el token (Gecko Learn no los cuenta).',
    },
    url: `${CG}liquidity-pools-crypto-defi`,
    // «liquidity pool» / «LP» questions reach the app answer `liquidez`, which opens this same lesson.
    kw: ['amm', 'automated market maker', 'creador de mercado'],
  },
  {
    id: 'slippage',
    tone: 'ojo',
    term: { en: 'Slippage / price impact', es: 'Slippage / impacto en el precio' },
    summary: {
      en: 'The gap between the price you see and the price you get. The bigger your trade compared to the pool, the bigger the gap.',
      es: 'La diferencia entre el precio que ves y el precio que recibes. Cuanto más grande es tu operación comparada con el pool, mayor la diferencia.',
    },
    how: {
      en: 'Each token you sell into a pool makes the next one cheaper. In a $14,000 pool a $500 sale moves the price about 6.5%; in a $1.4M pool it moves it about 0.1%.',
      es: 'Cada token que vendes en un pool abarata el siguiente. En un pool de $14,000 una venta de $500 mueve el precio cerca de 6.5%; en uno de $1.4M lo mueve cerca de 0.1%.',
    },
    why: {
      en: 'Thin pools mean you receive much less USDC than the screen price suggests. It is a hidden cost of getting out.',
      es: 'Los pools delgados hacen que recibas mucho menos USDC del que sugiere el precio en pantalla. Es un costo oculto de salir.',
    },
    redFlag: {
      en: 'A price impact of 2% or more on «Prepare sale» (5% or more is high), or «High slippage» on the pools card.',
      es: 'Un impacto de 2% o más en «Preparar venta» (5% o más es alto), o «Slippage alto» en la tarjeta de pools.',
    },
    url: `${CG}slippage-crypto`,
    kw: ['slippage', 'price impact', 'impacto', 'deslizamiento'],
  },
  {
    id: 'rugpull',
    tone: 'salir',
    term: { en: 'Rug pull', es: 'Rugpull' },
    summary: {
      en: 'A scam where the people behind a token take the money and leave: they sell everything, drain the pool or abandon it.',
      es: 'Una estafa en la que quienes están detrás de un token se llevan el dinero y se van: venden todo, vacían el pool o lo abandonan.',
    },
    how: {
      en: 'The token is pushed with hype, buyers arrive, then the creator or big wallets sell into the pool or pull the liquidity. The price falls 90% or more and trading stops.',
      es: 'Se empuja el token con moda, llegan compradores y luego el creador o las carteras grandes venden en el pool o retiran la liquidez. El precio cae 90% o más y se deja de operar.',
    },
    why: {
      en: 'Once it happens there is usually nobody left to sell to. The early signs show on-chain before the end.',
      es: 'Cuando ocurre normalmente ya no queda a quién venderle. Las primeras señales se ven on-chain antes del final.',
    },
    redFlag: {
      en: 'The rug-pull banner: a fall of 90%+ from its peak, under $10,000 in pools, 7+ days without trades, the creator selling, or holders halving.',
      es: 'El aviso de rugpull: caída de 90%+ desde su máximo, menos de $10,000 en pools, 7+ días sin operar, el creador vendiendo o la mitad de los dueños yéndose.',
    },
    url: `${CG}how-to-identify-and-protect-from-rug-pull-crypto-scam`,
    kw: ['rugpull', 'rug pull', 'rug', 'scam', 'estafa'],
  },
  {
    id: 'mint_freeze',
    tone: 'salir',
    term: { en: 'Mint & freeze authority', es: 'Autoridad de mint y freeze' },
    summary: {
      en: 'Two keys a Solana token can keep. Mint authority can print new tokens; freeze authority can lock your balance so you cannot sell.',
      es: 'Dos llaves que un token de Solana puede conservar. La de mint puede imprimir tokens nuevos; la de freeze puede bloquear tu saldo para que no puedas vender.',
    },
    how: {
      en: 'Every SPL token is created with these keys. Safe launches revoke them (they say «no»). If someone still holds them, they can dilute or freeze holders at any time.',
      es: 'Todo token SPL se crea con estas llaves. Los lanzamientos seguros las revocan (dicen «no»). Si alguien aún las tiene, puede diluir o congelar a los dueños cuando quiera.',
    },
    why: {
      en: 'Printing tokens makes yours worth less; freezing makes them impossible to sell. Both are checked before anything else.',
      es: 'Imprimir tokens hace que los tuyos valgan menos; congelar hace imposible venderlos. Ambas se revisan antes que nada.',
    },
    redFlag: {
      en: '«Token rules» shows «freeze: yes» (the area turns red) or «mint: yes» (at least yellow). Unknown keys stay yellow, never green.',
      es: '«Reglas del token» muestra «freeze: sí» (el área se pone roja) o «mint: sí» (al menos amarilla). Si no se sabe, queda amarilla, nunca verde.',
    },
    url: `${CG}how-to-identify-and-protect-from-rug-pull-crypto-scam`,
    kw: ['mint authority', 'freeze authority', 'freeze', 'congelar', 'autoridad', 'authority'],
  },
  {
    id: 'gt_score',
    tone: 'gris',
    term: { en: 'GT Score', es: 'GT Score' },
    summary: {
      en: "GeckoTerminal's own 0–100 health score for a token. Gecko Learn shows it as a second opinion.",
      es: 'La nota de salud de GeckoTerminal, de 0 a 100, para un token. Gecko Learn la muestra como segunda opinión.',
    },
    how: {
      en: 'It weighs pool activity (liquidity, volume, traders) and token safety signals; strength in one part can offset weakness in another. 70–100 reads healthy, 50–70 needs a closer look, under 50 is low.',
      es: 'Pondera la actividad de los pools (liquidez, volumen, operadores) y señales de seguridad del token; lo fuerte en una parte puede compensar lo débil en otra. 70–100 es sano, 50–70 pide mirar mejor, menos de 50 es bajo.',
    },
    why: {
      en: 'It includes signals our checks do not see. It never predicts the price and is not a guarantee either way.',
      es: 'Incluye señales que nuestras revisiones no ven. Nunca predice el precio y no es garantía en ningún sentido.',
    },
    redFlag: {
      en: 'A GT Score under your «Minimum GT Score» in My rules: the verdict can then never be green.',
      es: 'Un GT Score bajo tu «GT Score (GeckoTerminal) mínimo» en Mis reglas: entonces el veredicto nunca puede ser verde.',
    },
    url: 'https://support.coingecko.com/hc/en-us/articles/38381394237593-What-is-the-GT-Score-How-is-the-GT-Score-calculated',
    kw: ['gt score', 'geckoterminal score', 'gt'],
  },
  {
    id: 'ath',
    tone: 'ojo',
    term: { en: 'All-time high (ATH)', es: 'Máximo histórico (ATH)' },
    summary: {
      en: 'The highest price a token ever reached. «99% below its ATH» means it is worth 1% of its best moment.',
      es: 'El precio más alto que un token alcanzó jamás. «99% bajo su ATH» significa que vale el 1% de su mejor momento.',
    },
    how: {
      en: 'Coingecko records the peak and its date. A token that fell 99% has to grow 100 times just to get back there.',
      es: 'Coingecko guarda el máximo y su fecha. Un token que cayó 99% tiene que crecer 100 veces solo para volver ahí.',
    },
    why: {
      en: 'A big fall can be old history (many large coins fell and recovered) or the sign of a dead token. Cheap does not mean safe.',
      es: 'Una gran caída puede ser historia vieja (muchos tokens grandes cayeron y se recuperaron) o la señal de un token muerto. Barato no significa seguro.',
    },
    redFlag: {
      en: 'A fall of 95%+ with thin pools or no recent trades: that combination feeds the rug-pull warning.',
      es: 'Una caída de 95%+ con pools delgados o sin operaciones recientes: esa combinación alimenta el aviso de rugpull.',
    },
    url: null,
    kw: ['ath', 'all time high', 'maximo historico', 'maximo', 'peak'],
  },
  {
    id: 'creator_wallet',
    tone: 'ojo',
    term: { en: 'Creator wallet', es: 'Cartera del creador' },
    summary: {
      en: 'The wallet that launched the token, when Coingecko can identify it. What it does with its tokens says a lot.',
      es: 'La cartera que lanzó el token, cuando Coingecko puede identificarla. Lo que hace con sus tokens dice mucho.',
    },
    how: {
      en: 'Gecko Learn reads how much the creator holds and its latest trades. You can follow that wallet read-only: no connection, no fees.',
      es: 'Gecko Learn lee cuánto tiene el creador y sus últimas operaciones. Puedes seguir esa cartera en modo lectura: sin conectar nada y sin comisiones.',
    },
    why: {
      en: 'A creator selling is one of the strongest rug-pull signs. A creator holding a large share can move the price alone.',
      es: 'Un creador vendiendo es una de las señales más fuertes de rugpull. Un creador con una parte grande puede mover el precio solo.',
    },
    redFlag: {
      en: '«The developer» red because the creator sold, or yellow because it holds more than your «Max creator holding (%)».',
      es: '«El desarrollador» en rojo porque el creador vendió, o en amarillo porque tiene más que tu «Máx. que tenga el creador (%)».',
    },
    url: `${CG}how-to-identify-and-protect-from-rug-pull-crypto-scam`,
    kw: ['creator', 'creador', 'developer', 'desarrollador', 'dev wallet', 'deployer'],
  },
  {
    id: 'top_holders',
    tone: 'ojo',
    term: { en: 'Top holders & whales', es: 'Mayores dueños y ballenas' },
    summary: {
      en: 'The wallets that own the biggest share of a token. Big holders are called whales.',
      es: 'Las carteras que tienen la mayor parte de un token. A los dueños grandes se les llama ballenas.',
    },
    how: {
      en: 'Gecko Learn adds up the share of the top 10 wallets and labels the ones it can: pools (LP), exchanges, the creator. Tap a label to see what it is.',
      es: 'Gecko Learn suma la parte de las 10 carteras más grandes y etiqueta las que puede: pools (LP), exchanges, el creador. Toca una etiqueta para ver qué es.',
    },
    why: {
      en: 'When a few wallets own most of the supply, one of them selling can move the price on its own.',
      es: 'Cuando pocas carteras tienen casi todo, que una venda puede mover el precio por sí sola.',
    },
    redFlag: {
      en: '«Who holds it» yellow or red: the top 10 own more than your limits. Some of them may be pools or exchanges, not people.',
      es: '«Quién lo tiene» en amarillo o rojo: las 10 mayores tienen más que tus límites. Algunas pueden ser pools o exchanges, no personas.',
    },
    url: `${CG}how-to-identify-and-protect-from-rug-pull-crypto-scam`,
    kw: ['whale', 'ballena', 'top holders', 'whales', 'ballenas', 'top 10', 'holders', 'duenos', 'concentracion'],
  },
  {
    id: 'market_age',
    tone: 'ojo',
    term: { en: 'Pool age', es: 'Edad del pool' },
    summary: {
      en: 'How long the token has had a real market: the age of its oldest pool with money in it.',
      es: 'Cuánto tiempo lleva el token con un mercado real: la edad de su pool más antiguo con dinero.',
    },
    how: {
      en: 'Gecko Learn takes the oldest pool above your «Red if liquidity is below (USD)» number. A token minutes old has no history to check.',
      es: 'Gecko Learn toma el pool más antiguo por encima de tu número de «Rojo si la liquidez baja de (USD)». Un token de minutos no tiene historia que revisar.',
    },
    why: {
      en: 'Most scams happen in the first hours or days. Age alone proves nothing, but a brand-new token is the hardest to judge.',
      es: 'La mayoría de las estafas ocurren en las primeras horas o días. La edad sola no prueba nada, pero un token recién nacido es el más difícil de juzgar.',
    },
    redFlag: {
      en: '«Market» yellow because it is younger than your «Minimum market age (days)».',
      es: '«Mercado» en amarillo porque es más joven que tu «Mercado con al menos (días)».',
    },
    url: `${CG}how-to-track-new-tokens-onchain`,
    kw: ['pool age', 'edad', 'age', 'new token', 'token nuevo', 'antiguedad'],
  },
  {
    id: 'sell_pressure',
    tone: 'ojo',
    term: { en: 'Sell pressure', es: 'Presión de venta' },
    summary: {
      en: 'How much of the recent trading money was selling. More sellers than buyers pushes the price down.',
      es: 'Cuánto del dinero operado hace poco fue venta. Más vendedores que compradores empuja el precio hacia abajo.',
    },
    how: {
      en: 'Gecko Learn reads the latest trades and adds the dollars sold and bought. The green-red bar in search shows buys vs sells of the last 24 hours.',
      es: 'Gecko Learn lee las últimas operaciones y suma los dólares vendidos y comprados. La barra verde-roja de la búsqueda muestra compras contra ventas de las últimas 24 horas.',
    },
    why: {
      en: 'Strong selling can mean insiders are leaving and new buyers are their exit liquidity.',
      es: 'Mucha venta puede significar que quienes están dentro se van y los nuevos compradores son su liquidez de salida.',
    },
    redFlag: {
      en: '«Activity» yellow: the sell share is above your «Max recent sell share (%)».',
      es: '«Actividad» en amarillo: la parte vendida supera tu «Máx. porcentaje de ventas recientes (%)».',
    },
    url: `${CG}what-is-exit-liquidity-crypto-and-how-to-protect-yourself`,
    kw: ['sell pressure', 'presion de venta', 'sellers', 'vendedores', 'exit liquidity', 'liquidez de salida'],
  },
  {
    id: 'onchain_memo',
    tone: 'ok',
    term: { en: 'On-chain memo', es: 'Memo on-chain' },
    summary: {
      en: 'A short note written into a Solana transaction. Gecko Learn uses it to stamp a fingerprint of your rules, not the rules themselves.',
      es: 'Una nota corta escrita dentro de una transacción de Solana. Gecko Learn la usa para sellar una huella de tus reglas, no las reglas.',
    },
    how: {
      en: 'The app turns your 8 numbers into a hash (a fingerprint) and you sign a Memo transaction with it. The network fee is about 0.000005 SOL and is shown before signing.',
      es: 'La app convierte tus 8 números en un hash (una huella) y tú firmas una transacción Memo con él. La comisión de red es cerca de 0.000005 SOL y se muestra antes de firmar.',
    },
    why: {
      en: 'Anyone can later prove which rules you used, and nobody learns the rules from the hash.',
      es: 'Cualquiera puede probar después qué reglas usaste, y nadie aprende las reglas a partir del hash.',
    },
    redFlag: {
      en: 'Only sign it from your own wallet screen; Gecko Learn never holds your keys and never asks for them.',
      es: 'Fírmalo solo desde la pantalla de tu billetera; Gecko Learn nunca guarda tus llaves ni te las pide.',
    },
    url: null,
    kw: ['memo', 'on chain memo', 'hash', 'huella', 'save my rules', 'guardar mis reglas'],
  },
  {
    id: 'devnet',
    tone: 'gris',
    term: { en: 'Mainnet & devnet', es: 'Mainnet y devnet' },
    summary: {
      en: 'Mainnet is the real Solana network with real money. Devnet is a practice copy where tokens are free and worth nothing.',
      es: 'Mainnet es la red real de Solana, con dinero real. Devnet es una copia de práctica donde los tokens son gratis y no valen nada.',
    },
    how: {
      en: 'You choose the network in Settings. On devnet a sale is only a simulation with a real mainnet quote, and the faucet gives free test SOL.',
      es: 'Eliges la red en Ajustes. En devnet una venta es solo una simulación con una cotización real de mainnet, y el faucet da SOL de prueba gratis.',
    },
    why: {
      en: 'Practising on devnet lets you learn signing without risking money.',
      es: 'Practicar en devnet te deja aprender a firmar sin arriesgar dinero.',
    },
    redFlag: {
      en: 'Check the network chip (Mainnet / Devnet) before you sign anything.',
      es: 'Revisa la etiqueta de red (Mainnet / Devnet) antes de firmar cualquier cosa.',
    },
    url: null,
    kw: ['devnet', 'mainnet', 'testnet', 'red de prueba', 'faucet', 'network', 'red'],
  },
  {
    id: 'dex',
    tone: 'ok',
    term: { en: 'DEX (Raydium, Meteora, Orca)', es: 'DEX (Raydium, Meteora, Orca)' },
    summary: {
      en: 'A decentralized exchange: a program on Solana where people trade against pools, with no company holding their money.',
      es: 'Un exchange descentralizado: un programa en Solana donde la gente opera contra pools, sin una empresa que guarde su dinero.',
    },
    how: {
      en: 'Raydium, Meteora, Orca and PumpSwap each host many pools. Jupiter is an aggregator: it splits your trade across them to find the best price.',
      es: 'Raydium, Meteora, Orca y PumpSwap tienen muchos pools cada uno. Jupiter es un agregador: reparte tu operación entre ellos para buscar el mejor precio.',
    },
    why: {
      en: 'The pools card shows which DEX holds the money. Liquidity spread over several pools is easier to exit than one thin pool.',
      es: 'La tarjeta de pools muestra en qué DEX está el dinero. La liquidez repartida en varios pools es más fácil de usar para salir que un solo pool delgado.',
    },
    redFlag: {
      en: 'All the credible liquidity in ONE small pool: if it empties, selling gets hard.',
      es: 'Toda la liquidez creíble en UN solo pool pequeño: si se vacía, vender se vuelve difícil.',
    },
    url: `${CG}what-is-an-automated-market-maker-amm`,
    kw: ['dex', 'exchange', 'raydium', 'meteora', 'orca', 'pumpswap', 'jupiter', 'aggregator', 'agregador'],
  },
  {
    id: 'liquidity',
    tone: 'ok',
    term: { en: 'Liquidity', es: 'Liquidez' },
    summary: {
      en: 'How easily a token can be turned into money without moving its price. It is the total money in its pools.',
      es: 'Qué tan fácil se puede convertir un token en dinero sin mover su precio. Es el dinero total en sus pools.',
    },
    how: {
      en: 'Gecko Learn uses the best pool for the «Market» area and adds up only credible pools on the pools card.',
      es: 'Gecko Learn usa el mejor pool para el área «Mercado» y suma solo los pools creíbles en la tarjeta de pools.',
    },
    why: {
      en: 'A big price with little liquidity is a number you may never be able to cash.',
      es: 'Un precio alto con poca liquidez es un número que quizá nunca puedas cobrar.',
    },
    redFlag: {
      en: '«Market» red: the best pool holds less than your «Red if liquidity is below (USD)».',
      es: '«Mercado» en rojo: el mejor pool tiene menos que tu «Rojo si la liquidez baja de (USD)».',
    },
    url: `${CG}liquidity-crypto`,
    kw: ['liquidity', 'liquidez', 'money in pools', 'dinero en pools'],
  },
  {
    id: 'token_2022',
    tone: 'ojo',
    term: { en: 'Token-2022 (token extensions)', es: 'Token-2022 (extensiones de token)' },
    summary: {
      en: 'The newer Solana token program. Its creator can switch on extra powers, like a transfer fee or a permanent delegate.',
      es: 'El programa de tokens más nuevo de Solana. Su creador puede encender poderes extra, como una comisión por transferencia o un delegado permanente.',
    },
    how: {
      en: '«Research this token» reads the mint account straight from Solana and lists each power: High (a permanent delegate, a real fee, an active hook, frozen by default, paused), Watch (a fee or hook an authority can switch on) or Info.',
      es: '«Investigar este token» lee la cuenta del mint directo de Solana y lista cada poder: Alto (delegado permanente, comisión real, hook activo, congelado por defecto, pausado), Vigilar (una comisión o hook que una autoridad puede encender) o Info.',
    },
    why: {
      en: 'Coingecko does not flag these powers. A permanent delegate can move or burn tokens from any holder; regulated stablecoins use it for legal seizures.',
      es: 'Coingecko no marca estos poderes. Un delegado permanente puede mover o quemar tokens de cualquier dueño; las stablecoins reguladas lo usan para embargos legales.',
    },
    redFlag: {
      en: 'A memecoin with a permanent delegate, a transfer fee or an active transfer hook.',
      es: 'Una memecoin con delegado permanente, comisión por transferencia o hook de transferencia activo.',
    },
    url: 'https://solana.com/docs/tokens/extensions',
    kw: [
      'token-2022',
      'token 2022',
      'token extensions',
      'extensiones',
      'permanent delegate',
      'delegado permanente',
      'transfer fee',
      'transfer hook',
    ],
  },
  {
    id: 'feature_book_lessons',
    ask: { en: 'How do the 📖 lessons work?', es: '¿Cómo funcionan las lecciones 📖?' },
    tone: 'ok',
    term: { en: 'The 📖 lessons', es: 'Las lecciones 📖' },
    summary: {
      en: 'Every 📖 icon opens a short Gecko lesson about the word next to it.',
      es: 'Cada icono 📖 abre una lección corta del gecko sobre la palabra que tiene al lado.',
    },
    how: {
      en: 'Each lesson has a summary, how Gecko Learn checks it, why it matters and a red flag. Some link a full guide on Coingecko or Solana.',
      es: 'Cada lección tiene un resumen, cómo lo revisa Gecko Learn, por qué importa y una señal de alerta. Algunas enlazan una guía completa en Coingecko o Solana.',
    },
    why: {
      en: 'Crypto words hide real risks. Learning them one tap at a time makes the colours make sense.',
      es: 'Las palabras cripto esconden riesgos reales. Aprenderlas de un toque a la vez hace que los colores tengan sentido.',
    },
    redFlag: {
      en: 'If a term in a verdict confuses you, open its 📖 before you decide anything.',
      es: 'Si una palabra de un veredicto te confunde, abre su 📖 antes de decidir nada.',
    },
    url: null,
    kw: [
      'lesson',
      'lección',
      'leccion',
      'book icon',
      'icono del libro',
      'book',
      'libro',
      'glossary',
      'glosario',
      'learn',
      'aprender',
    ],
  },
  {
    id: 'feature_research',
    ask: { en: 'How does «Research this token» work?', es: '¿Cómo funciona «Investigar este token»?' },
    tone: 'ok',
    term: { en: 'Research this token', es: 'Investigar este token' },
    summary: {
      en: 'The Gecko runs a short research on one token: its story, news, guides, X accounts and its mint account on Solana.',
      es: 'El gecko hace una investigación corta de un token: su historia, noticias, guías, cuentas de X y su cuenta del mint en Solana.',
    },
    how: {
      en: 'It reads the Coingecko page and news, reads the mint on a Solana RPC, compares both, and picks what to learn first from your verdict. Each step shows ✓, – or ✕.',
      es: 'Lee la página y las noticias de Coingecko, lee el mint en un RPC de Solana, compara ambos y elige qué aprender primero según tu veredicto. Cada paso muestra ✓, – o ✕.',
    },
    why: {
      en: 'Two sources are better than one: when Coingecko and the chain disagree, the chain wins.',
      es: 'Dos fuentes son mejor que una: cuando Coingecko y la cadena no coinciden, gana la cadena.',
    },
    redFlag: {
      en: 'No news about the token itself, or X accounts that never show the mint address.',
      es: 'Ninguna noticia sobre el token mismo, o cuentas de X que nunca muestran la dirección del mint.',
    },
    url: null,
    kw: [
      'research',
      'investigar',
      'investigación',
      'investigacion',
      'news',
      'noticias',
      'on-chain check',
      'revisión on-chain',
    ],
  },
  {
    id: 'feature_watch',
    ask: { en: 'How does Watch work?', es: '¿Cómo funciona Vigilar?' },
    tone: 'ok',
    term: { en: 'Watch', es: 'Vigilar' },
    summary: {
      en: 'Watch saves a token to your Watchlist and keeps checking its colour against your rules.',
      es: 'Vigilar guarda un token en tus Vigilancias y sigue revisando su color con tus reglas.',
    },
    how: {
      en: 'You can watch up to 20 tokens for free. With alerts on, the phone re-checks them in the background every 15 minutes or more (Android decides when) and warns you when one turns yellow or red.',
      es: 'Puedes vigilar hasta 20 tokens gratis. Con las alertas activas, el teléfono los revisa en segundo plano cada 15 minutos o más (Android decide cuándo) y te avisa si uno pasa a amarillo o rojo.',
    },
    why: {
      en: 'Tokens change fast: a creator can sell or a pool can empty after you looked.',
      es: 'Los tokens cambian rápido: un creador puede vender o un pool puede vaciarse después de que lo miraste.',
    },
    redFlag: {
      en: 'A watched token that jumps from green to red in one check.',
      es: 'Un token vigilado que salta de verde a rojo en una sola revisión.',
    },
    url: null,
    kw: ['watch', 'vigilar', 'watchlist', 'vigilancias', 'alerts', 'alertas', 'avisos', 'notification', 'notificación'],
  },
  {
    id: 'feature_follow_wallet',
    ask: { en: 'How does Follow wallet work?', es: '¿Cómo funciona Seguir cartera?' },
    tone: 'ok',
    term: { en: 'Follow wallet', es: 'Seguir cartera' },
    summary: {
      en: 'Follow a creator or big-holder wallet, read-only: no wallet connection and no fees.',
      es: 'Sigue la cartera de un creador o de un dueño grande, solo lectura: sin conectar billetera y sin comisiones.',
    },
    how: {
      en: 'Up to 5 wallets for free. They join your alerts, so the Gecko warns you when a followed wallet moves.',
      es: 'Hasta 5 carteras gratis. Entran en tus alertas, así el gecko te avisa cuando una cartera seguida se mueve.',
    },
    why: {
      en: 'Creators and whales often move before the price does.',
      es: 'Los creadores y las ballenas suelen moverse antes que el precio.',
    },
    redFlag: {
      en: 'The creator wallet sending tokens to exchanges or many new wallets.',
      es: 'La cartera del creador enviando tokens a exchanges o a muchas carteras nuevas.',
    },
    url: null,
    kw: ['follow wallet', 'seguir cartera', 'follow', 'seguir', 'track wallet', 'whale wallet', 'cartera del creador'],
  },
  {
    id: 'feature_my_rules',
    ask: { en: 'How do «My rules» work?', es: '¿Cómo funcionan «Mis reglas»?' },
    tone: 'ok',
    term: { en: 'My rules', es: 'Mis reglas' },
    summary: {
      en: 'Eight numbers that decide every colour: you choose how strict the Gecko is.',
      es: 'Ocho números que deciden cada color: tú eliges qué tan estricto es el gecko.',
    },
    how: {
      en: 'Start from Cautious, Normal or Risky, then change any number in the «My rules» tab. Every verdict and alert follows them. You can also save them on-chain with a memo.',
      es: 'Empieza con Prudente, Normal o Arriesgado y cambia cualquier número en la pestaña «Mis reglas». Cada veredicto y alerta los sigue. También puedes guardarlos on-chain con un memo.',
    },
    why: {
      en: 'Risk is personal. The same token can be yellow for a careful user and green for a risky one, never green on missing data.',
      es: 'El riesgo es personal. El mismo token puede ser amarillo para alguien prudente y verde para alguien arriesgado, nunca verde si faltan datos.',
    },
    redFlag: {
      en: 'Loosening your rules only to make a token you like turn green.',
      es: 'Aflojar tus reglas solo para que un token que te gusta se ponga verde.',
    },
    url: null,
    kw: [
      'my rules',
      'mis reglas',
      'rules',
      'reglas',
      'cautious',
      'prudente',
      'risky',
      'arriesgado',
      'profile',
      'perfil',
    ],
  },
  {
    id: 'feature_prepare_sale',
    ask: { en: 'How does Prepare sale work?', es: '¿Cómo funciona Preparar venta?' },
    tone: 'ok',
    term: { en: 'Prepare sale', es: 'Preparar venta' },
    summary: {
      en: 'When you tap Sell on a token or an alert, Gecko Learn prepares an unsigned Jupiter sale to USDC. Your wallet always signs.',
      es: 'Al tocar Vender en un token o una alerta, Gecko Learn prepara una venta de Jupiter a USDC sin firmar. Tu billetera siempre firma.',
    },
    how: {
      en: 'Jupiter quotes the sale, the Gecko shows what you receive and warns when the price impact is 2% or more (red from 5%). On devnet it is only a simulation.',
      es: 'Jupiter cotiza la venta, el gecko muestra lo que recibes y avisa cuando el impacto en el precio es 2% o más (rojo desde 5%). En devnet es solo una simulación.',
    },
    why: {
      en: 'Gecko Learn never holds your keys or your money; you see the cost before you sign.',
      es: 'Gecko Learn nunca guarda tus llaves ni tu dinero; ves el costo antes de firmar.',
    },
    redFlag: {
      en: 'A high price impact means a thin pool: selling all at once costs you a lot.',
      es: 'Un impacto alto en el precio significa un pool delgado: vender todo de una vez te cuesta mucho.',
    },
    url: null,
    kw: ['prepare sale', 'preparar venta', 'sell', 'vender', 'sale', 'venta', 'jupiter quote', 'cotización'],
  },
]

/** The lesson with this id, or null. */
export function leccion(id) {
  return GLOSARIO.find((g) => g.id === id) ?? null
}
