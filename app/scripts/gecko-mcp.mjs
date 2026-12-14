#!/usr/bin/env node
/**
 * Gecko Learn Q&A as an MCP server (stdio, JSON-RPC 2.0, no dependencies). It serves the SAME base the in-app
 * Gecko assistant uses (src/features/assistant/gecko-kb.mjs), so an AI agent and the app always give one answer.
 *
 *   claude mcp add gecko-learn -- node app/scripts/gecko-mcp.mjs
 *
 * Tools: gecko_ask (a question in English or Spanish), gecko_topics (every topic), gecko_answer (one topic by id).
 * Read-only, offline, no keys.
 */
import { createInterface } from 'node:readline'
import { pathToFileURL } from 'node:url'

import { accionesDe, buscarRespuesta, entradaPorId, KB } from '../src/features/assistant/gecko-kb.mjs'

const PROTOCOL_VERSION = '2024-11-05'
const LANG = { type: 'string', enum: ['en', 'es'], description: 'Answer language (default en).' }

const TOOLS = [
  {
    name: 'gecko_ask',
    description:
      'Ask the Gecko anything about the Gecko Learn app (features, colours, rules, alerts, selling). Returns the best answer, or the topic list when nothing matches.',
    inputSchema: {
      type: 'object',
      properties: { question: { type: 'string' }, lang: LANG },
      required: ['question'],
      additionalProperties: false,
    },
    run: ({ question, lang }) => {
      const e = buscarRespuesta(question)
      if (!e) return { found: false, topics: temas(lang) }
      return respuesta(e, lang)
    },
  },
  {
    name: 'gecko_topics',
    description: 'List every topic the Gecko can answer, grouped by app feature.',
    inputSchema: { type: 'object', properties: { lang: LANG }, additionalProperties: false },
    run: ({ lang }) => ({ topics: temas(lang) }),
  },
  {
    name: 'gecko_answer',
    description: 'Get one topic by its id (from gecko_topics).',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' }, lang: LANG },
      required: ['id'],
      additionalProperties: false,
    },
    run: ({ id, lang }) => {
      const e = entradaPorId(id)
      if (!e) throw new Error(`unknown topic id: ${id}`)
      return respuesta(e, lang)
    },
  },
]

const l = (lang) => (lang === 'es' ? 'es' : 'en')
const temas = (lang) => KB.map((e) => ({ id: e.id, feature: e.feature, question: e.q[l(lang)] }))
const respuesta = (e, lang) => ({
  found: true,
  id: e.id,
  feature: e.feature,
  question: e.q[l(lang)],
  answer: e.a[l(lang)],
  actions: accionesDe(e, l(lang)),
})

function badArgs(schema, args) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) return 'arguments must be an object'
  for (const k of schema.required ?? [])
    if (typeof args[k] !== 'string' || !args[k].trim()) return `${k} must be a non-empty string`
  for (const k of Object.keys(args)) {
    const p = schema.properties[k]
    if (!p) return `unknown argument: ${k}`
    if (typeof args[k] !== 'string') return `${k} must be a string`
    if (p.enum && !p.enum.includes(args[k])) return `${k} must be one of ${p.enum.join(', ')}`
  }
  return null
}

export function handle(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'invalid request' } }
  }
  if (msg.id === undefined) return null // notifications get no reply
  const { id, method, params } = msg
  const ok = (result) => ({ jsonrpc: '2.0', id, result })
  const err = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } })
  if (method === 'initialize') {
    return ok({
      protocolVersion: PROTOCOL_VERSION,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: 'gecko-learn', version: '1.0.0' },
    })
  }
  if (method === 'ping') return ok({})
  if (method === 'tools/list') {
    return ok({
      tools: TOOLS.map(({ name, description, inputSchema }) => ({
        name,
        description,
        inputSchema,
        annotations: { readOnlyHint: true, openWorldHint: false },
      })),
    })
  }
  if (method === 'tools/call') {
    const t = TOOLS.find((x) => x.name === params?.name)
    if (!t) return err(-32602, `unknown tool: ${params?.name}`)
    const args = params.arguments ?? {}
    const bad = badArgs(t.inputSchema, args)
    if (bad) return err(-32602, bad)
    try {
      return ok({ content: [{ type: 'text', text: JSON.stringify(t.run(args)) }] })
    } catch (e) {
      return ok({ isError: true, content: [{ type: 'text', text: String(e?.message ?? e) }] })
    }
  }
  return err(-32601, `method not found: ${method}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createInterface({ input: process.stdin }).on('line', (line) => {
    if (!line.trim()) return
    let msg
    try {
      msg = JSON.parse(line)
    } catch {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } })}\n`,
      )
      return
    }
    const r = handle(msg)
    if (r) process.stdout.write(`${JSON.stringify(r)}\n`)
  })
}
