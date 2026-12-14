export type Idioma = 'en' | 'es';

export function idiomaDe(valor?: string | string[]): Idioma {
  return valor === 'es' ? 'es' : 'en';
}

export function otroIdioma(idioma: Idioma): Idioma {
  return idioma === 'en' ? 'es' : 'en';
}

/** An internal link that keeps the chosen language: `?lang=es` when the page is in Spanish. */
export function conIdioma(ruta: string, idioma: Idioma): string {
  if (idioma !== 'es') return ruta;
  return `${ruta}${ruta.includes('?') ? '&' : '?'}lang=es`;
}

const EN = {
  comun: {
    marca: 'Gecko Learn',
    datos: 'Powered by Coingecko API',
    datosUrl: 'https://www.coingecko.com/en/api',
    noConsejo: 'Not financial advice',
    github: 'GitHub',
    volver: 'Back to home',
    apkCorto: 'Get the APK',
    cambiarIdioma: 'ES',
    cambiarIdiomaEtiqueta: 'Ver en español',
    noAfiliado: 'Gecko Learn is not affiliated with Coingecko or the Solana Foundation.',
    calculado: 'Scores and colours are computed by Gecko Learn, not by Coingecko.',
    ejemplo: 'example',
    sinDatos: 'No data right now',
    abreMenu: 'Menu',
    enlacesPie: 'Footer links',
    saltar: 'Skip to content',
    tema: 'Theme',
    claro: 'Light',
    oscuro: 'Dark',
  },
  nav: {
    jueces: 'Judges',
    privacidad: 'Privacy',
  },
  veredictos: {
    verde: 'OK',
    amarillo: 'Watch',
    rojo: 'Exit',
    gris: 'No data',
  },
  inicio: {
    hero: {
      titulo: 'Know if a Solana token is healthy',
      linea: 'Six health bars, the creator, the top wallets, phone alerts and a sale you sign.',
      apk: 'Download the Android APK',
      jueces: 'Judges: try it in 3 minutes',
    },
    fono: {
      proyecto: 'Project',
      perfil: 'Profile',
      salud: 'Token health',
      calculado: 'computed by Gecko Learn',
      tabs: ['Search', 'Watches', 'My rules', 'Wallets', 'Settings'],
      sinFicha: 'No token data right now.',
      datos: 'Powered by Coingecko API',
    },
    funciones: {
      barras: {
        titulo: 'Health bars',
        texto: 'Six areas from 0 to 100, fed by live Coingecko data.',
      },
      agente: {
        titulo: 'Your agent, your rules',
        texto: 'Three ready profiles or your own numbers. It never sells alone.',
      },
      carteras: {
        titulo: 'Project wallets and alerts',
        texto: 'The creator and the 5 biggest owners, each with Follow. An alert when a rule fires.',
      },
    },
    reglas: {
      titulo: 'My rules',
      perfiles: ['Cautious', 'Normal', 'Risky', 'Mine'],
      filas: [
        { nombre: 'Top 10', valor: '80%' },
        { nombre: 'Liquidity', valor: '10k' },
        { nombre: 'Creator', valor: '15%' },
        { nombre: 'GT Score', valor: '50' },
      ],
      guardar: 'Save my rules',
      nota: 'They are saved with your signature.',
    },
    avisos: {
      titulo: 'Wallets',
      creador: 'The creator',
      top: 'The 5 biggest',
      seguir: 'Follow',
      push: 'The creator sold. Your rule says “Exit”.',
      vender: 'Sell now (you sign)',
      nota: 'Your agent never sells alone.',
    },
    franja: {
      datos: {
        titulo: 'Coingecko data',
        texto: 'Prices, holders, pools, trades and supply come from the Coingecko API.',
        enlace: 'Data sources →',
      },
      firma: {
        titulo: 'Signatures on Solana',
        texto: 'Saving rules is a Memo transaction; selling is a Jupiter swap. Your wallet signs both.',
      },
    },
    final: {
      titulo: 'Try Gecko Learn on your phone.',
    },
  },
  jueces: {
    titulo: 'Judges: try it in 3 minutes',
    intro:
      'Any Android phone or the emulator; no Seeker needed. The app opens on mainnet: only saving rules and selling ask for a wallet.',
    pasosTitulo: 'Step by step',
    pasos: [
      {
        titulo: 'Install the APK',
        texto: 'Download it from the home page button and open it on the phone or the emulator.',
      },
      {
        titulo: 'Open it and search JUP, with no wallet',
        texto: 'Type JUP or Jupiter in the search box and open the project. No wallet, no sign-in.',
      },
      {
        titulo: 'Read the bars',
        texto: 'The big health bar and the 6 areas, each with its % and the real numbers behind it.',
      },
      {
        titulo: 'Change a rule and watch the % move',
        texto: 'Open My rules, move a number and go back: the areas and the health score change.',
      },
      {
        titulo: 'Follow a wallet of the project',
        texto: 'In Project wallets, tap Follow on the creator or one of the 5 biggest owners. It never asks for your wallet.',
      },
      {
        titulo: '(Optional) Connect a mainnet wallet',
        texto:
          'Only to save your rules on Solana: a Memo transaction you sign, with a network fee of ≈0.000005 SOL.',
      },
      {
        titulo: 'Sell with Jupiter (mainnet)',
        texto:
          'The quote and the unsigned swap come from Jupiter and your wallet signs. Start with a tiny amount: it is real money.',
      },
      {
        titulo: 'No SOL? Use «Devnet (test)»',
        texto:
          'Settings has a «Devnet (test)» switch for judges without SOL. Get test SOL at faucet.solana.com and try the signature flow for free.',
      },
    ],
    enlacesTitulo: 'Useful links',
    enlaces: [
      { etiqueta: 'Test SOL: faucet.solana.com', url: 'https://faucet.solana.com' },
      { etiqueta: 'Solana Explorer (mainnet)', url: 'https://explorer.solana.com' },
    ],
    fuentesTitulo: 'Data sources',
    fuentesIntro: 'Each of the 6 bars reads these Coingecko endpoints.',
    fuentes: [
      { id: 'reglas', nombre: 'Token rules', mide: 'Freeze and mint authority: can anyone freeze your coins or mint more?' },
      { id: 'creador', nombre: 'The developer', mide: 'Who created it, how much they still hold and whether they sold.' },
      { id: 'duenos', nombre: 'Who holds it', mide: 'Holders and how much the top 10 wallets concentrate.' },
      { id: 'mercado', nombre: 'Market', mide: 'Liquidity, pools and how old the market is.' },
      { id: 'actividad', nombre: 'Activity', mide: 'Trades and sells against buys. The GT Score (GeckoTerminal) is shown apart, as a second opinion.' },
      { id: 'vida', nombre: 'History', mide: 'Holders over time, volume a year ago, circulating supply and distance from the high.' },
    ],
    honestidad:
      'This is a hackathon demo on mainnet: the money and the fees are real. Sell only tiny amounts, never more than you can lose. The agent never sells alone. Not financial advice.',
    pasoApkEnCamino: 'The APK is coming: the download button shows up on the home page as soon as it is published.',
  },
  privacidad: {
    titulo: 'Privacy',
    intro: 'Short version: the server keeps no account of you.',
    puntos: [
      {
        titulo: 'Nothing stored on the server',
        texto: 'We keep no profile, no database and no history of you: only a short-lived in-memory rate limit by IP.',
      },
      {
        titulo: 'Your rules stay with you',
        texto:
          'Rules and watchlist live on your phone. You may anchor them on Solana by signing a Memo transaction, and that is public by nature.',
      },
      {
        titulo: 'Only public addresses',
        texto: 'The server sees the public addresses you ask about, the same ones anyone can read on chain.',
      },
      {
        titulo: 'Who sees your addresses',
        texto: 'Coingecko and Jupiter receive the public token and wallet addresses you ask about.',
      },
      {
        titulo: 'Never your keys',
        texto: 'A signature proves it is you; we never receive or store your private keys.',
      },
    ],
    nota: 'This site has no accounts, no cookies and no trackers.',
  },
  apk: {
    titulo: 'Android APK',
    noDisponible: 'The APK is not published yet. Meanwhile, the judges guide shows every step.',
    enCamino: 'APK coming',
    enCaminoNota: 'Not published yet',
    verGuia: 'Read the judges guide',
    disponible: 'Redirecting to the APK download…',
  },
};

