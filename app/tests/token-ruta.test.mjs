// v30 emulator review (2026-12-14): JUP's yellow page showed a green header gecko. SOL's page, left loading under
// JUP's, finished last and wrote ITS report into the shared assistant state. Only the focused page may write it, and
// readers only accept the token of the page in the address.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

import { tokenDeLaRuta } from '../src/features/assistant/token-ruta.mjs'

const SOL = { mint: 'So11111111111111111111111111111111111111112', global: 'verde' }
const JUP = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN'

describe('tokenDeLaRuta', () => {
  it('keeps the token of the page in the address', () => {
    assert.equal(tokenDeLaRuta(`/proyecto/${SOL.mint}`, SOL), SOL)
  })
  it('drops a token written by another page (SOL under JUP)', () => {
    assert.equal(tokenDeLaRuta(`/proyecto/${JUP}`, SOL), null)
  })
  it('drops it off the token pages and when there is none', () => {
    assert.equal(tokenDeLaRuta('/reglas', SOL), null)
    assert.equal(tokenDeLaRuta(`/proyecto/${SOL.mint}`, null), null)
  })
})

describe('who writes the assistant token', () => {
  const pantalla = readFileSync(
    new URL('../src/features/semaforo/semaforo-project-screen.tsx', import.meta.url),
    'utf8',
  )
  const asistente = readFileSync(new URL('../src/features/assistant/gecko-assistant.tsx', import.meta.url), 'utf8')
  it('the project page writes it only while focused and clears only its own', () => {
    assert.match(pantalla, /useFocusEffect\(/)
    assert.match(pantalla, /clearAssistantToken\(/)
  })
  it('both readers (button and sheet) filter by the page in the address', () => {
    assert.equal((asistente.match(/tokenDeLaRuta\(pathname, useStore\(\$assistantToken\)\)/g) ?? []).length, 2)
  })
})
