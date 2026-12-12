// The v5 fields of docs/CONTRATO_API.md are additive: an app built for v5 must hide every new block when the live
// server (still v4) does not send it. These tests exercise the pure functions that prepare the data, no rendering.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  bandaDePuntos,
  mostrarVendiendo,
  normalizarAtribucion,
  prepararQueMide,
  prepararSegundaOpinion,
  prepararTendencias,
} from '../src/features/semaforo/util/semaforo-v5.mjs'

const RESPUESTA_V4 = {
  mint: 'mint-v4',
  informe: {
    areas: [{ color: 'green', id: 'mercado', razones: ['liquidez ok'], titulo: 'Mercado' }],
    global: 'green',
    resumen: 'ok',
  },
  carteras: { mayores: [{ direccion: 'dir-1', etiqueta: null, pct: 12, valorUsd: 10 }], nota: 'nota' },
  atribucion: 'Powered by Coingecko API',
}

const RESPUESTA_V5 = {
  ...RESPUESTA_V4,
  mint: 'mint-v5',
  informe: {
    areas: [
      {
        color: 'yellow',
        id: 'duenos',
        queMide: {
          fuentes: ['top_holders', 'token info'],
          noVe: 'no vemos snipers ni bloqueo de liquidez',
          texto: 'Mide cuánto tiene cada billetera grande.',
        },
        razones: ['10 billeteras tienen el 65 %'],
        titulo: 'Quién lo tiene',
      },
    ],
    global: 'yellow',
    resumen: 'ojo',
    segundaOpinion: {
      banda: 'alta',
      bajoTuMinimo: true,
      detalles: { holders: 61, pool: 80 },
      fuente: 'GT Score (GeckoTerminal)',
      puntos: 78,
    },
  },
  carteras: {
    mayores: [{ direccion: 'dir-2', etiqueta: 'Ballena', pct: 8, valorUsd: 20, vendiendo: true }],
    nota: 'nota',
  },
  atribucionOnchain: 'On-chain data provided by GeckoTerminal',
}

describe('bloques v5 opcionales', () => {
  it('una respuesta v4 no produce chip, ni hoja, ni etiqueta', () => {
    assert.equal(prepararSegundaOpinion(RESPUESTA_V4.informe.segundaOpinion), null)
    assert.equal(prepararQueMide(RESPUESTA_V4.informe.areas[0].queMide), null)
    assert.equal(mostrarVendiendo(RESPUESTA_V4.carteras.mayores[0].vendiendo), false)
    assert.equal(normalizarAtribucion(RESPUESTA_V4.atribucionOnchain), null)
  })

  it('una respuesta v5 sí los produce', () => {
    const gt = prepararSegundaOpinion(RESPUESTA_V5.informe.segundaOpinion)
    assert.ok(gt)
    assert.equal(gt.chip, 'GT Score (GeckoTerminal) 78/100')
    assert.equal(gt.banda, 'alta')
    assert.equal(gt.bajoTuMinimo, true)

    assert.deepEqual(prepararQueMide(RESPUESTA_V5.informe.areas[0].queMide), {
      fuentes: ['top_holders', 'token info'],
      noVe: 'no vemos snipers ni bloqueo de liquidez',
      texto: 'Mide cuánto tiene cada billetera grande.',
    })

    assert.equal(mostrarVendiendo(RESPUESTA_V5.carteras.mayores[0].vendiendo), true)
    assert.equal(normalizarAtribucion(RESPUESTA_V5.atribucionOnchain), 'On-chain data provided by GeckoTerminal')
  })

  it('con vendiendo null no hay etiqueta (nunca «no vende»)', () => {
    assert.equal(mostrarVendiendo(null), false)
    assert.equal(mostrarVendiendo(undefined), false)
    assert.equal(mostrarVendiendo(false), false)
    assert.equal(mostrarVendiendo('true'), false)
  })

  it('con atribucion objeto o vacía se usa el texto por defecto', () => {
    assert.equal(normalizarAtribucion({ texto: 'x' }), null)
    assert.equal(normalizarAtribucion(['a']), null)
    assert.equal(normalizarAtribucion(''), null)
    assert.equal(normalizarAtribucion('   '), null)
    assert.equal(normalizarAtribucion(null), null)
    assert.equal(normalizarAtribucion(' Powered by Coingecko API '), 'Powered by Coingecko API')
  })

  it('el chip de segunda opinión cae al nombre real y a la banda de los puntos', () => {
    const sinFuente = prepararSegundaOpinion({ puntos: 47 })
    assert.ok(sinFuente)
    assert.equal(sinFuente.chip, 'GT Score (GeckoTerminal) 47/100')
    assert.equal(sinFuente.banda, 'baja')
    assert.equal(sinFuente.bajoTuMinimo, false)

    const sinPuntos = prepararSegundaOpinion({ banda: 'alta', fuente: 'GT Score (GeckoTerminal)', puntos: null })
    assert.ok(sinPuntos)
    assert.equal(sinPuntos.chip, 'GT Score (GeckoTerminal) --/100')
    assert.equal(sinPuntos.banda, 'alta')

    assert.equal(bandaDePuntos(70), 'alta')
    assert.equal(bandaDePuntos(69), 'media')
    assert.equal(bandaDePuntos(50), 'media')
    assert.equal(bandaDePuntos(49), 'baja')
    assert.equal(bandaDePuntos(null), null)
  })

  it('la hoja necesita texto; sin texto no se muestra', () => {
    assert.equal(prepararQueMide({ fuentes: ['pools'], noVe: 'x' }), null)
    assert.equal(prepararQueMide({ texto: '   ' }), null)
    assert.deepEqual(prepararQueMide({ texto: 'Mide X.' }), { fuentes: [], noVe: '', texto: 'Mide X.' })
  })

  it('tendencias limpia, deduplica por mint y corta en 8', () => {
    assert.deepEqual(prepararTendencias(undefined), [])
    assert.deepEqual(prepararTendencias([{ mint: '' }, null, 3]), [])
    const items = prepararTendencias([
      { cambio24h: 4.2, imagen: 'https://img/1.png', mint: 'm1', nombre: 'Uno', simbolo: 'UNO' },
      { mint: 'm1', nombre: 'repetido', simbolo: 'DUP' },
      ...Array.from({ length: 8 }, (_, i) => ({ mint: `x${i}`, nombre: `N${i}`, simbolo: `S${i}` })),
    ])
    assert.equal(items.length, 8)
    assert.equal(items[0].mint, 'm1')
    assert.equal(items[0].cambio24h, 4.2)
    assert.equal(items.filter((item) => item.mint === 'm1').length, 1)
  })
})