export type Textos = typeof EN;

const ES: Textos = {
  comun: {
    marca: 'Gecko Learn',
    datos: 'Powered by Coingecko API',
    datosUrl: 'https://www.coingecko.com/en/api',
    noConsejo: 'No es consejo financiero',
    github: 'GitHub',
    volver: 'Volver al inicio',
    apkCorto: 'Bajar el APK',
    cambiarIdioma: 'EN',
    cambiarIdiomaEtiqueta: 'View in English',
    noAfiliado: 'Gecko Learn no está afiliado a Coingecko ni a la Solana Foundation.',
    calculado: 'Los puntajes y colores los calcula Gecko Learn, no Coingecko.',
    ejemplo: 'ejemplo',
    sinDatos: 'Sin datos ahora',
    abreMenu: 'Menú',
    enlacesPie: 'Enlaces del pie',
    saltar: 'Saltar al contenido',
    tema: 'Tema',
    claro: 'Claro',
    oscuro: 'Oscuro',
  },
  nav: {
    jueces: 'Jueces',
    privacidad: 'Privacidad',
  },
  veredictos: {
    verde: 'OK',
    amarillo: 'Vigilar',
    rojo: 'Salir',
    gris: 'Sin datos',
  },
  inicio: {
    hero: {
      titulo: 'Sabe si un token de Solana está sano',
      linea: 'Seis barras, el creador, las mayores carteras, avisos y una venta que firmas tú.',
      apk: 'Descargar el APK de Android',
      jueces: 'Jueces: pruébalo en 3 minutos',
    },
    fono: {
      proyecto: 'Proyecto',
      perfil: 'Perfil',
      salud: 'Salud del token',
      calculado: 'calculado por Gecko Learn',
      tabs: ['Buscar', 'Vigilancias', 'Mis reglas', 'Carteras', 'Ajustes'],
      sinFicha: 'No hay ficha del token ahora.',
      datos: 'Powered by Coingecko API',
    },
    funciones: {
      barras: {
        titulo: 'Barras de salud',
        texto: 'Seis áreas de 0 a 100, con datos en vivo de Coingecko.',
      },
      agente: {
        titulo: 'Tu agente, tus reglas',
        texto: 'Tres perfiles listos o tus propios números. Nunca vende solo.',
      },
      carteras: {
        titulo: 'Carteras del proyecto y avisos',
        texto: 'El creador y los 5 mayores dueños, cada uno con Seguir. Un aviso cuando salta una regla.',
      },
    },
    reglas: {
      titulo: 'Mis reglas',
      perfiles: ['Prudente', 'Normal', 'Arriesgado', 'Mío'],
      filas: [
        { nombre: 'Top 10', valor: '80%' },
        { nombre: 'Liquidez', valor: '10k' },
        { nombre: 'Creador', valor: '15%' },
        { nombre: 'GT Score', valor: '50' },
      ],
      guardar: 'Guardar mis reglas',
      nota: 'Se guardan con tu firma.',
    },
    avisos: {
      titulo: 'Carteras',
      creador: 'El creador',
      top: 'Los 5 más grandes',
      seguir: 'Seguir',
      push: 'El creador vendió. Tu regla dice «Salir».',
      vender: 'Vender ahora (firmas tú)',
      nota: 'Tu agente nunca vende solo.',
    },
    franja: {
      datos: {
        titulo: 'Datos de Coingecko',
        texto: 'Precios, dueños, pools, operaciones y oferta vienen de la API de Coingecko.',
        enlace: 'Fuentes de datos →',
      },
      firma: {
        titulo: 'Firmas en Solana',
        texto: 'Guardar reglas es una transacción Memo; vender es un swap de Jupiter. Tu billetera firma ambas.',
      },
    },
    final: {
      titulo: 'Prueba Gecko Learn en tu teléfono.',
    },
  },
  jueces: {
    titulo: 'Jueces: pruébalo en 3 minutos',
    intro:
      'Sirve cualquier teléfono Android o el emulador; no hace falta un Seeker. La app abre en mainnet: solo guardar reglas y vender piden billetera.',
    pasosTitulo: 'Paso a paso',
    pasos: [
      {
        titulo: 'Instala el APK',
        texto: 'Descárgalo con el botón de la página principal y ábrelo en el teléfono o el emulador.',
      },
      {
        titulo: 'Ábrela y busca JUP, sin billetera',
        texto: 'Escribe JUP o Jupiter en el buscador y abre el proyecto. Sin billetera y sin entrar.',
      },
      {
        titulo: 'Mira las barras',
        texto: 'La barra grande de salud y las 6 áreas, cada una con su % y los números reales que la explican.',
      },
      {
        titulo: 'Cambia una regla y mira mover el %',
        texto: 'Abre Mis reglas, mueve un número y vuelve: cambian las áreas y la salud.',
      },
      {
        titulo: 'Sigue una cartera del proyecto',
        texto:
          'En Carteras del proyecto, toca Seguir en el creador o en uno de los 5 mayores dueños. Nunca te pide la billetera.',
      },
      {
        titulo: '(Opcional) Conecta una billetera mainnet',
        texto:
          'Solo para guardar tus reglas en Solana: una transacción Memo que firmas tú, con comisión de red ≈0,000005 SOL.',
      },
      {
        titulo: 'Vende con Jupiter (mainnet)',
        texto:
          'La cotización y el cambio sin firmar vienen de Jupiter y tu billetera los firma. Empieza con un monto mínimo: es dinero real.',
      },
      {
        titulo: '¿Sin SOL? Usa «Devnet (pruebas)»',
        texto:
          'Ajustes tiene un interruptor «Devnet (pruebas)» para jueces sin SOL. Pide SOL de prueba en faucet.solana.com y prueba el flujo de firma gratis.',
      },
    ],
    enlacesTitulo: 'Enlaces útiles',
    enlaces: [
      { etiqueta: 'SOL de prueba: faucet.solana.com', url: 'https://faucet.solana.com' },
      { etiqueta: 'Solana Explorer (mainnet)', url: 'https://explorer.solana.com' },
    ],
    fuentesTitulo: 'Fuentes de datos',
    fuentesIntro: 'Cada una de las 6 barras lee estos endpoints de Coingecko.',
    fuentes: [
      { id: 'reglas', nombre: 'Reglas del token', mide: 'Autoridad de congelar y crear: ¿alguien puede congelar tus monedas o crear más?' },
      { id: 'creador', nombre: 'El creador', mide: 'Quién lo creó, cuánto tiene todavía y si vendió.' },
      { id: 'duenos', nombre: 'Quién lo tiene', mide: 'Dueños y cuánto se concentra en las 10 primeras billeteras.' },
      { id: 'mercado', nombre: 'Mercado', mide: 'Liquidez, pools y la edad del mercado.' },
      { id: 'actividad', nombre: 'Actividad', mide: 'Operaciones y ventas contra compras. El GT Score (GeckoTerminal) va aparte, como segunda opinión.' },
      { id: 'vida', nombre: 'Historia', mide: 'Dueños en el tiempo, volumen de hace un año, oferta circulante y distancia al máximo.' },
    ],
    honestidad:
      'Es una demo de hackatón en mainnet: el dinero y las comisiones son reales. Vende solo montos mínimos, nunca más de lo que puedes perder. El agente nunca vende solo. No es consejo financiero.',
    pasoApkEnCamino: 'El APK está en camino: el botón de descarga aparece en la página principal apenas lo publiquemos.',
  },
  privacidad: {
    titulo: 'Privacidad',
    intro: 'En corto: el servidor no guarda nada de ti.',
    puntos: [
      {
        titulo: 'Nada guardado en el servidor',
        texto: 'No guardamos perfil, ni base de datos, ni historial tuyo: solo un límite de peticiones por IP, en memoria y de corta duración.',
      },
      {
        titulo: 'Tus reglas se quedan contigo',
        texto:
          'Las reglas y tu lista viven en tu teléfono. Si quieres, las anclas en Solana firmando una transacción Memo, y eso es público por naturaleza.',
      },
      {
        titulo: 'Solo direcciones públicas',
        texto: 'El servidor ve las direcciones públicas que consultas, las mismas que cualquiera puede leer en la cadena.',
      },
      {
        titulo: 'Quién ve tus direcciones',
        texto: 'Coingecko y Jupiter reciben las direcciones públicas de tokens y carteras que consultas.',
      },
      {
        titulo: 'Nunca tus llaves',
        texto: 'Una firma demuestra que eres tú; nunca recibimos ni guardamos tus llaves privadas.',
      },
    ],
    nota: 'Este sitio no tiene cuentas, ni cookies, ni rastreadores.',
  },
  apk: {
    titulo: 'APK de Android',
    noDisponible: 'El APK todavía no está publicado. Mientras tanto, la guía para jueces muestra cada paso.',
    enCamino: 'APK en camino',
    enCaminoNota: 'Aún no está publicado',
    verGuia: 'Ver la guía para jueces',
    disponible: 'Te llevamos a la descarga del APK…',
  },
};

