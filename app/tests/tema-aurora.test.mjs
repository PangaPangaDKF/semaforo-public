import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

const css = readFileSync(new URL('../src/global.css', import.meta.url), 'utf8')

/** Text of a { ... } block that follows `marker`, matching braces (ignores braces in comments). */
function blockAfter(marker) {
  const start = css.indexOf(marker)
  assert.notEqual(start, -1, `missing ${marker} in global.css`)
  const open = css.indexOf('{', start)
  let depth = 0
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1
    else if (css[i] === '}') {
      depth -= 1
      if (depth === 0) return css.slice(open + 1, i)
    }
  }
  throw new Error(`unclosed block for ${marker}`)
}

/** --color-* declarations of a block, as name -> raw value. */
function colorTokens(block) {
  const tokens = {}
  for (const match of block.matchAll(/(--color-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    tokens[match[1].slice('--color-'.length)] = match[2].trim()
  }
  return tokens
}

const claro = colorTokens(blockAfter('@variant light'))
const oscuro = colorTokens(blockAfter('@variant dark'))

function parseColor(raw) {
  const value = raw.trim().toLowerCase()
  const hex = value.match(/^#([0-9a-f]{3,8})$/)
  if (hex) {
    let digits = hex[1]
    if (digits.length === 3 || digits.length === 4) digits = [...digits].map((d) => d + d).join('')
    const r = parseInt(digits.slice(0, 2), 16)
    const g = parseInt(digits.slice(2, 4), 16)
    const b = parseInt(digits.slice(4, 6), 16)
    const a = digits.length === 8 ? parseInt(digits.slice(6, 8), 16) / 255 : 1
    return { a, b, g, r }
  }
  const rgb = value.match(/^rgba?\(([^)]+)\)$/)
  if (rgb) {
    const parts = rgb[1]
      .split(/[ ,/]+/)
      .filter(Boolean)
      .map(Number)
    return { a: parts.length > 3 ? parts[3] : 1, b: parts[2], g: parts[1], r: parts[0] }
  }
  throw new Error(`cannot parse colour ${raw}`)
}

/** Paints `top` (may be translucent) over `bottom` (opaque). */
function over(top, bottom) {
  const t = typeof top === 'string' ? parseColor(top) : top
  const b = typeof bottom === 'string' ? parseColor(bottom) : bottom
  const mix = (x, y) => x * t.a + y * (1 - t.a)
  return { a: 1, b: mix(t.b, b.b), g: mix(t.g, b.g), r: mix(t.r, b.r) }
}

function luminance({ b, g, r }) {
  const channel = (v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(fg, bg) {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function resolve(raw) {
  return typeof raw === 'string' ? parseColor(raw) : raw
}

function ratio(tokens, fg, bg) {
  const background = bg
    .split('>')
    .map((name) => tokens[name])
    .reduce((acc, raw, index) => (index === 0 ? resolve(raw) : over(raw, acc)))
  return contrast(parseColor(tokens[fg]), background)
}

describe('tema: claro y oscuro declaran las mismas claves', () => {
  it('has exactly the same --color-* key set in both themes', () => {
    assert.deepEqual(Object.keys(claro).sort(), Object.keys(oscuro).sort())
  })

  it('keeps the §10 names and their app aliases in sync', () => {
    for (const tokens of [claro, oscuro]) {
      assert.equal(tokens.fondo, tokens.lienzo)
      assert.equal(tokens.texto, tokens.tinta)
      assert.equal(tokens['texto-2'], tokens['tinta-media'])
      assert.equal(tokens.mut, tokens['tinta-suave'])
      assert.equal(tokens.tarjeta2, tokens['tarjeta-alta'])
    }
  })

  it('declares every semantic token §10 needs', () => {
    const required = [
      'fondo',
      'tarjeta',
      'texto',
      'texto-2',
      'mut',
      'dato',
      'dato-fuerte',
      'firma',
      'firma-relleno-1',
      'firma-relleno-2',
      'firma-relleno-3',
      'aurora-rejilla',
      'aurora-verde',
      'aurora-morado',
      'aurora-cian',
      'aurora-banda-verde',
      'aurora-banda-cian',
      'aurora-esquina-verde',
      'aurora-esquina-cian',
      'barra-vidrio',
      'veredicto-ok',
      'veredicto-ok-relleno',
      'veredicto-ok-tinta',
      'veredicto-ojo',
      'veredicto-ojo-relleno',
      'veredicto-ojo-tinta',
      'veredicto-salir',
      'veredicto-salir-relleno',
      'veredicto-salir-tinta',
      'veredicto-gris',
      'veredicto-gris-relleno',
      'veredicto-gris-tinta',
    ]
    for (const theme of [claro, oscuro]) {
      for (const name of required) {
        assert.ok(theme[name], `missing --color-${name}`)
      }
    }
  })
})

describe('contraste WCAG de los pares texto/fondo de §10 (mínimo 4.5)', () => {
  const pairs = [
    ['texto', 'fondo'],
    ['texto-2', 'fondo'],
    ['mut', 'fondo'],
    ['texto', 'tarjeta>fondo'],
    ['texto-2', 'tarjeta>fondo'],
    ['mut', 'tarjeta>fondo'],
    ['dato', 'tarjeta>fondo'],
    ['firma', 'tarjeta>fondo'],
    ['veredicto-ok', 'tarjeta>fondo'],
    ['veredicto-ojo', 'tarjeta>fondo'],
    ['veredicto-salir', 'tarjeta>fondo'],
    ['veredicto-gris', 'tarjeta>fondo'],
    ['veredicto-ok-tinta', 'veredicto-ok-suave>tarjeta>fondo'],
    ['veredicto-ojo-tinta', 'veredicto-ojo-suave>tarjeta>fondo'],
    ['veredicto-salir-tinta', 'veredicto-salir-suave>tarjeta>fondo'],
    ['veredicto-gris-tinta', 'veredicto-gris-suave>tarjeta>fondo'],
    ['dato-tinta', 'dato-fuerte'],
    ['firma-tinta', 'firma-relleno-1'],
    ['firma-tinta', 'firma-relleno-2'],
    ['firma-tinta', 'firma-relleno-3'],
  ]

  for (const [themeName, tokens] of [
    ['claro', claro],
    ['oscuro', oscuro],
  ]) {
    it(`${themeName}: every text pair reaches AA`, () => {
      const failures = []
      for (const [fg, bg] of pairs) {
        const value = ratio(tokens, fg, bg)
        if (value < 4.5) failures.push(`${fg} on ${bg} = ${value.toFixed(2)}`)
      }
      assert.deepEqual(failures, [])
    })
  }
})
