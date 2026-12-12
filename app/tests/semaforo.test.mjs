import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  PROFILE_PRESETS,
  buildRulesMemo,
  canonicalizeJson,
  encodeSplTransferCheckedData,
  encodeSystemTransferData,
  extractParsedMintDecimals,
  filterAndMergeAlertChanges,
  formatCreatorSales,
  formatPct,
  formatStoryLine,
  formatUpdatedAgo,
  formatUsd,
  hasTooManyDecimals,
  healthBand,
  isValidSolanaAddress,
  normalizeTrafficColor,
  parseScannedSolanaTarget,
  resolveApiPerfil,
  shortAddress,
  toRawTokenAmount,
  validateProfileNumbers,
} from '../src/features/semaforo/util/semaforo-core.mjs'

const JUP_MINT = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN'
const DEVNET_USDC = '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'

describe('Rules validation & profile resolution', () => {
  it('accepts all built-in presets', () => {
    for (const [id, preset] of Object.entries(PROFILE_PRESETS)) {
      const res = validateProfileNumbers(preset)
      assert.equal(res.ok, true, `preset ${id} should validate`)
    }
  })

  it('rejects out-of-range and NaN numbers', () => {
    const res = validateProfileNumbers({
      ...PROFILE_PRESETS.normal,
      gtMin: 150,
      devMaxPct: 'not-a-number',
    })
    assert.equal(res.ok, false)
    assert.equal(res.errors.gtMin, 'out_of_range')
    assert.equal(res.errors.devMaxPct, 'invalid_number')
  })

  it('enforces cross-field ordering for top10 and liquidity thresholds', () => {
    const res = validateProfileNumbers({
      ...PROFILE_PRESETS.normal,
      top10Amarillo: 80,
      top10Rojo: 60,
      liquidezRoja: 100000,
      liquidezAmarilla: 20000,
    })
    assert.equal(res.ok, false)
    assert.equal(res.errors.top10Amarillo, 'yellow_above_red')
    assert.equal(res.errors.liquidezRoja, 'red_above_yellow_liquidity')
  })

  it('resolves API perfil string for presets and validated object for custom mine profile', () => {
    assert.equal(resolveApiPerfil('prudente', PROFILE_PRESETS.normal), 'prudente')
    assert.equal(resolveApiPerfil('normal', PROFILE_PRESETS.normal), 'normal')
    assert.equal(resolveApiPerfil('arriesgado', PROFILE_PRESETS.normal), 'arriesgado')

    const custom = { ...PROFILE_PRESETS.normal, devMaxPct: 12, gtMin: 55 }
    const resolved = resolveApiPerfil('mio', custom)
    assert.deepEqual(resolved, custom)
  })
})

describe('Memo builders & canonical SHA-256', () => {
  it('produces identical semaforo-reglas:v1:<sha256> memos regardless of object key order', async () => {
    const numbersA = {
      top10Rojo: 75,
      top10Amarillo: 50,
      liquidezRoja: 10000,
      liquidezAmarilla: 50000,
      edadMinDias: 7,
      devMaxPct: 15,
      gtMin: 40,
      ventaMaxPct: 60,
    }
    const numbersB = {
      ventaMaxPct: 60,
      gtMin: 40,
      devMaxPct: 15,
      edadMinDias: 7,
      liquidezAmarilla: 50000,
      liquidezRoja: 10000,
      top10Amarillo: 50,
      top10Rojo: 75,
    }

    const memoA = await buildRulesMemo({
      selectedProfile: 'mio',
      customNumbers: numbersA,
      alertRed: true,
      alertYellow: true,
    })
    const memoB = await buildRulesMemo({
      selectedProfile: 'mio',
      customNumbers: numbersB,
      alertRed: true,
      alertYellow: true,
    })

    assert.equal(memoA.memo, memoB.memo)
    assert.match(memoA.memo, /^semaforo-reglas:v1:[0-9a-f]{64}$/)
    assert.equal(canonicalizeJson({ b: 2, a: 1 }), '{"a":1,"b":2}')
  })
})

describe('Traffic light invariant & alert diffing', () => {
  it('never maps missing, null, or unknown color data to green', () => {
    assert.equal(normalizeTrafficColor(null), 'grey')
    assert.equal(normalizeTrafficColor(undefined), 'grey')
    assert.equal(normalizeTrafficColor(''), 'grey')
    assert.equal(normalizeTrafficColor('unknown'), 'grey')
    assert.equal(normalizeTrafficColor('gris'), 'grey')
    assert.equal(normalizeTrafficColor('verde'), 'green')
    assert.equal(normalizeTrafficColor('amarillo'), 'yellow')
    assert.equal(normalizeTrafficColor('rojo'), 'red')
  })

  it('maps v3 health points to the contract bands and keeps missing data out of green', () => {
    assert.equal(healthBand(100), 'green')
    assert.equal(healthBand(70), 'green')
    assert.equal(healthBand(69), 'yellow')
    assert.equal(healthBand(40), 'yellow')
    assert.equal(healthBand(39), 'red')
    assert.equal(healthBand(0), 'red')
    assert.equal(healthBand(null), null)
    assert.equal(healthBand(undefined), null)
    assert.equal(healthBand('80'), null)
    assert.equal(healthBand(Number.NaN), null)
  })

  it('filters alert changes by user preference and generates Sell project deep links', () => {
    const cambios = [
      {
        clave: `proyecto:${JUP_MINT}`,
        titulo: 'JUP',
        texto: 'Creator sold tokens',
        color: 'rojo',
        mint: JUP_MINT,
      },
      {
        clave: `proyecto:${DEVNET_USDC}`,
        titulo: 'USDC',
        texto: 'Liquidity warning',
        color: 'amarillo',
        mint: DEVNET_USDC,
      },
    ]
    const estados = {
      [`proyecto:${JUP_MINT}`]: 'rojo',
      [`proyecto:${DEVNET_USDC}`]: 'amarillo',
    }

    const redOnly = filterAndMergeAlertChanges({
      cambios,
      estados,
      prevUltimos: { [`proyecto:${JUP_MINT}`]: 'verde' },
      alertRed: true,
      alertYellow: false,
    })

    assert.equal(redOnly.notifications.length, 1)
    assert.equal(redOnly.notifications[0].mint, JUP_MINT)
    assert.equal(redOnly.notifications[0].route, `/proyecto/${JUP_MINT}?fromAlert=1`)
    assert.equal(redOnly.nextUltimos[`proyecto:${DEVNET_USDC}`], 'amarillo')

    const deduped = filterAndMergeAlertChanges({
      cambios,
      estados,
      prevUltimos: redOnly.nextUltimos,
      alertRed: true,
      alertYellow: true,
    })
    assert.equal(deduped.notifications.length, 0)
  })
})

