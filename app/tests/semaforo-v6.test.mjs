// The v6 fields of docs/CONTRATO_API.md explain, they do not judge: every block is additive and the app hides it
// when the live server (still v4/v5) does not send the field. These tests exercise the pure functions that prepare
// the data, no rendering.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  TIPOS_CARTERA,
  prepararMemecoin,
  prepararPorQueFalta,
  prepararQueEsCartera,
  prepararTipoCartera,
} from '../src/features/semaforo/util/semaforo-v6.mjs'

const RESPUESTA_V5 = {
  mint: 'mint-fixture-v5',
  informe: {
    areas: [{ color: 'green', id: 'mercado', razones: ['liquidez ok'], titulo: 'Mercado' }],
    global: 'green',
    resumen: 'ok',
    segundaOpinion: { banda: 'alta', fuente: 'GT Score (GeckoTerminal)', puntos: 78 },
  },
  carteras: {
    mayores: [{ direccion: 'dir-fixture-1', etiqueta: null, pct: 12, valorUsd: 10, vendiendo: null }],
    nota: 'nota',
  },
  atribucion: 'Powered by Coingecko API',
}

const RESPUESTA_V6 = {
  mint: 'mint-fixture-v6',
  informe: {
    areas: [
      {
        color: 'grey',
        id: 'creador',
        razones: [],
        titulo: 'El creador',
        porQueFalta: {
          causa: 'sin-dato',
          texto: 'CoinGecko no identifica al creador de este token',
          significa: 'No sabemos si el creador vende: tómalo como un punto a mirar',
        },
      },
      {
        color: 'yellow',
        id: 'mercado',
        razones: ['liquidez baja'],
        titulo: 'Mercado',
        porQueFalta: {
          causa: 'no-se-pudo-preguntar',
          texto: 'No pude preguntarle a CoinGecko ahora; vuelve a intentar',
          significa: 'No sabemos la liquidez ahora: desconocido, nunca seguro',
        },
      },
    ],
    global: 'yellow',
    resumen: 'ojo',
    memecoin: {
      es: true,
      senales: ['categoria-meme', 'launchpad'],
      texto: 'Parece una memecoin (categoría meme, launchpad). Las memecoin suben y bajan por moda.',
      peligros: [
        {
          color: 'rojo',
          id: 'autoridades',
          texto: 'El mint o el freeze siguen activos: pueden crear o congelar tokens.',
        },
        { color: 'amarillo', id: 'edad', texto: 'El mercado tiene menos de 7 días.' },
        { color: 'verde', id: 'launchpad', texto: 'Ya salió del launchpad.' },
        { color: 'gris', id: 'gtScore', texto: 'Sin dato del GT Score.' },
      ],
      noVe: 'No vemos snipers, bundlers ni si la liquidez está bloqueada; el GT Score sí los incluye.',
    },
  },
  carteras: {
    mayores: [
      {
        direccion: 'dir-fixture-lp',
        etiqueta: 'LP',
        pct: 20,
        queEs: 'Reserva de liquidez (LP): el dinero del mercado del token, no una persona.',
        tipo: 'lp',
        valorUsd: 100,
      },
      {
        direccion: 'dir-fixture-creador',
        etiqueta: null,
        pct: 15,
        queEs: 'El creador del token.',
        tipo: 'creador',
        valorUsd: 80,
      },
      {
        direccion: 'dir-fixture-etiquetada',
        etiqueta: 'Exchange',
        pct: 10,
        queEs: 'Etiqueta de CoinGecko: Exchange.',
        tipo: 'etiquetada',
        valorUsd: 50,
      },
      {
        direccion: 'dir-fixture-sin',
        etiqueta: null,
        pct: 5,
        queEs: 'Sin etiqueta: puede ser una persona, una bóveda, una tesorería o un exchange.',
        tipo: 'desconocida',
        valorUsd: 20,
      },
    ],
    nota: 'nota',
  },
  queEs: {
    tipo: 'sin-operaciones',
    texto:
      'No tiene compras ni ventas registradas: suele ser una bóveda, tesorería, exchange o reserva (sin confirmar).',
  },
  atribucion: 'Powered by Coingecko API',
}

