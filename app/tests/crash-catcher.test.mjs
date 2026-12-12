import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

import crashCatcher from '../plugins/with-crash-catcher.js'

const fixture = (name) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8')
const count = (text, needle) => text.split(needle).length - 1

describe('with-crash-catcher', () => {
  it('inserta el manejador nativo una sola vez en MainApplication', () => {
    const original = fixture('MainApplication.kt')
    const patched = crashCatcher.applyToMainApplication(original)
    assert.notEqual(patched, original)
    assert.equal(count(patched, '// semaforo-crash-catcher begin'), 1)
    assert.equal(count(patched, 'Thread.setDefaultUncaughtExceptionHandler'), 1)
    assert.match(patched, /semaforo_crash/)
    assert.equal(count(patched, 'val previousCrashHandler = Thread.getDefaultUncaughtExceptionHandler()'), 1)
    assert.match(patched, /\.commit\(\)/)
  })

  it('no duplica el manejador en una segunda pasada', () => {
    const once = crashCatcher.applyToMainApplication(fixture('MainApplication.kt'))
    const twice = crashCatcher.applyToMainApplication(once)
    assert.equal(twice, once)
    assert.equal(count(twice, 'Thread.setDefaultUncaughtExceptionHandler'), 1)
  })

  it('instala el manejador en attachBaseContext, antes de los proveedores y de onCreate', () => {
    // Android crea los ContentProviders (androidx.startup, WorkManager) antes de Application.onCreate;
    // la falla real del 2026-12-07 ocurrió ahí, así que el manejador debe existir antes.
    const patched = crashCatcher.applyToMainApplication(fixture('MainApplication.kt'))
    const attach = patched.indexOf('override fun attachBaseContext(base: android.content.Context)')
    const superAttach = patched.indexOf('super.attachBaseContext(base)', attach)
    const handler = patched.indexOf('Thread.setDefaultUncaughtExceptionHandler')
    const onCreate = patched.indexOf('override fun onCreate()')
    assert.ok(attach >= 0)
    assert.ok(superAttach > attach)
    assert.ok(handler > superAttach)
    assert.ok(onCreate > handler)
    assert.equal(count(patched, 'override fun attachBaseContext'), 1)
  })

  it('se niega a duplicar un attachBaseContext que ya exista', () => {
    const withAttach = fixture('MainApplication.kt').replace(
      'class MainApplication : Application(), ReactApplication {\n',
      'class MainApplication : Application(), ReactApplication {\n  override fun attachBaseContext(base: android.content.Context) {\n    super.attachBaseContext(base)\n  }\n',
    )
    assert.throws(() => crashCatcher.applyToMainApplication(withAttach), /attachBaseContext/)
  })

  it('muestra el diálogo después de super.onCreate en MainActivity', () => {
    const original = fixture('MainActivity.kt')
    const patched = crashCatcher.applyToMainActivity(original)
    assert.notEqual(patched, original)
    assert.equal(count(patched, '// semaforo-crash-catcher begin'), 1)
    const onCreate = patched.indexOf('override fun onCreate')
    const superCall = patched.indexOf('super.onCreate(', onCreate)
    const dialog = patched.indexOf('android.app.AlertDialog.Builder', onCreate)
    assert.ok(onCreate >= 0)
    assert.ok(superCall > onCreate)
    assert.ok(dialog > superCall)
    assert.match(patched, /Intent\.ACTION_SEND/)
    assert.match(patched, /CLIPBOARD_SERVICE/)
  })

  it('no duplica el diálogo en una segunda pasada', () => {
    const once = crashCatcher.applyToMainActivity(fixture('MainActivity.kt'))
    const twice = crashCatcher.applyToMainActivity(once)
    assert.equal(twice, once)
    assert.equal(count(twice, 'android.app.AlertDialog.Builder'), 1)
  })
})
