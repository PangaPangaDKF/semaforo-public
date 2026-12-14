// i18n gates (2026-12-11, UI v7):
// 1. Every Spanish key has an English key and vice versa, with the same kind of value.
// 2. No .tsx file shows a literal text to the user: JSX text, text props (label, placeholder, title…), toast/alert
//    fields and `new Error('…')` messages must come from src/i18n. Only the brand and network names below are allowed.
//    The owner tested the app in Spanish and still saw «Seeker verified», «Balance», «Reset to Default»…
// 3. The brand is written «Coingecko» (brand guide, docs/MARCA.md §0), never «CoinGecko», in any UI string.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import ts from 'typescript'

import { en } from '../src/i18n/en.ts'
import { es } from '../src/i18n/es.ts'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')

/** Leaf paths of a translation object: [{ key: 'a.b', kind: 'string' }]. */
function leaves(obj, prefix = '') {
  const out = []
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object') out.push(...leaves(v, key))
    else out.push({ key, kind: typeof v, value: v })
  }
  return out
}

describe('i18n parity', () => {
  const esLeaves = new Map(leaves(es).map((l) => [l.key, l]))
  const enLeaves = new Map(leaves(en).map((l) => [l.key, l]))

  it('every es key exists in en', () => {
    const missing = [...esLeaves.keys()].filter((k) => !enLeaves.has(k))
    assert.deepEqual(missing, [])
  })

  it('every en key exists in es', () => {
    const missing = [...enLeaves.keys()].filter((k) => !esLeaves.has(k))
    assert.deepEqual(missing, [])
  })

  it('same kind of value and no empty strings', () => {
    const bad = []
    for (const [k, l] of esLeaves) {
      const other = enLeaves.get(k)
      if (other && other.kind !== l.kind) bad.push(`${k}: ${l.kind} vs ${other.kind}`)
      if (l.kind === 'string' && l.value.trim() === '') bad.push(`es.${k} empty`)
      if (other?.kind === 'string' && other.value.trim() === '') bad.push(`en.${k} empty`)
    }
    assert.deepEqual(bad, [])
  })

  it('writes the brand «Coingecko», never «CoinGecko»', () => {
    const bad = [...leaves(es), ...leaves(en)].filter(
      (l) => typeof l.value === 'string' && l.value.includes('CoinGecko'),
    )
    assert.deepEqual(
      bad.map((l) => l.key),
      [],
    )
  })
})

// ---------------------------------------------------------------------------------------------------------------
// Literal UI text in .tsx

/** Names that are the same in every language (brands, networks, symbols). */
const ALLOWED_TEXT = new Set([
  'Semáforo',
  'Gecko Learn',
  'Solana',
  'Coingecko',
  'GeckoTerminal',
  'Mainnet',
  'Devnet',
  'Testnet',
  'Localhost',
  // token tickers
  'SOL',
  'SPL',
  'USDC',
])
const TEXT_PROPS = new Set([
  'accessibilityHint',
  'accessibilityLabel',
  'actionLabel',
  'description',
  'label',
  'loadingLabel',
  'placeholder',
  'title',
])

function hasWords(text) {
  const trimmed = text.replace(/\s+/g, ' ').trim()
  if (!/\p{L}{2,}/u.test(trimmed)) return false
  return !ALLOWED_TEXT.has(trimmed)
}

function tsxFiles(dir) {
  const out = []
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f)
    if (fs.statSync(p).isDirectory()) out.push(...tsxFiles(p))
    else if (f.endsWith('.tsx')) out.push(p)
  }
  return out
}

/** Literal strings shown to the user: [{ file, line, text }]. */
export function literalUiStrings(source, file = 'x.tsx') {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const hits = []
  const add = (node, text) => {
    if (!hasWords(text)) return
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
    hits.push({ file: path.relative(root, file), line: line + 1, text: text.trim().slice(0, 60) })
  }
  const literalText = (node) =>
    node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : null
  const templateText = (node) =>
    node && ts.isTemplateExpression(node)
      ? [node.head.text, ...node.templateSpans.map((s) => s.literal.text)].join(' ')
      : null

  /** Literal strings an expression can render: 'x', `x ${y}`, a ? 'x' : 'y', a ?? 'x'. */
  const textsOf = (node) => {
    if (!node) return []
    if (ts.isParenthesizedExpression(node)) return textsOf(node.expression)
    const direct = literalText(node) ?? templateText(node)
    if (direct !== null) return [direct]
    if (ts.isConditionalExpression(node)) return [...textsOf(node.whenTrue), ...textsOf(node.whenFalse)]
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken) {
      return textsOf(node.right)
    }
    return []
  }
  const addAll = (node, expr) => {
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
    if (lines[line]?.includes('i18n-ignore')) return
    for (const text of textsOf(expr)) add(node, text)
  }
  const lines = source.split('\n')

  function visit(node) {
    if (ts.isJsxText(node)) add(node, node.text)
    else if (ts.isJsxAttribute(node) && TEXT_PROPS.has(node.name.getText(sf)) && node.initializer) {
      const init = node.initializer
      addAll(init, ts.isJsxExpression(init) ? init.expression : init)
    } else if (ts.isJsxExpression(node) && (ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent))) {
      addAll(node, node.expression)
    } else if (ts.isPropertyAssignment(node) && TEXT_PROPS.has(node.name.getText(sf))) {
      addAll(node.initializer, node.initializer)
    } else if (ts.isNewExpression(node) && node.expression.getText(sf) === 'Error' && node.arguments?.[0]) {
      addAll(node.arguments[0], node.arguments[0])
    } else if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      /(label|text|title)$/i.test(node.name.getText(sf))
    ) {
      // const label = account.label ?? 'Mobile wallet'; const balanceText = … 'Loading...'
      addAll(node.initializer, node.initializer)
    } else if (ts.isParameter(node) && node.name.getText(sf) === 'children' && node.initializer) {
      addAll(node.initializer, node.initializer)
    } else if (ts.isBindingElement(node) && node.name.getText(sf) === 'children' && node.initializer) {
      addAll(node.initializer, node.initializer)
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return hits
}

describe('literal UI text in .tsx', () => {
  it('the detector catches the shapes it must catch', () => {
    const sample = `
      export function A() {
        return (
          <View>
            <Text>Seeker verified</Text>
            <Button label="Reset to Default" />
            <Input placeholder={'RPC URL'} />
            <Text>{ok ? 'Ready' : 'Disabled'}</Text>
            <Text>{\`\${n} URL updated\`}</Text>
          </View>
        )
      }
      toast.show({ label: 'Could not disconnect wallet' })
      throw new Error('Not enough SOL')
      const label = account.label ?? 'Mobile wallet'
      function B({ children = 'Connect Wallet' }) {}
      throw new Error('Provider missing') // i18n-ignore: developer error, never shown
      const cls = ok ? 'text-xs font-bold' : 'eye-outline'
    `
    assert.equal(literalUiStrings(sample).length, 10)
  })

  it('lets brand names, numbers and symbols through', () => {
    const sample = `<View><Text>Semáforo</Text><Text>/100</Text><Text> · </Text><Text>✕</Text><Text>{t.a}</Text></View>`
    assert.deepEqual(literalUiStrings(sample), [])
  })

  it('no .tsx under src shows a literal text', () => {
    const hits = tsxFiles(path.join(root, 'src')).flatMap((f) => literalUiStrings(fs.readFileSync(f, 'utf8'), f))
    assert.deepEqual(hits, [])
  })
})
