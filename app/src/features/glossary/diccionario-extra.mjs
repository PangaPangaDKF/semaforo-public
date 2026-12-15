/**
 * Short dictionary terms (owner 2026-12-15: «add the definition of the other terms too, not only the ones we already
 * have»). Common crypto words a newcomer hears that have no full lesson. Each one is a plain definition in English and
 * Spanish; `ver` names the full lesson to read next, when there is one.
 *
 * These are NOT lessons: they never enter GLOSARIO, the learning path, the quiz or the Gecko assistant, so the path
 * keeps its lesson count. Never financial advice. Tested in tests/diccionario.test.mjs.
 */
export const EXTRA = [
  {
    id: 'x_blockchain',
    term: { en: 'Blockchain', es: 'Blockchain (cadena de bloques)' },
    def: {
      en: 'A public record of transactions that many computers keep in copy. Anyone can read it and nobody can quietly rewrite it. Solana is a blockchain.',
      es: 'Un registro público de transacciones que muchas computadoras guardan en copia. Cualquiera puede leerlo y nadie puede reescribirlo a escondidas. Solana es una blockchain.',
    },
    kw: ['blockchain', 'chain', 'cadena', 'bloques', 'ledger'],
    ver: 'solana',
  },
  {
    id: 'x_token',
    term: { en: 'Token', es: 'Token' },
    def: {
      en: 'A digital asset created on top of a blockchain by a program. On Solana anyone can create one in minutes, so the fact that a token exists proves nothing about its quality.',
      es: 'Un activo digital creado sobre una blockchain por un programa. En Solana cualquiera puede crear uno en minutos, así que el hecho de que un token exista no demuestra nada sobre su calidad.',
    },
    kw: ['token', 'asset', 'activo'],
    ver: 'mint_address',
  },
  {
    id: 'x_coin',
    term: { en: 'Coin (native coin)', es: 'Moneda nativa (coin)' },
    def: {
      en: 'The coin a blockchain itself runs on and charges its fees in: SOL on Solana, ETH on Ethereum. A token lives on a blockchain; a coin is that blockchain’s own money.',
      es: 'La moneda con la que funciona una blockchain y en la que cobra sus comisiones: SOL en Solana, ETH en Ethereum. Un token vive sobre una blockchain; una moneda nativa es el dinero propio de esa blockchain.',
    },
    kw: ['coin', 'moneda', 'native', 'nativa', 'sol', 'eth'],
    ver: 'solana',
  },
  {
    id: 'x_altcoin',
    term: { en: 'Altcoin', es: 'Altcoin' },
    def: {
      en: 'Any crypto that is not Bitcoin. The word covers everything from large projects to coins launched yesterday, so it says nothing about risk.',
      es: 'Cualquier cripto que no es Bitcoin. La palabra cubre desde proyectos grandes hasta monedas lanzadas ayer, así que no dice nada sobre el riesgo.',
    },
    kw: ['altcoin', 'alt', 'bitcoin'],
    ver: 'memecoin',
  },
  {
    id: 'x_stablecoin',
    term: { en: 'Stablecoin', es: 'Stablecoin (moneda estable)' },
    def: {
      en: 'A token built to stay at the price of a currency, usually 1 US dollar (USDC, USDT). People use it to hold value between trades without leaving the chain.',
      es: 'Un token hecho para mantenerse al precio de una moneda, casi siempre 1 dólar (USDC, USDT). Se usa para guardar valor entre operaciones sin salir de la cadena.',
    },
    kw: ['stablecoin', 'stable', 'usdc', 'usdt', 'dolar', 'dollar', 'estable'],
    ver: null,
  },
  {
    id: 'x_utility_token',
    term: { en: 'Utility token', es: 'Token de utilidad' },
    def: {
      en: 'A token that does something inside a product: pays fees, unlocks features or rewards use. A memecoin, in contrast, usually has no use beyond its community and its price.',
      es: 'Un token que sirve para algo dentro de un producto: pagar comisiones, desbloquear funciones o premiar el uso. Una memecoin, en cambio, normalmente no tiene más uso que su comunidad y su precio.',
    },
    kw: ['utility', 'utilidad', 'use case', 'uso'],
    ver: 'memecoin',
  },
  {
    id: 'x_governance_token',
    term: { en: 'Governance token', es: 'Token de gobernanza' },
    def: {
      en: 'A token that gives votes on a project’s decisions. Whoever holds enough of it can steer the project.',
      es: 'Un token que da votos sobre las decisiones de un proyecto. Quien junta suficientes puede dirigir el proyecto.',
    },
    kw: ['governance', 'gobernanza', 'vote', 'voto', 'votos'],
    ver: 'dao_governance',
  },
  {
    id: 'x_nft',
    term: { en: 'NFT', es: 'NFT' },
    def: {
      en: 'A token that is one of a kind: it stands for one specific item, like a piece of art, a ticket or a domain name. Normal tokens are interchangeable; NFTs are not.',
      es: 'Un token único: representa una cosa concreta, como una obra, una entrada o un nombre de dominio. Los tokens normales son intercambiables entre sí; los NFT no.',
    },
    kw: ['nft', 'non-fungible', 'no fungible', 'coleccionable', 'collectible'],
    ver: null,
  },
  {
    id: 'x_airdrop',
    term: { en: 'Airdrop', es: 'Airdrop' },
    def: {
      en: 'Free tokens sent to wallets, often to reward early users. Tokens you never asked for that send you to a website are a common scam: do not connect your wallet to claim them.',
      es: 'Tokens gratis enviados a billeteras, muchas veces para premiar a los primeros usuarios. Los tokens que no pediste y que te mandan a un sitio web son una estafa común: no conectes tu billetera para reclamarlos.',
    },
    kw: ['airdrop', 'free tokens', 'gratis', 'regalo', 'claim'],
    ver: 'hacked_wallet',
  },
  {
    id: 'x_market_cap',
    term: { en: 'Market cap', es: 'Capitalización de mercado (market cap)' },
    def: {
      en: 'The price of one token multiplied by the tokens in circulation. It is an estimate of size, not money sitting anywhere: with thin pools a big market cap can vanish on a few sales.',
      es: 'El precio de un token multiplicado por los tokens en circulación. Es una estimación de tamaño, no dinero guardado en algún lado: con pools delgados una capitalización grande puede esfumarse con unas pocas ventas.',
    },
    kw: ['market cap', 'marketcap', 'mcap', 'capitalizacion', 'cap'],
    ver: 'liquidity',
  },
  {
    id: 'x_fdv',
    term: { en: 'FDV (fully diluted valuation)', es: 'FDV (valoración totalmente diluida)' },
    def: {
      en: 'The market cap a token would have if every token that can ever exist were already in circulation. An FDV far above the market cap means many tokens are still to be released.',
      es: 'La capitalización que tendría un token si ya circularan todos los que pueden llegar a existir. Un FDV muy por encima de la capitalización significa que aún faltan muchos tokens por salir.',
    },
    kw: ['fdv', 'fully diluted', 'diluida', 'valuation', 'valoracion'],
    ver: null,
  },
  {
    id: 'x_supply',
    term: { en: 'Supply (circulating and total)', es: 'Oferta (circulante y total)' },
    def: {
      en: 'How many tokens exist. Circulating supply is what can be traded today; total supply also counts locked or unreleased tokens. While the mint authority is active, the supply can still grow.',
      es: 'Cuántos tokens existen. La oferta circulante es lo que se puede operar hoy; la total cuenta también los bloqueados o sin liberar. Mientras la autoridad de mint siga activa, la oferta todavía puede crecer.',
    },
    kw: ['supply', 'oferta', 'circulating', 'circulante', 'total supply', 'suministro'],
    ver: 'mint_freeze',
  },
  {
    id: 'x_tokenomics',
    term: { en: 'Tokenomics', es: 'Tokenomics' },
    def: {
      en: 'The rules of a token’s supply: how many exist, who received them, when locked tokens are released and whether more can be created.',
      es: 'Las reglas de la oferta de un token: cuántos existen, quién los recibió, cuándo se liberan los bloqueados y si se pueden crear más.',
    },
    kw: ['tokenomics', 'distribution', 'distribucion', 'economia'],
    ver: 'top_holders',
  },
  {
    id: 'x_vesting',
    term: { en: 'Vesting and unlocks', es: 'Vesting y desbloqueos' },
    def: {
      en: 'Tokens given to the team or to investors that are released little by little over time. A large unlock adds tokens that can be sold.',
      es: 'Tokens entregados al equipo o a inversionistas que se liberan poco a poco. Un desbloqueo grande suma tokens que se pueden vender.',
    },
    kw: ['vesting', 'unlock', 'desbloqueo', 'cliff', 'team tokens'],
    ver: 'sell_pressure',
  },
  {
    id: 'x_volume',
    term: { en: 'Volume (24h)', es: 'Volumen (24 h)' },
    def: {
      en: 'The dollar value traded in the last 24 hours. High volume with few traders can come from the same wallets trading back and forth to look busy.',
      es: 'El valor en dólares operado en las últimas 24 horas. Mucho volumen con pocos operadores puede venir de las mismas billeteras comprando y vendiendo entre sí para aparentar actividad.',
    },
    kw: ['volume', 'volumen', '24h', 'trading volume'],
    ver: 'sell_pressure',
  },
  {
    id: 'x_wash_trading',
    term: { en: 'Wash trading', es: 'Wash trading (operaciones ficticias)' },
    def: {
      en: 'One person or group trading with itself to fake volume and interest. It makes a quiet token look popular.',
      es: 'Una persona o un grupo que opera consigo mismo para fingir volumen e interés. Hace que un token sin movimiento parezca popular.',
    },
    kw: ['wash trading', 'wash', 'fake volume', 'volumen falso', 'ficticias'],
    ver: 'sell_pressure',
  },
  {
    id: 'x_volatility',
    term: { en: 'Volatility', es: 'Volatilidad' },
    def: {
      en: 'How much and how fast a price moves. Small tokens can move 50% in an hour, in either direction.',
      es: 'Cuánto y qué tan rápido se mueve un precio. Los tokens pequeños pueden moverse 50% en una hora, hacia arriba o hacia abajo.',
    },
    kw: ['volatility', 'volatilidad', 'volatile', 'volatil'],
    ver: null,
  },
  {
    id: 'x_bull_bear',
    term: { en: 'Bull and bear market', es: 'Mercado alcista y bajista (bull y bear)' },
    def: {
      en: 'A bull market is a long stretch of rising prices; a bear market, of falling ones. In a bull market weak tokens rise too, which hides their problems.',
      es: 'Un mercado alcista (bull) es una temporada larga de precios subiendo; uno bajista (bear), de precios cayendo. En un mercado alcista también suben los tokens débiles, y eso esconde sus problemas.',
    },
    kw: ['bull', 'bear', 'alcista', 'bajista', 'bull run', 'market'],
    ver: null,
  },
  {
    id: 'x_fomo',
    term: { en: 'FOMO', es: 'FOMO' },
    def: {
      en: 'Fear of missing out: the urge to buy because a price is rising and everyone is talking about it. Scams are designed to create it.',
      es: '«Fear of missing out», miedo a quedarse fuera: las ganas de comprar porque el precio sube y todos hablan de eso. Las estafas están diseñadas para provocarlo.',
    },
    kw: ['fomo', 'fear of missing out', 'miedo', 'hype', 'moda'],
    ver: 'rugpull',
  },
  {
    id: 'x_fud',
    term: { en: 'FUD', es: 'FUD' },
    def: {
      en: 'Fear, uncertainty and doubt: negative talk about a project, true or not, that pushes people to sell. Check the data before believing either the hype or the fear.',
      es: '«Fear, uncertainty and doubt», miedo, incertidumbre y duda: comentarios negativos sobre un proyecto, ciertos o no, que empujan a vender. Revisa los datos antes de creer la euforia o el miedo.',
    },
    kw: ['fud', 'fear', 'doubt', 'duda', 'incertidumbre', 'rumor'],
    ver: null,
  },
  {
    id: 'x_dyor',
    term: { en: 'DYOR', es: 'DYOR' },
    def: {
      en: 'Do your own research: check a token yourself instead of trusting a post or a friend. It is what Gecko Learn is built to teach.',
      es: '«Do your own research», investiga por tu cuenta: revisar un token tú mismo en vez de confiar en una publicación o en un amigo. Es lo que Gecko Learn quiere enseñarte.',
    },
    kw: ['dyor', 'research', 'investigar', 'investiga'],
    ver: 'how_gecko_learn_works',
  },
  {
    id: 'x_hodl',
    term: { en: 'HODL', es: 'HODL' },
    def: {
      en: 'Slang for holding a token for a long time instead of trading it. It began as a typo of “hold”.',
      es: 'Jerga para decir que alguien guarda un token mucho tiempo en vez de operarlo. Nació como un error al escribir «hold».',
    },
    kw: ['hodl', 'hold', 'holder', 'guardar'],
    ver: null,
  },
  {
    id: 'x_pump_dump',
    term: { en: 'Pump and dump', es: 'Pump and dump (inflar y soltar)' },
    def: {
      en: 'A group buys a cheap token, promotes it hard so others buy and the price jumps (the pump), then sells everything to those buyers (the dump).',
      es: 'Un grupo compra un token barato, lo promociona con fuerza para que otros compren y el precio salte (el pump), y luego les vende todo a esos compradores (el dump).',
    },
    kw: ['pump', 'dump', 'pump and dump', 'inflar', 'manipulacion', 'manipulation'],
    ver: 'rugpull',
  },
  {
    id: 'x_honeypot',
    term: { en: 'Honeypot', es: 'Honeypot (trampa de venta)' },
    def: {
      en: 'A token you can buy but cannot sell, because its rules block the sale or tax it away. On Solana a live freeze authority or certain Token-2022 extensions can do this.',
      es: 'Un token que puedes comprar pero no vender, porque sus reglas bloquean la venta o se la comen en impuestos. En Solana lo pueden hacer una autoridad de freeze activa o ciertas extensiones de Token-2022.',
    },
    kw: ['honeypot', 'trampa', 'cannot sell', 'no puedo vender', 'tax'],
    ver: 'mint_freeze',
  },
  {
    id: 'x_burn',
    term: { en: 'Burn', es: 'Quema (burn)' },
    def: {
      en: 'Destroying tokens for good, which shrinks the supply. When a pool’s LP tokens are burned, the creator can no longer withdraw that liquidity.',
      es: 'Destruir tokens para siempre, lo que reduce la oferta. Cuando se queman los tokens LP de un pool, el creador ya no puede retirar esa liquidez.',
    },
    kw: ['burn', 'burned', 'quema', 'quemar', 'quemado', 'lp burned'],
    ver: 'liquidity_pool',
  },
  {
    id: 'x_liquidity_lock',
    term: { en: 'Liquidity lock', es: 'Liquidez bloqueada' },
    def: {
      en: 'The pool’s LP tokens are held by a program until a set date, so the creator cannot withdraw the liquidity before then. A lock that ends soon protects little.',
      es: 'Los tokens LP del pool quedan guardados en un programa hasta una fecha, así el creador no puede retirar la liquidez antes. Un bloqueo que termina pronto protege poco.',
    },
    kw: ['lock', 'locked', 'bloqueada', 'bloqueo', 'lp lock', 'locker'],
    ver: 'liquidity_pool',
  },
  {
    id: 'x_swap',
    term: { en: 'Swap', es: 'Swap (intercambio)' },
    def: {
      en: 'Exchanging one token for another straight from your wallet through a pool, with no order book and no company holding your funds.',
      es: 'Cambiar un token por otro directamente desde tu billetera a través de un pool, sin libro de órdenes y sin una empresa que guarde tus fondos.',
    },
    kw: ['swap', 'intercambio', 'cambiar', 'exchange', 'trade'],
    ver: 'dex',
  },
  {
    id: 'x_aggregator',
    term: { en: 'Aggregator (Jupiter)', es: 'Agregador (Jupiter)' },
    def: {
      en: 'An app that compares many DEXs and pools and routes your swap through the best price. Jupiter is the main one on Solana; Gecko Learn uses it to prepare a sale.',
      es: 'Una app que compara muchos DEX y pools y manda tu intercambio por el mejor precio. Jupiter es el principal en Solana; Gecko Learn lo usa para preparar una venta.',
    },
    kw: ['aggregator', 'agregador', 'jupiter', 'jup', 'route', 'ruta'],
    ver: 'feature_prepare_sale',
  },
  {
    id: 'x_bridge',
    term: { en: 'Bridge', es: 'Puente (bridge)' },
    def: {
      en: 'A service that moves value from one blockchain to another, usually by locking it on one side and issuing a wrapped copy on the other. Bridges have been a frequent target of large hacks.',
      es: 'Un servicio que mueve valor de una blockchain a otra, normalmente bloqueándolo en un lado y emitiendo una copia envuelta en el otro. Los puentes han sido blanco frecuente de hackeos grandes.',
    },
    kw: ['bridge', 'puente', 'cross-chain', 'wormhole'],
    ver: 'wrapped_token',
  },
  {
    id: 'x_defi',
    term: { en: 'DeFi', es: 'DeFi (finanzas descentralizadas)' },
    def: {
      en: 'Decentralised finance: swapping, lending and earning yield through programs on a blockchain instead of a bank or a broker.',
      es: 'Finanzas descentralizadas: cambiar, prestar y ganar rendimiento mediante programas en una blockchain, en vez de un banco o un bróker.',
    },
    kw: ['defi', 'decentralized finance', 'finanzas descentralizadas', 'lending', 'prestamos'],
    ver: null,
  },
  {
    id: 'x_smart_contract',
    term: { en: 'Smart contract (program)', es: 'Contrato inteligente (programa)' },
    def: {
      en: 'Code that lives on a blockchain and runs exactly as written when someone calls it. On Solana they are called programs. Pools, tokens and DAOs are all programs.',
      es: 'Código que vive en una blockchain y se ejecuta tal como está escrito cuando alguien lo llama. En Solana se llaman programas. Los pools, los tokens y las DAO son programas.',
    },
    kw: ['smart contract', 'contract', 'contrato', 'program', 'programa', 'code', 'codigo'],
    ver: null,
  },
  {
    id: 'x_spl_token',
    term: { en: 'SPL token', es: 'Token SPL' },
    def: {
      en: 'The standard most Solana tokens follow, run by Solana’s Token Program. Token-2022 is its newer version, with optional extensions.',
      es: 'El estándar que siguen casi todos los tokens de Solana, a cargo del Token Program de Solana. Token-2022 es su versión más nueva, con extensiones opcionales.',
    },
    kw: ['spl', 'token program', 'standard', 'estandar'],
    ver: 'token_2022',
  },
  {
    id: 'x_explorer',
    term: { en: 'Block explorer', es: 'Explorador de bloques' },
    def: {
      en: 'A website that shows every transaction, wallet and token on a blockchain, such as Solscan or Solana Explorer. It is where you check that something really happened.',
      es: 'Un sitio web que muestra cada transacción, billetera y token de una blockchain, como Solscan o Solana Explorer. Ahí compruebas que algo ocurrió de verdad.',
    },
    kw: ['explorer', 'explorador', 'solscan', 'solana explorer', 'transaction', 'transaccion'],
    ver: 'onchain_memo',
  },
  {
    id: 'x_signing',
    term: { en: 'Signing a transaction', es: 'Firmar una transacción' },
    def: {
      en: 'Approving an action with your wallet’s private key. Nothing leaves your wallet without your signature, so read what the wallet asks you to sign before you approve.',
      es: 'Aprobar una acción con la llave privada de tu billetera. Nada sale de tu billetera sin tu firma, así que lee lo que la billetera te pide firmar antes de aprobar.',
    },
    kw: ['sign', 'signature', 'firma', 'firmar', 'approve', 'aprobar', 'transaction', 'transaccion'],
    ver: 'wallet_seed',
  },
  {
    id: 'x_wallet_address',
    term: { en: 'Wallet address', es: 'Dirección de billetera' },
    def: {
      en: 'The public string that identifies a wallet, like an account number anyone can see and send to. It is safe to share; the recovery phrase never is.',
      es: 'El texto público que identifica una billetera, como un número de cuenta que cualquiera puede ver y al que puede enviar. Compartirla es seguro; la frase de recuperación, nunca.',
    },
    kw: ['address', 'direccion', 'public key', 'llave publica', 'pubkey'],
    ver: 'wallet_seed',
  },
  {
    id: 'x_self_custody',
    term: { en: 'Self-custody', es: 'Autocustodia' },
    def: {
      en: 'You hold the keys to your funds in your own wallet, instead of an exchange holding them for you. No company can lock you out, and nobody can recover your keys if you lose them.',
      es: 'Tú tienes las llaves de tus fondos en tu propia billetera, en vez de que un exchange los guarde por ti. Ninguna empresa puede dejarte fuera, y nadie puede recuperar tus llaves si las pierdes.',
    },
    kw: ['self-custody', 'custody', 'autocustodia', 'custodia', 'non-custodial', 'keys', 'llaves'],
    ver: 'wallet_seed',
  },
  {
    id: 'x_phishing',
    term: { en: 'Phishing', es: 'Phishing (suplantación)' },
    def: {
      en: 'A fake site, message or app that imitates a real one to make you type your recovery phrase or sign a transaction that empties your wallet.',
      es: 'Un sitio, mensaje o app falsos que imitan a uno real para que escribas tu frase de recuperación o firmes una transacción que vacía tu billetera.',
    },
    kw: ['phishing', 'fake site', 'sitio falso', 'suplantacion', 'drainer', 'scam link'],
    ver: 'hacked_wallet',
  },
  {
    id: 'x_kyc',
    term: { en: 'KYC', es: 'KYC (verificación de identidad)' },
    def: {
      en: 'Know your customer: the identity check a centralised exchange runs before you can deposit or withdraw. A DEX does not ask for it.',
      es: '«Know your customer», conoce a tu cliente: la verificación de identidad que hace un exchange centralizado antes de dejarte depositar o retirar. Un DEX no la pide.',
    },
    kw: ['kyc', 'identity', 'identidad', 'verificacion', 'know your customer'],
    ver: 'dex_vs_cex',
  },
  {
    id: 'x_validator',
    term: { en: 'Validator', es: 'Validador' },
    def: {
      en: 'A computer that checks transactions and adds them to the blockchain. Solana runs on many independent validators; people who stake SOL delegate it to one of them.',
      es: 'Una computadora que revisa las transacciones y las agrega a la blockchain. Solana funciona con muchos validadores independientes; quien hace staking de SOL lo delega a uno de ellos.',
    },
    kw: ['validator', 'validador', 'node', 'nodo', 'delegate', 'delegar'],
    ver: 'staking',
  },
  {
    id: 'x_apy',
    term: { en: 'APY (yield)', es: 'APY (rendimiento)' },
    def: {
      en: 'The yearly return a product advertises, with compounding. A very high APY is paid from somewhere: usually from newly created tokens, which pushes the price down.',
      es: 'El retorno anual que anuncia un producto, con interés compuesto. Un APY muy alto sale de algún lado: casi siempre de tokens recién creados, lo que empuja el precio hacia abajo.',
    },
    kw: ['apy', 'apr', 'yield', 'rendimiento', 'interest', 'interes', 'farming'],
    ver: 'staking',
  },
  {
    id: 'x_launchpad',
    term: { en: 'Launchpad (pump.fun)', es: 'Plataforma de lanzamiento (pump.fun)' },
    def: {
      en: 'A site where anyone can create and launch a token in a few clicks. Most Solana memecoins start on one; being launched there says nothing about quality.',
      es: 'Un sitio donde cualquiera puede crear y lanzar un token en pocos clics. Casi todas las memecoins de Solana empiezan en uno; haber salido de ahí no dice nada sobre su calidad.',
    },
    kw: ['launchpad', 'pump.fun', 'pumpfun', 'pump fun', 'lanzamiento', 'launch'],
    ver: 'memecoin',
  },
  {
    id: 'x_bonding_curve',
    term: { en: 'Bonding curve', es: 'Curva de vinculación (bonding curve)' },
    def: {
      en: 'A formula that sets a new token’s price from how many have been bought: each purchase raises it, each sale lowers it. Launchpads use it until the token gathers enough money to open a real pool.',
      es: 'Una fórmula que fija el precio de un token nuevo según cuántos se han comprado: cada compra lo sube y cada venta lo baja. Las plataformas de lanzamiento la usan hasta que el token junta suficiente dinero para abrir un pool de verdad.',
    },
    kw: ['bonding curve', 'curve', 'curva', 'graduate', 'graduar'],
    ver: 'liquidity_pool',
  },
  {
    id: 'x_sniper',
    term: { en: 'Sniper (bot)', es: 'Sniper (bot francotirador)' },
    def: {
      en: 'A program that buys a token in the first seconds after launch, before people can. Snipers often hold a large share and sell into the first wave of buyers.',
      es: 'Un programa que compra un token en los primeros segundos tras su lanzamiento, antes que las personas. Suele quedarse con una parte grande y venderle a la primera ola de compradores.',
    },
    kw: ['sniper', 'bot', 'francotirador', 'sniping', 'bundle'],
    ver: 'top_holders',
  },
]