export const TEXTOS: Record<Idioma, Textos> = { en: EN, es: ES };

export function textosDe(idioma: Idioma): Textos {
  return TEXTOS[idioma];
}

export function usd(valor: number | null | undefined, idioma: Idioma): string {
  if (valor == null || !Number.isFinite(valor)) return '—';
  const decimales = valor >= 1 ? 2 : valor >= 0.01 ? 4 : 8;
  const numero = valor.toLocaleString(idioma === 'es' ? 'es-CO' : 'en-US', {
    minimumFractionDigits: Math.min(decimales, 2),
    maximumFractionDigits: decimales,
  });
  return `${numero} USD`;
}

export function compacto(valor: number | null | undefined, idioma: Idioma): string {
  if (valor == null || !Number.isFinite(valor)) return '—';
  return valor.toLocaleString(idioma === 'es' ? 'es-CO' : 'en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  });
}

export function porcentaje(valor: number | null | undefined, idioma: Idioma, decimales = 2): string {
  if (valor == null || !Number.isFinite(valor)) return '—';
  return `${valor.toLocaleString(idioma === 'es' ? 'es-CO' : 'en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimales,
  })} %`;
}

export function corta(direccion: string | null | undefined): string {
  if (!direccion) return '—';
  if (direccion.length <= 10) return direccion;
  return `${direccion.slice(0, 4)}…${direccion.slice(-4)}`;
}