describe('bloques v6 opcionales', () => {
  it('una respuesta v5 no produce nada nuevo: todas las funciones devuelven null', () => {
    assert.equal(prepararPorQueFalta(RESPUESTA_V5.informe.areas[0].porQueFalta), null)
    assert.equal(prepararTipoCartera(RESPUESTA_V5.carteras.mayores[0].tipo), null)
    assert.equal(prepararMemecoin(RESPUESTA_V5.informe.memecoin), null)
    assert.equal(prepararQueEsCartera(RESPUESTA_V5.queEs), null)
  })

  it('una respuesta v6 de fixture produce la explicación, el tipo de cada cartera y la tarjeta memecoin', () => {
    assert.deepEqual(prepararPorQueFalta(RESPUESTA_V6.informe.areas[0].porQueFalta), {
      causa: 'sin-dato',
      significa: 'No sabemos si el creador vende: tómalo como un punto a mirar',
      texto: 'CoinGecko no identifica al creador de este token',
    })
    assert.equal(prepararPorQueFalta(RESPUESTA_V6.informe.areas[1].porQueFalta)?.causa, 'no-se-pudo-preguntar')

    assert.deepEqual(
      RESPUESTA_V6.carteras.mayores.map((h) => prepararTipoCartera(h.tipo)),
      [...TIPOS_CARTERA],
    )
    for (const h of RESPUESTA_V6.carteras.mayores) assert.ok(h.queEs.trim().length > 0)

    const meme = prepararMemecoin(RESPUESTA_V6.informe.memecoin)
    assert.ok(meme)
    assert.equal(meme.es, true)
    assert.deepEqual(
      meme.peligros.map((p) => p.color),
      ['rojo', 'amarillo', 'verde', 'gris'],
    )
    assert.equal(meme.peligros.length, 4)
    assert.ok(meme.senales.includes('categoria-meme'))
    assert.match(meme.noVe, /snipers/)

    assert.deepEqual(prepararQueEsCartera(RESPUESTA_V6.queEs), {
      tipo: 'sin-operaciones',
      texto:
        'No tiene compras ni ventas registradas: suele ser una bóveda, tesorería, exchange o reserva (sin confirmar).',
    })
  })

  it('memecoin.es false o null: sin chip ni tarjeta', () => {
    for (const es of [false, null]) {
      const meme = prepararMemecoin({ es, peligros: [{ color: 'rojo', texto: 'x' }], noVe: 'y' })
      assert.ok(meme)
      assert.notEqual(meme.es, true)
    }
    assert.equal(prepararMemecoin({})?.es, null)
    assert.equal(prepararMemecoin(undefined), null)
    assert.equal(prepararMemecoin('memecoin'), null)
  })

  it('un tipo desconocido se trata como «Sin etiqueta» y nunca rompe', () => {
    assert.equal(prepararTipoCartera('otro'), 'desconocida')
    assert.equal(prepararTipoCartera('LP'), 'lp')
    assert.equal(prepararTipoCartera(' Creador '), 'creador')
    assert.equal(prepararTipoCartera(''), null)
    assert.equal(prepararTipoCartera(null), null)
    assert.equal(prepararTipoCartera(7), null)
  })

  it('los campos mal formados se descartan sin romper', () => {
    assert.equal(prepararPorQueFalta({}), null)
    assert.equal(prepararPorQueFalta({ causa: 'otra', texto: 'x' }), null)
    assert.equal(prepararPorQueFalta({ causa: 'sin-dato' }), null)
    assert.deepEqual(prepararPorQueFalta({ causa: 'sin-dato', texto: 'falta' }), {
      causa: 'sin-dato',
      significa: '',
      texto: 'falta',
    })

    assert.equal(prepararQueEsCartera({ tipo: 'sin-operaciones' }), null)
    assert.deepEqual(prepararQueEsCartera({ texto: 'hola', tipo: 'otro' }), { tipo: null, texto: 'hola' })

    const meme = prepararMemecoin({
      es: true,
      peligros: [{ color: 'morado', texto: 'raro' }, null, { texto: '' }, { texto: 'sin id' }],
      senales: ['x', '', 3],
    })
    assert.deepEqual(meme.peligros, [
      { color: 'gris', id: 'peligro-1', texto: 'raro' },
      { color: 'gris', id: 'peligro-2', texto: 'sin id' },
    ])
    assert.deepEqual(meme.senales, ['x'])
  })
})
