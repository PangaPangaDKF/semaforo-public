/**
 * «Check yourself»: 3 questions per level of the learning path (owner 2026-12-14: «more teaching»). Answering from
 * memory fixes a lesson better than re-reading it. Every answer is explained and points to its lesson, and every fact
 * matches the app's own lessons (glossary-data.mjs) and engine. Pure data + one helper; tests in tests/quiz.test.mjs.
 */

/** @typedef {{ en: string, es: string }} T */
/** @typedef {{ id: string, nivel: 1 | 2 | 3, leccion: string, q: T, opciones: T[], correcta: number, explica: T }} Pregunta */

/** @type {Pregunta[]} */
export const QUIZ = [
  {
    correcta: 0,
    explica: {
      en: 'Every Solana transaction pays a tiny network fee in SOL. Searching and reading checks in Gecko Learn is free and needs no wallet.',
      es: 'Cada transacción de Solana paga una pequeña comisión de red en SOL. Buscar y leer revisiones en Gecko Learn es gratis y no necesita billetera.',
    },
    id: 'gas',
    leccion: 'sol_gas',
    nivel: 1,
    opciones: [
      { en: 'The network fee of each transaction (gas)', es: 'La comisión de red de cada transacción (gas)' },
      { en: 'A monthly subscription to Solana', es: 'Una suscripción mensual a Solana' },
      { en: 'Each Gecko Learn check', es: 'Cada revisión de Gecko Learn' },
    ],
    q: {
      en: 'On Solana you pay a tiny amount of SOL for…',
      es: 'En Solana pagas una cantidad muy pequeña de SOL por…',
    },
  },
  {
    correcta: 1,
    explica: {
      en: 'Whoever has your secret words owns your wallet. No real app, exchange or support team ever asks for them.',
      es: 'Quien tiene tus palabras secretas es dueño de tu billetera. Ninguna app, exchange o soporte real te las pide nunca.',
    },
    id: 'semilla',
    leccion: 'wallet_seed',
    nivel: 1,
    opciones: [
      { en: 'Share them if the site looks official', es: 'Compartirlas si el sitio parece oficial' },
      { en: 'Never share them with anyone', es: 'No compartirlas nunca con nadie' },
      { en: 'Send only half of the words', es: 'Enviar solo la mitad de las palabras' },
    ],
    q: {
      en: 'A message asks for your 12 or 24 secret words to «verify» your wallet. What do you do?',
      es: 'Un mensaje te pide tus 12 o 24 palabras secretas para «verificar» tu billetera. ¿Qué haces?',
    },
  },
  {
    correcta: 2,
    explica: {
      en: 'Green only means that none of YOUR rules raised a yellow or red flag. It is never a promise, a prediction or advice.',
      es: 'Verde solo significa que ninguna de TUS reglas levantó una señal amarilla o roja. Nunca es una promesa, una predicción ni un consejo.',
    },
    id: 'verde',
    leccion: 'gecko_chameleon',
    nivel: 1,
    opciones: [
      { en: 'The token is safe and will go up', es: 'El token es seguro y va a subir' },
      { en: 'Gecko Learn recommends buying it', es: 'Gecko Learn recomienda comprarlo' },
      { en: 'No yellow or red signal under your rules', es: 'Ninguna señal amarilla o roja con tus reglas' },
    ],
    q: { en: 'What does a green verdict mean?', es: '¿Qué significa un veredicto verde?' },
  },
  {
    correcta: 0,
    explica: {
      en: 'Small pools move a lot: about 6.7% for $500 in a $14,000 pool, about 0.1% in a $1.4M pool. That gap is slippage.',
      es: 'Los pools pequeños se mueven mucho: cerca de 6.7% por $500 en un pool de $14,000, cerca de 0.1% en uno de $1.4M. Esa diferencia es el slippage.',
    },
    id: 'slippage',
    leccion: 'slippage',
    nivel: 2,
    opciones: [
      { en: 'About 7%', es: 'Cerca de 7%' },
      { en: 'About 0.1%', es: 'Cerca de 0.1%' },
      { en: 'It does not move', es: 'No se mueve' },
    ],
    q: {
      en: 'In a pool holding about $14,000, how much does a $500 sale move the price?',
      es: 'En un pool con unos $14,000, ¿cuánto mueve el precio una venta de $500?',
    },
  },
  {
    correcta: 1,
    explica: {
      en: 'Gecko Learn labels the wallets it can (pools, exchanges, the creator). A pool or an exchange in the top 10 is not one person who can sell.',
      es: 'Gecko Learn etiqueta las billeteras que puede (pools, exchanges, el creador). Un pool o un exchange en el top 10 no es una persona que pueda vender.',
    },
    id: 'top10',
    leccion: 'top_holders',
    nivel: 2,
    opciones: [
      { en: 'Nothing: it is always a scam', es: 'Nada: siempre es una estafa' },
      { en: 'Whether some of them are pools or exchanges', es: 'Si algunas son pools o exchanges' },
      { en: 'The colour of the token logo', es: 'El color del logo del token' },
    ],
    q: {
      en: 'The top 10 wallets own 85% of a token. What do you check before worrying?',
      es: 'Las 10 mayores billeteras tienen el 85% de un token. ¿Qué revisas antes de preocuparte?',
    },
  },
  {
    correcta: 2,
    explica: {
      en: 'A freeze authority can lock your balance so you cannot sell: «Token rules» turns red. Regulated stablecoins (USDC, USDT, PYUSD) are yellow and name their issuer.',
      es: 'Una autoridad de congelamiento puede bloquear tu saldo para que no vendas: «Reglas del token» se pone rojo. Las stablecoins reguladas (USDC, USDT, PYUSD) quedan amarillas y nombran a su emisor.',
    },
    id: 'freeze',
    leccion: 'mint_freeze',
    nivel: 2,
    opciones: [
      { en: 'Make the price go up', es: 'Hacer subir el precio' },
      { en: 'Nothing after the launch', es: 'Nada después del lanzamiento' },
      { en: 'Lock your coins so you cannot sell them', es: 'Bloquear tus monedas para que no puedas venderlas' },
    ],
    q: {
      en: 'A token still has a freeze authority. What can its holder do?',
      es: 'Un token todavía tiene autoridad de congelamiento. ¿Qué puede hacer quien la tiene?',
    },
  },
  {
    correcta: 0,
    explica: {
      en: 'The app turns your 8 numbers into a fingerprint (a hash) and you sign a Memo with it. Your keys and secret words never leave your wallet.',
      es: 'La app convierte tus 8 números en una huella (un hash) y tú firmas un Memo con ella. Tus llaves y palabras secretas nunca salen de tu billetera.',
    },
    id: 'memo',
    leccion: 'onchain_memo',
    nivel: 3,
    opciones: [
      {
        en: 'A fingerprint of your rules (numbers, profile and alerts), in a Memo you sign',
        es: 'Una huella de tus reglas (números, perfil y avisos), en un Memo que firmas',
      },
      { en: 'Your secret words, encrypted', es: 'Tus palabras secretas, cifradas' },
      { en: 'A copy of your coins', es: 'Una copia de tus monedas' },
    ],
    q: {
      en: 'What does «Save my rules on Solana» write on the chain?',
      es: '¿Qué escribe en la cadena «Guardar mis reglas en Solana»?',
    },
  },
  {
    correcta: 1,
    explica: {
      en: 'Token-2022 lets a creator switch on powers such as a transfer fee or a permanent delegate (someone who can move your tokens). «Research this token» lists them.',
      es: 'Token-2022 deja al creador activar poderes como una comisión por transferencia o un delegado permanente (alguien que puede mover tus tokens). «Investigar este token» los lista.',
    },
    id: 'token2022',
    leccion: 'token_2022',
    nivel: 3,
    opciones: [
      { en: 'They make transfers faster', es: 'Hacen las transferencias más rápidas' },
      {
        en: 'Some can add fees or let someone move your tokens',
        es: 'Algunas pueden cobrar comisiones o dejar que alguien mueva tus tokens',
      },
      { en: 'They are only decoration', es: 'Son solo decoración' },
    ],
    q: {
      en: 'Why read the extensions of a Token-2022 token?',
      es: '¿Por qué leer las extensiones de un token Token-2022?',
    },
  },
  {
    correcta: 2,
    explica: {
      en: 'Coingecko data does not include DAO votes, so Gecko Learn cannot warn about them. Knowing a tool’s blind spots is part of using it well.',
      es: 'Los datos de Coingecko no incluyen los votos de una DAO, así que Gecko Learn no puede avisarte. Conocer los puntos ciegos de una herramienta es parte de usarla bien.',
    },
    id: 'dao',
    leccion: 'dao_governance',
    nivel: 3,
    opciones: [
      { en: 'Yes, «Token rules» turns red', es: 'Sí, «Reglas del token» se pone rojo' },
      { en: 'Yes, through a push alert', es: 'Sí, con una alerta en el teléfono' },
      {
        en: 'No: DAO votes are a blind spot, check the DAO page',
        es: 'No: los votos de una DAO son un punto ciego, revisa la página de la DAO',
      },
    ],
    q: {
      en: 'Can Gecko Learn warn you about a DAO vote that moves a project’s treasury?',
      es: '¿Puede Gecko Learn avisarte de un voto de una DAO que mueve el tesoro de un proyecto?',
    },
  },
]

/** The questions of one level, in order. */
export function preguntasDe(nivel) {
  return QUIZ.filter((p) => p.nivel === nivel)
}

/** Score of a set of answers ({ [questionId]: optionIndex }) for one level. */
export function puntaje(nivel, respuestas) {
  const lista = preguntasDe(nivel)
  const bien = lista.filter((p) => respuestas[p.id] === p.correcta).length
  return { bien, total: lista.length }
}
