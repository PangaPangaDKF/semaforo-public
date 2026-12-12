// Uniwind turns `className` into styles ONLY on react-native's own components (its metro plugin rewrites imports from
// 'react-native'; node_modules/uniwind/dist/module/components/native/ lists them) and on heroui-native, which is built
// on it. On any other component `className` is silently IGNORED.
// PROVEN 2026-12-07 on the owner's phone: four tabs wrapped their screen in react-native-safe-area-context's
// SafeAreaView with className="flex-1"; the class was dropped, the view had no height, the inner ScrollView collapsed
// to 0 and every tab showed only the background. Fix: style={{ flex: 1 }}. This test keeps it from coming back.
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const ALLOWED = /^(react-native|heroui-native(\/.*)?|@\/.*|\.{1,2}\/.*)$/

function tsxFiles(dir) {
  const out = []
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f)
    if (fs.statSync(p).isDirectory()) out.push(...tsxFiles(p))
    else if (f.endsWith('.tsx')) out.push(p)
  }
  return out
}

/** Tags that receive className but come from a module Uniwind does not style: [{ file, tag, from }]. */
export function foreignClassName(source, file = '') {
  const imported = {}
  for (const m of source.matchAll(/import\s+(?:type\s+)?([\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g)) {
    for (const raw of m[1].replace(/[{}]/g, ',').split(',')) {
      const name = raw
        .trim()
        .split(/\s+as\s+/)
        .pop()
      if (name) imported[name] = m[2]
    }
  }
  const hits = []
  for (const m of source.matchAll(/<([A-Z][\w]*)(?:\.[\w]+)?\b[^>]*?\bclassName=/g)) {
    const from = imported[m[1]]
    if (from && !ALLOWED.test(from)) hits.push({ file, tag: m[1], from })
  }
  return hits
}

describe('className only on components Uniwind styles', () => {
  it('flags the 2026-12-07 shape (SafeAreaView from safe-area-context) and allows react-native', () => {
    const bad =
      'import { SafeAreaView } from \'react-native-safe-area-context\'\nconst A = () => <SafeAreaView className="flex-1" />'
    assert.deepEqual(
      foreignClassName(bad).map((h) => h.tag),
      ['SafeAreaView'],
    )
    const good = 'import { View } from \'react-native\'\nconst A = () => <View className="flex-1" />'
    assert.deepEqual(foreignClassName(good), [])
  })

  it('no .tsx file under src/ passes className to a foreign component', () => {
    const hits = tsxFiles(path.join(root, 'src')).flatMap((f) =>
      foreignClassName(fs.readFileSync(f, 'utf8'), path.relative(root, f)),
    )
    assert.deepEqual(hits, [], hits.map((h) => `${h.file}: <${h.tag}> from ${h.from}`).join('\n'))
  })
})