describe('Solana QR/address parsing, formatters & instruction byte layouts', () => {
  it('validates 32-byte base58 addresses and parses Solana Pay QR URIs', () => {
    assert.equal(isValidSolanaAddress(JUP_MINT), true)
    assert.equal(isValidSolanaAddress('11111111111111111111111111111111'), true)
    assert.equal(isValidSolanaAddress('invalid0OIl'), false)

    const payQr = `solana:${JUP_MINT}?amount=3&spl-token=${DEVNET_USDC}`
    const parsed = parseScannedSolanaTarget(payQr)
    assert.equal(parsed.address, JUP_MINT)
    assert.equal(parsed.splTokenMint, DEVNET_USDC)
    assert.equal(parsed.query, DEVNET_USDC)
  })

  it('converts decimal token input into exact raw BigInt string', () => {
    assert.equal(toRawTokenAmount('3', 6), '3000000')
    assert.equal(toRawTokenAmount('0.01', 9), '10000000')
    assert.equal(toRawTokenAmount('12.345678', 6), '12345678')
    assert.equal(toRawTokenAmount('12.3456789', 6), null)
    assert.equal(toRawTokenAmount('0', 6), null)
    assert.equal(toRawTokenAmount('-5', 6), null)
  })

  it('rejects extra fractional digits instead of truncating and flags hasTooManyDecimals', () => {
    assert.equal(hasTooManyDecimals('12.3456789', 6), true)
    assert.equal(toRawTokenAmount('12.3456789', 6), null)
    assert.equal(hasTooManyDecimals('1.0000000', 6), true)
    assert.equal(toRawTokenAmount('1.0000000', 6), null)
    assert.equal(hasTooManyDecimals('1.5', 0), true)
    assert.equal(toRawTokenAmount('1.5', 0), null)
    assert.equal(hasTooManyDecimals('12.345678', 6), false)
    assert.equal(hasTooManyDecimals('abc', 6), false)
  })

  it('extracts mint decimals from jsonParsed getAccountInfo responses', () => {
    assert.equal(
      extractParsedMintDecimals({
        data: {
          parsed: { info: { decimals: 6, isInitialized: true }, type: 'mint' },
          program: 'spl-token',
          space: 82n,
        },
      }),
      6,
    )
    assert.equal(
      extractParsedMintDecimals({
        data: {
          parsed: { info: { decimals: 9 }, type: 'mint' },
          program: 'spl-token-2022',
          space: 82n,
        },
      }),
      9,
    )
    assert.equal(extractParsedMintDecimals({ data: ['AAAA', 'base64'] }), null)
    assert.equal(extractParsedMintDecimals({ data: { parsed: { info: {}, type: 'account' } } }), null)
    assert.equal(extractParsedMintDecimals(null), null)
  })

  it('formats USD, percentages, relative times, creator sales and story lines safely', () => {
    assert.equal(formatUsd(1_438_320), '$1.44M')
    assert.equal(formatUsd(10_000), '$10,000')
    assert.equal(formatUsd(null), '—')
    assert.equal(formatPct(4.25, { signed: true }), '+4.3%')
    assert.equal(shortAddress(JUP_MINT, 4), 'JUPy…DvCN')
    assert.equal(formatUpdatedAgo(1_000_000 - 180_000, 'en', 1_000_000), 'updated 3 min ago')
    assert.equal(formatUpdatedAgo(1_000_000 - 180_000, 'es', 1_000_000), 'hace 3 min')
    assert.deepEqual(formatCreatorSales(0), { status: 'none', count: 0 })
    assert.deepEqual(formatCreatorSales(2), { status: 'sold', count: 2 })
    assert.deepEqual(formatCreatorSales(null), { status: 'unknown', count: null })
    assert.equal(formatStoryLine('ATH $2.04 in Jan 2024'), 'ATH $2.04 in Jan 2024')
    assert.equal(formatStoryLine({ resumen: 'Volume down 40%' }), 'Volume down 40%')
  })

  it('encodes System Transfer and SPL TransferChecked instruction bytes accurately', () => {
    const sys = encodeSystemTransferData(10_000_000n) // 0.01 SOL
    assert.equal(sys.length, 12)
    const sysView = new DataView(sys.buffer)
    assert.equal(sysView.getUint32(0, true), 2)
    assert.equal(sysView.getBigUint64(4, true), 10_000_000n)

    const spl = encodeSplTransferCheckedData(3_000_000n, 6) // 3 USDC
    assert.equal(spl.length, 10)
    const splView = new DataView(spl.buffer)
    assert.equal(splView.getUint8(0), 12)
    assert.equal(splView.getBigUint64(1, true), 3_000_000n)
    assert.equal(splView.getUint8(9), 6)
  })
})
