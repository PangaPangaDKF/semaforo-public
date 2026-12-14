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
      en: 'Little money in its best pool (red under $10,000 with the Normal profile; Cautious $50,000, Risky $2,000), or a pool that claims more money than the whole token is worth (Gecko Learn does not count those).',
      es: 'Poco dinero en su mejor pool (rojo bajo $10,000 con el perfil Normal; Prudente $50,000, Arriesgado $2,000), o un pool que dice tener más dinero que lo que vale todo el token (Gecko Learn no los cuenta).',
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
      en: 'Each token you sell into a pool makes the next one cheaper. In a $14,000 pool a $500 sale moves the price about 6.7%; in a $1.4M pool it moves it about 0.1%.',
      es: 'Cada token que vendes en un pool abarata el siguiente. En un pool de $14,000 una venta de $500 mueve el precio cerca de 6.7%; en uno de $1.4M lo mueve cerca de 0.1%.',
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
      en: 'The rug-pull banner looks for a fall of 90%+ from its peak, under $10,000 in pools, 7+ days without trades, the creator selling, or holders halving. One sign is yellow; red needs a decisive sign (under $1,000 in pools, or a 98%+ fall with thin pools) or several strong ones. An old fall alone, on a coin with deep pools that still trades, shows no banner.',
      es: 'El aviso de rugpull busca una caída de 90%+ desde su máximo, menos de $10,000 en pools, 7+ días sin operar, el creador vendiendo o la mitad de los dueños yéndose. Una señal es amarillo; rojo pide una señal decisiva (menos de $1,000 en pools, o una caída de 98%+ con pools delgados) o varias fuertes. Una caída vieja sola, en una moneda con pools hondos que sigue operando, no muestra aviso.',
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
      en: 'It weighs pool activity (liquidity, volume, traders) and token safety signals; strength in one part can offset weakness in another. 70–100 is high, 50–69 medium, under 50 low (high is not a guarantee).',
      es: 'Pondera la actividad de los pools (liquidez, volumen, operadores) y señales de seguridad del token; lo fuerte en una parte puede compensar lo débil en otra. 70–100 es alto, 50–69 medio, menos de 50 bajo (alto no es una garantía).',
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
  {
    id: 'solana',
    tone: 'ok',
    term: { en: 'Solana and SOL', es: 'Solana y SOL' },
    summary: {
      en: 'Solana is a fast, low-cost blockchain launched in 2020. SOL is its native coin: every token in Gecko Learn lives on Solana.',
      es: 'Solana es una blockchain rápida y barata lanzada en 2020. SOL es su moneda nativa: cada token de Gecko Learn vive en Solana.',
    },
    how: {
      en: 'Apps trade SOL as «wrapped SOL» (mint So111…112). Gecko Learn judges it as the native coin: its rules, market, activity and history count; «Who holds it» and «The developer» do not apply.',
      es: 'Las apps operan SOL como «SOL envuelto» (mint So111…112). Gecko Learn lo juzga como la moneda nativa: cuentan sus reglas, mercado, actividad e historia; «Quién lo tiene» y «El creador» no aplican.',
    },
    why: {
      en: 'SOL pays the fees of the whole network and secures it through staking. When SOL moves, every Solana token feels it, so follow its news and upgrades.',
      es: 'SOL paga las comisiones de toda la red y la protege con el staking. Cuando SOL se mueve, todos los tokens de Solana lo sienten, así que sigue sus noticias y actualizaciones.',
    },
    redFlag: {
      en: 'A token called «SOL» or «Solana» with a different mint: it is a copy.',
      es: 'Un token llamado «SOL» o «Solana» con otro mint: es una copia.',
    },
    url: `${CG}what-is-solana-sol-and-how-does-it-work`,
    kw: ['solana', 'sol', 'blockchain', 'layer 1', 'native coin', 'moneda nativa'],
  },
  {
    id: 'sol_gas',
    tone: 'ok',
    term: { en: 'Gas (fees paid in SOL)', es: 'Gas (comisiones en SOL)' },
    summary: {
      en: 'Every Solana transaction pays a small fee in SOL, called gas.',
      es: 'Cada transacción de Solana paga una pequeña comisión en SOL, llamada gas.',
    },
    how: {
      en: 'A base fee of 5,000 lamports per signature (0.000005 SOL), plus an optional priority fee when the network is busy. The fee is charged even if the transaction fails.',
      es: 'Una comisión base de 5.000 lamports por firma (0,000005 SOL), más una comisión de prioridad opcional cuando la red está ocupada. Se cobra aunque la transacción falle.',
    },
    why: {
      en: 'With 0 SOL in your wallet you cannot sell or move any token, even one you own. Keep a little SOL for fees.',
      es: 'Con 0 SOL en tu billetera no puedes vender ni mover ningún token, aunque sea tuyo. Guarda un poco de SOL para comisiones.',
    },
    redFlag: {
      en: 'Someone asking you to send SOL to «unlock» or «activate» your tokens: real fees are paid inside the transaction you sign.',
      es: 'Alguien que te pide enviar SOL para «desbloquear» o «activar» tus tokens: las comisiones reales se pagan dentro de la transacción que firmas.',
    },
    url: 'https://solana.com/docs/core/fees',
    kw: ['gas', 'fee', 'fees', 'comisión', 'comision', 'comisiones', 'lamports', 'priority fee', 'transaction fee'],
  },
  {
    id: 'wallet_seed',
    tone: 'ojo',
    term: { en: 'Wallet and recovery phrase', es: 'Billetera y frase de recuperación' },
    summary: {
      en: 'A wallet (Phantom, Solflare) keeps the keys that sign for you. Its 12 or 24 recovery words ARE your money.',
      es: 'Una billetera (Phantom, Solflare) guarda las llaves que firman por ti. Sus 12 o 24 palabras de recuperación SON tu dinero.',
    },
    how: {
      en: 'Gecko Learn never asks for your words or keys: it connects through Mobile Wallet Adapter and your wallet signs. Following a wallet is read-only.',
      es: 'Gecko Learn nunca pide tus palabras ni tus llaves: se conecta con Mobile Wallet Adapter y tu billetera firma. Seguir una cartera es solo lectura.',
    },
    why: {
      en: 'Whoever has your words or private key can empty the wallet, and nobody can reverse it. Keep them offline, never in an app or a website.',
      es: 'Quien tenga tus palabras o tu llave privada puede vaciar la billetera, y nadie puede revertirlo. Guárdalas fuera de línea, nunca en una app o un sitio web.',
    },
    redFlag: {
      en: 'Support, an airdrop or any app asking for your recovery phrase or to import your private key.',
      es: 'Soporte, un airdrop o cualquier app que te pida la frase de recuperación o importar tu llave privada.',
    },
    url: `${CG}ultimate-guide-to-solana-phantom-wallet`,
    kw: [
      'wallet',
      'billetera',
      'seed phrase',
      'recovery phrase',
      'frase de recuperación',
      'frase semilla',
      'private key',
      'llave privada',
      'phantom',
      'solflare',
    ],
  },
  {
    id: 'mint_address',
    tone: 'ok',
    term: { en: 'Mint address (the token ID)', es: 'Dirección del mint (el ID del token)' },
    summary: {
      en: 'The unique address of a token on Solana. Names, tickers and logos can be copied; the mint cannot.',
      es: 'La dirección única de un token en Solana. Nombres, tickers y logos se pueden copiar; el mint no.',
    },
    how: {
      en: 'Gecko Learn finds every token by its mint, and «Research this token» gives Solscan and Solana Explorer links to check it yourself.',
      es: 'Gecko Learn encuentra cada token por su mint, e «Investigar este token» da enlaces a Solscan y Solana Explorer para que lo verifiques tú.',
    },
    why: {
      en: 'Scammers launch copies with the same name and logo the same day a token trends.',
      es: 'Los estafadores lanzan copias con el mismo nombre y logo el mismo día que un token se pone de moda.',
    },
    redFlag: {
      en: 'Same name, different mint than the one the official site or X account shows.',
      es: 'Mismo nombre, pero otro mint distinto al que muestra el sitio oficial o la cuenta de X.',
    },
    url: null,
    kw: [
      'mint address',
      'mint',
      'contract address',
      'dirección del mint',
      'direccion del mint',
      'contrato',
      'ca',
      'token address',
    ],
  },
  {
    id: 'dao_governance',
    tone: 'salir',
    term: { en: 'DAO and governance attack', es: 'DAO y ataque de gobernanza' },
    summary: {
      en: 'A DAO is a group run by token votes. When a proposal passes, code can move its treasury automatically.',
      es: 'Una DAO es un grupo gobernado por votos con tokens. Cuando una propuesta se aprueba, el código puede mover su tesoro automáticamente.',
    },
    how: {
      en: 'Coingecko data does not include DAO votes, so Gecko Learn cannot warn about them: it is one of its blind spots. Check the DAO page yourself.',
      es: 'Los datos de Coingecko no incluyen los votos de una DAO, así que Gecko Learn no puede avisar de ellos: es uno de sus puntos ciegos. Revisa tú la página de la DAO.',
    },
    why: {
      en: 'In July 2026 an attacker bought about 1% of BONK, used those votes to pass a BonkDAO proposal with very low turnout, moved about $20M of its treasury to their wallet and sold; BONK fell (reported by Coindesk).',
      es: 'En julio de 2026 un atacante compró cerca del 1% de BONK, usó esos votos para aprobar una propuesta de BonkDAO con muy poca participación, se llevó unos $20M de su tesoro y vendió; BONK cayó (según Coindesk).',
    },
    redFlag: {
      en: 'A proposal that sends the treasury to a new address, passing with very few voters.',
      es: 'Una propuesta que envía el tesoro a una dirección nueva y se aprueba con muy pocos votantes.',
    },
    url: `${CG}decentralized-autonomous-organization-dao`,
    kw: [
      'dao',
      'governance',
      'gobernanza',
      'proposal',
      'propuesta',
      'treasury',
      'tesoro',
      'bonkdao',
      'bonk dao',
      'vote',
      'votación',
    ],
  },
  {
    id: 'hacked_wallet',
    tone: 'salir',
    term: { en: 'Hacked or dumped wallet', es: 'Billetera hackeada o vaciada' },
    summary: {
      en: 'When one big wallet sells everything at once, the price can crash in minutes, whether it was a hack or an insider exit.',
      es: 'Cuando una billetera grande vende todo de golpe, el precio puede desplomarse en minutos, sea un hackeo o una salida de alguien de adentro.',
    },
    how: {
      en: '«Activity» turns yellow when one wallet sold at least $10,000 in the last hour and that is 15% of the best pool (or 40% of the sells in that hour, if it is also 1% of the pool), and red from 30% of the pool. Follow wallet tracks the creator and big holders read-only.',
      es: '«Actividad» se pone amarilla cuando una billetera vendió al menos $10,000 en la última hora y eso es el 15% del mejor pool (o el 40% de las ventas de esa hora, si además es el 1% del pool), y roja desde el 30% del pool. Seguir cartera vigila al creador y a los dueños grandes en solo lectura.',
    },
    why: {
      en: 'On 24 Nov 2026 a wallet linked to Ansem sold its ANSEM and the price fell about 50–60% in an hour. He reported a hack through a trading app where he had imported a private key; some on-chain analysts doubt it.',
      es: 'El 24 de noviembre de 2026 una billetera ligada a Ansem vendió su ANSEM y el precio cayó cerca de 50–60% en una hora. Él reportó un hackeo por una app de trading donde había importado una llave privada; algunos analistas on-chain lo dudan.',
    },
    redFlag: {
      en: 'One wallet selling in hundreds of small trades in a row, or the creator wallet sending tokens to exchanges.',
      es: 'Una billetera vendiendo en cientos de operaciones pequeñas seguidas, o la cartera del creador enviando tokens a exchanges.',
    },
    url: null,
    kw: ['hack', 'hacked', 'hackeo', 'hackeado', 'hackeada', 'drained', 'vaciada', 'dump', 'exploit', 'ansem'],
  },
  {
    id: 'gecko_chameleon',
    ask: { en: 'Why does the Gecko change colour?', es: '¿Por qué cambia de color el Gecko?' },
    tone: 'ok',
    term: { en: 'The chameleon Gecko (the 4 colours)', es: 'El Gecko camaleón (los 4 colores)' },
    summary: {
      en: 'The Gecko is a chameleon: it takes the colour of the token under YOUR rules, so you read the risk in one second.',
      es: 'El Gecko es un camaleón: toma el color del token según TUS reglas, para que leas el riesgo en un segundo.',
    },
    how: {
      en: 'Green (OK): no yellow or red signal under your rules. Yellow (Watch): a caution signal, like thin pools, high sell pressure, a GT Score under your minimum or big past drops. Red (Exit): a clear danger, like the creator selling, liquidity too low to exit, a rug-pull warning or one wallet dumping. Grey (No data): data is missing or does not apply, like the creator of SOL.',
      es: 'Verde (OK): ninguna señal amarilla ni roja con tus reglas. Amarillo (Vigilar): una señal de cuidado, como pools delgados, mucha presión de venta, un GT Score bajo tu mínimo o caídas fuertes. Rojo (Salir): un peligro claro, como el creador vendiendo, liquidez muy baja para salir, un aviso de rugpull o una billetera descargando. Gris (Sin datos): faltan datos o no aplica, como el creador de SOL.',
    },
    why: {
      en: 'One colour lets a beginner spot danger before opening the 6 checks. One red area makes the whole token red; otherwise one yellow area makes it yellow. A grey area (no data) does not pull it down: the token is grey only when every area is grey.',
      es: 'Un solo color deja ver el peligro antes de abrir las 6 áreas. Un área roja pone todo el token en rojo; si no, un área amarilla lo pone amarillo. Un área gris (sin datos) no lo baja: el token queda gris solo si todas las áreas son grises.',
    },
    redFlag: {
      en: 'Missing data is never painted green. And green is not a promise that the price will rise: grey areas can still be there, so open them.',
      es: 'Lo que falta nunca se pinta verde. Y verde no promete que el precio suba: puede haber áreas grises, así que ábrelas.',
    },
    url: null,
    kw: [
      'chameleon',
      'camaleón',
      'camaleon',
      'change colour',
      'change color',
      'cambia de color',
      'four colours',
      'cuatro colores',
      'gecko color',
    ],
  },
  {
    id: 'how_gecko_learn_works',
    ask: { en: 'How does Gecko Learn work?', es: '¿Cómo funciona Gecko Learn?' },
    tone: 'ok',
    term: { en: 'Why and how Gecko Learn works', es: 'Por qué y cómo funciona Gecko Learn' },
    summary: {
      en: 'Gecko Learn is a Solana token teacher: it reads public Coingecko market data and the Solana chain, grades each token with YOUR 8 rules and explains every word in place.',
      es: 'Gecko Learn es un profesor de tokens de Solana: lee datos públicos de mercado de Coingecko y la cadena de Solana, califica cada token con TUS 8 reglas y explica cada palabra en su lugar.',
    },
    how: {
      en: '1) It reads pools, trades, holders and history from Coingecko, and the mint account (authorities, Token-2022) from a Solana RPC. 2) It ignores pools with impossible numbers. 3) Your 8 numbers travel with each request and are applied the same way every time: no AI, no hidden score. 4) It is read-only: you connect a wallet only to sign a memo or a Jupiter sale. Tap any 📖, or the Gecko button, to ask about the screen you are on.',
      es: '1) Lee pools, operaciones, dueños e historia de Coingecko, y la cuenta del mint (autoridades, Token-2022) de un RPC de Solana. 2) Ignora los pools con números imposibles. 3) Tus 8 números viajan con cada consulta y se aplican igual cada vez: sin IA, sin puntaje oculto. 4) Es solo lectura: conectas una billetera solo para firmar un memo o una venta en Jupiter. Toca cualquier 📖, o el botón del Gecko, para preguntar por la pantalla en la que estás.',
    },
    why: {
      en: 'Anyone can launch a Solana token in seconds and dress it up with fake pools or hype. Learning why a token is yellow or red protects you more than any opaque score.',
      es: 'Cualquiera puede lanzar un token en Solana en segundos y disfrazarlo con pools falsos o hype. Aprender por qué un token está amarillo o rojo te protege más que cualquier puntaje opaco.',
    },
    redFlag: {
      en: 'An app that promises a token will rise, or asks for your recovery phrase, is not teaching you.',
      es: 'Una app que promete que un token va a subir, o te pide tu frase de recuperación, no te está enseñando.',
    },
    url: null,
    kw: [
      'how does gecko learn work',
      'como funciona gecko learn',
      'deterministic',
      'determinista',
      'black box',
      'caja negra',
      'no ai',
      'sin ia',
      'why gecko learn',
      'por que gecko learn',
    ],
  },
  // Gemini «interconnected learning» pass (2026-12-14). Guides verified by web search: Coingecko Learn pages, and
  // Solana's own docs for wrapped SOL (Coingecko has no general wrapped-token guide).
  {
    id: 'dex_vs_cex',
    tone: 'ok',
    term: { en: 'DEX vs. CEX', es: 'DEX vs. CEX' },
    summary: {
      en: 'A DEX (decentralized exchange) is a program on Solana: you trade from your own wallet against liquidity pools. A CEX (centralized exchange) is a company: you deposit your money with it and it matches buyers and sellers in an order book.',
      es: 'Un DEX (exchange descentralizado) es un programa en Solana: operas desde tu propia billetera contra pools de liquidez. Un CEX (exchange centralizado) es una empresa: le depositas tu dinero y ella junta compradores y vendedores en un libro de órdenes.',
    },
    how: {
      en: 'On a DEX (Raydium, Orca, Meteora, or Jupiter routing between them) nobody holds your coins, you need no account and anyone can create a pool for any token. On a CEX you open an account with ID checks (KYC), you can buy with dollars or pesos, and the company reviews which tokens it lists.',
      es: 'En un DEX (Raydium, Orca, Meteora, o Jupiter repartiendo entre ellos) nadie guarda tus monedas, no necesitas cuenta y cualquiera puede crear un pool para cualquier token. En un CEX abres una cuenta con verificación de identidad (KYC), puedes comprar con dólares o pesos, y la empresa revisa qué tokens lista.',
    },
    why: {
      en: 'Most new Solana tokens live only in DEX pools, so their price and your way out depend on those pools. On a DEX your keys are your responsibility; on a CEX the company holds your coins, and an exchange can be hacked or pause withdrawals.',
      es: 'La mayoría de los tokens nuevos de Solana viven solo en pools de DEX, así que su precio y tu salida dependen de esos pools. En un DEX tus llaves son tu responsabilidad; en un CEX la empresa guarda tus monedas, y un exchange puede ser hackeado o pausar los retiros.',
    },
    redFlag: {
      en: 'A token that exists only in one tiny DEX pool, or a site that asks for your seed phrase to «connect» to an exchange: no real exchange ever asks for it.',
      es: 'Un token que solo existe en un pool diminuto de un DEX, o un sitio que te pide tu frase semilla para «conectarte» a un exchange: ningún exchange real te la pide.',
    },
    url: `${CG}cexs-dexs-which-one-is-right`,
    ask: {
      en: 'What is the difference between a DEX and a CEX?',
      es: '¿Qué diferencia hay entre un DEX y un CEX?',
    },
    kw: [
      'dex vs cex',
      'cex vs dex',
      'cex',
      'centralized exchange',
      'exchange centralizado',
      'order book',
      'libro de ordenes',
      'kyc',
    ],
  },
  {
    id: 'wrapped_token',
    tone: 'ok',
    term: { en: 'Wrapped token (wSOL)', es: 'Token envuelto (wSOL)' },
    summary: {
      en: 'A wrapped token stands for another coin 1:1. Wrapped SOL (wSOL) is SOL placed inside a token account so Solana apps can treat it like any other token.',
      es: 'Un token envuelto representa otra moneda 1 a 1. El SOL envuelto (wSOL) es SOL puesto dentro de una cuenta de token para que las apps de Solana lo traten como cualquier otro token.',
    },
    how: {
      en: 'SOL is the native coin, not an SPL token. To trade it in pools, apps move SOL into a token account of the native mint (So111…112); unwrapping gives the SOL back. Wallets and Jupiter usually do both steps for you inside the same transaction.',
      es: 'SOL es la moneda nativa, no un token SPL. Para operarlo en pools, las apps pasan SOL a una cuenta de token del mint nativo (So111…112); al desenvolverlo recuperas el SOL. Las billeteras y Jupiter suelen hacer los dos pasos por ti dentro de la misma transacción.',
    },
    why: {
      en: 'That is why the biggest wSOL holders are liquidity pools, exchanges and DeFi programs, not single people: pools hold the wSOL that every SOL trade uses. Most SOL is kept as plain native SOL and never shows up in that list.',
      es: 'Por eso los mayores dueños de wSOL son pools de liquidez, exchanges y programas DeFi, no personas: los pools guardan el wSOL que usa cada operación con SOL. La mayoría del SOL se guarda como SOL nativo y nunca aparece en esa lista.',
    },
    redFlag: {
      en: 'A token that calls itself «wrapped SOL» but has a mint other than So111…112. Check the mint, not the name.',
      es: 'Un token que se llama «wrapped SOL» pero tiene un mint distinto de So111…112. Revisa el mint, no el nombre.',
    },
    url: 'https://solana.com/docs/tokens/basics/sync-native',
    kw: ['wrapped token', 'token envuelto', 'wsol', 'wrapped sol', 'sol envuelto', 'wrap', 'envolver'],
  },
  {
    id: 'staking',
    tone: 'ok',
    term: { en: 'Staking', es: 'Staking' },
    summary: {
      en: 'Staking means delegating your SOL to a validator, a computer that helps run and secure Solana. In return you earn rewards in new SOL: it is the payment for securing the network, not free money.',
      es: 'Hacer staking es delegar tu SOL a un validador, una computadora que ayuda a operar y proteger Solana. A cambio ganas recompensas en SOL nuevo: es el pago por proteger la red, no dinero gratis.',
    },
    how: {
      en: 'Native staking: your SOL stays yours but is locked in a stake account; unstaking finishes at the end of an epoch (about 2–3 days). Liquid staking: protocols like Jito or Marinade give you a token (JitoSOL, mSOL) that stands for your staked SOL and can be traded or used in DeFi.',
      es: 'Staking nativo: tu SOL sigue siendo tuyo pero queda bloqueado en una cuenta de stake; retirarlo termina al final de una época (unos 2–3 días). Staking líquido: protocolos como Jito o Marinade te dan un token (JitoSOL, mSOL) que representa tu SOL en staking y se puede operar o usar en DeFi.',
    },
    why: {
      en: 'Holding SOL or a liquid staking token means owning part of the coin that pays for and secures the network. A memecoin secures nothing: any «staking» it offers is a separate program, and its price comes only from people buying and selling.',
      es: 'Tener SOL o un token de staking líquido es tener parte de la moneda que paga y protege la red. Un memecoin no protege nada: cualquier «staking» que ofrezca es un programa aparte, y su precio viene solo de la gente que compra y vende.',
    },
    redFlag: {
      en: 'Fixed high returns promised for «staking» a token, or a site that needs your seed phrase to stake. Real SOL staking is signed in your own wallet and its rewards change over time.',
      es: 'Ganancias altas y fijas prometidas por hacer «staking» de un token, o un sitio que necesita tu frase semilla para hacer staking. El staking real de SOL se firma en tu propia billetera y sus recompensas cambian con el tiempo.',
    },
    url: `${CG}solana-liquid-staking-top-liquid-staking-sol-platforms`,
    kw: [
      'staking',
      'stake',
      'validator',
      'validador',
      'liquid staking',
      'staking liquido',
      'jitosol',
      'msol',
      'epoch',
      'epoca',
    ],
  },
  {
    id: 'concentrated_liquidity',
    tone: 'ok',
    term: { en: 'Concentrated liquidity (CLMM)', es: 'Liquidez concentrada (CLMM)' },
    summary: {
      en: 'A kind of pool where each provider puts their money in a price range they choose, instead of spreading it over every possible price.',
      es: 'Un tipo de pool donde cada proveedor pone su dinero en un rango de precios que elige, en lugar de repartirlo en todos los precios posibles.',
    },
    how: {
      en: 'Many Solana pools work this way, for example Orca Whirlpools, Raydium CLMM and Meteora DLMM. Money near the current price makes trades there cheaper; when the price leaves a range, that money stops helping trades.',
      es: 'Muchos pools de Solana funcionan así, por ejemplo Orca Whirlpools, Raydium CLMM y Meteora DLMM. El dinero cerca del precio actual abarata las operaciones ahí; cuando el precio sale de un rango, ese dinero deja de ayudar.',
    },
    why: {
      en: 'The same money can give lower slippage than a simple pool, but only near today’s price. That is why Gecko Learn’s $500 slippage estimate, made for a simple pool, can differ from a real quote.',
      es: 'El mismo dinero puede dar menos slippage que un pool simple, pero solo cerca del precio de hoy. Por eso la estimación de slippage de $500 de Gecko Learn, hecha para un pool simple, puede diferir de una cotización real.',
    },
    redFlag: {
      en: 'After a big price drop a pool can still show lots of money that sits outside the range and no longer helps you sell. Check the real quote in «Prepare sale».',
      es: 'Después de una caída fuerte un pool puede seguir mostrando mucho dinero que está fuera del rango y ya no te ayuda a vender. Revisa la cotización real en «Preparar venta».',
    },
    url: `${CG}what-is-concentrated-liquidity`,
    kw: [
      'concentrated liquidity',
      'liquidez concentrada',
      'clmm',
      'dlmm',
      'whirlpool',
      'price range',
      'rango de precios',
    ],
  },
]

