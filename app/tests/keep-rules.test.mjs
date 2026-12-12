// The R8 keep rules that stop the startup crash (WorkDatabase_Impl.<init> stripped; bugreport 2026-12-07).
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'

const require = createRequire(import.meta.url)
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const plugin = require(path.join(root, 'plugins/with-android-keep-rules.js'))

describe('with-android-keep-rules', () => {
  it('keeps the no-arg constructor of every Room database and of WorkDatabase_Impl', () => {
    assert.match(plugin.RULES, /-keep class \* extends androidx\.room\.RoomDatabase \{ <init>\(\); \}/)
    assert.match(plugin.RULES, /-keep class androidx\.work\.impl\.WorkDatabase_Impl \{ <init>\(\); \}/)
  })
  it('appends the rules once and a second pass changes nothing', () => {
    const base = '# react-native-reanimated\n-keep class com.swmansion.reanimated.** { *; }\n'
    const once = plugin.addKeepRules(base)
    assert.ok(once.startsWith(base.trimEnd()))
    assert.equal(once.split(plugin.MARK).length - 1, 1)
    assert.equal(plugin.addKeepRules(once), once)
    assert.match(plugin.addKeepRules(''), /WorkDatabase_Impl/)
  })
  it('is registered in app.json', () => {
    const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'))
    assert.ok(app.expo.plugins.includes('./plugins/with-android-keep-rules'))
  })
})
