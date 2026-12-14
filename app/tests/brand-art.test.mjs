// Brand art (owner's brand guide, 2026-12-14): every picture the app requires exists, its declared shape matches the
// real file (a wrong ratio squashes the gecko), and the launcher icon files are the new gecko, not Expo's default.
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const artFile = join(app, 'src/features/tour/gecko-art.ts')

/** Width and height from a PNG header (IHDR). */
function pngSize(file) {
  const b = readFileSync(file)
  assert.equal(b.toString('ascii', 1, 4), 'PNG', `${file} is not a PNG`)
  return { h: b.readUInt32BE(20), w: b.readUInt32BE(16) }
}

describe('brand art', () => {
  const src = readFileSync(artFile, 'utf8')
  const entries = [...src.matchAll(/ratio: ([\d\s/.]+), src: require\('([^']+)'\)/g)].map((m) => ({
    file: resolve(dirname(artFile), m[2]),
    ratio: m[1].includes('/') ? Number(m[1].split('/')[0]) / Number(m[1].split('/')[1]) : Number(m[1]),
  }))

  it('lists the 4 states, the 5 poses and the faces', () => {
    assert.equal(entries.length, 14)
    for (const name of ['gecko-ok', 'gecko-watch', 'gecko-exit', 'gecko-nodata']) assert.ok(src.includes(`${name}.png`))
    for (const pose of ['professor', 'researcher', 'assistant', 'signer', 'watcher'])
      assert.ok(src.includes(`pose-${pose}.png`), pose)
  })

  it('every file exists and its declared ratio matches the picture', () => {
    for (const e of entries) {
      assert.ok(existsSync(e.file), e.file)
      const { h, w } = pngSize(e.file)
      assert.ok(Math.abs(w / h - e.ratio) < 0.02, `${e.file}: real ${w}x${h}, declared ${e.ratio.toFixed(3)}`)
    }
  })

  it('the launcher icon layers named in app.json exist (the APK check of the real icon is apk-icono)', () => {
    const cfg = JSON.parse(readFileSync(join(app, 'app.json'), 'utf8')).expo
    const ai = cfg.android.adaptiveIcon
    for (const f of [cfg.icon, ai.foregroundImage, ai.backgroundImage, ai.monochromeImage]) {
      assert.ok(f && existsSync(join(app, f)), `missing icon file ${f}`)
    }
    const fg = pngSize(join(app, ai.foregroundImage))
    assert.equal(fg.w, fg.h, 'adaptive foreground must be square')
  })
})