// «Related lessons» chips at the bottom of the lesson sheet (Gemini 2026-12-14: no informational gaps). Each lesson
// points to 2-3 others; tests/glossary.test.mjs checks every id exists and no lesson points to itself.
const RELACIONADAS = {
  memecoin: ['rugpull', 'liquidity_pool', 'dao_governance'],
  liquidity_pool: ['slippage', 'dex_vs_cex', 'wrapped_token'],
  slippage: ['liquidity_pool', 'concentrated_liquidity', 'feature_prepare_sale'],
  rugpull: ['creator_wallet', 'mint_freeze', 'liquidity_pool'],
  mint_freeze: ['token_2022', 'rugpull', 'mint_address'],
  gt_score: ['liquidity', 'market_age', 'sell_pressure'],
  ath: ['memecoin', 'sell_pressure', 'market_age'],
  creator_wallet: ['rugpull', 'top_holders', 'feature_follow_wallet'],
  top_holders: ['creator_wallet', 'liquidity_pool', 'wrapped_token'],
  market_age: ['rugpull', 'gt_score', 'ath'],
  sell_pressure: ['hacked_wallet', 'slippage', 'top_holders'],
  onchain_memo: ['feature_my_rules', 'sol_gas', 'devnet'],
  devnet: ['onchain_memo', 'feature_prepare_sale', 'sol_gas'],
  dex: ['dex_vs_cex', 'liquidity_pool', 'slippage'],
  liquidity: ['liquidity_pool', 'slippage', 'concentrated_liquidity'],
  token_2022: ['mint_freeze', 'mint_address', 'feature_research'],
  feature_book_lessons: ['how_gecko_learn_works', 'gecko_chameleon', 'solana'],
  feature_research: ['token_2022', 'feature_watch', 'how_gecko_learn_works'],
  feature_watch: ['feature_follow_wallet', 'feature_my_rules', 'gecko_chameleon'],
  feature_follow_wallet: ['top_holders', 'creator_wallet', 'feature_watch'],
  feature_my_rules: ['gecko_chameleon', 'onchain_memo', 'feature_watch'],
  feature_prepare_sale: ['slippage', 'dex_vs_cex', 'wallet_seed'],
  solana: ['sol_gas', 'staking', 'wrapped_token'],
  sol_gas: ['solana', 'wallet_seed', 'staking'],
  wallet_seed: ['hacked_wallet', 'dex_vs_cex', 'sol_gas'],
  mint_address: ['token_2022', 'mint_freeze', 'memecoin'],
  dao_governance: ['mint_freeze', 'memecoin', 'rugpull'],
  hacked_wallet: ['wallet_seed', 'sell_pressure', 'feature_follow_wallet'],
  gecko_chameleon: ['how_gecko_learn_works', 'feature_my_rules', 'feature_book_lessons'],
  how_gecko_learn_works: ['gecko_chameleon', 'feature_research', 'solana'],
  dex_vs_cex: ['dex', 'liquidity_pool', 'wallet_seed'],
  wrapped_token: ['solana', 'liquidity_pool', 'top_holders'],
  staking: ['solana', 'sol_gas', 'memecoin'],
  concentrated_liquidity: ['liquidity_pool', 'slippage', 'dex'],
}
for (const g of GLOSARIO) g.related = RELACIONADAS[g.id] ?? []

/** The lesson with this id, or null. */
export function leccion(id) {
  return GLOSARIO.find((g) => g.id === id) ?? null
}
