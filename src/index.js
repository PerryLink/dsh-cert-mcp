#!/usr/bin/env node
// Stdio transport for dsh-cert-mcp: newline-delimited JSON-RPC on stdin/stdout.

import readline from 'node:readline'
import { handleRequest } from './server.js'

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity })

for await (const line of rl) {
  if (!line.trim()) continue
  let req
  try {
    req = JSON.parse(line)
  } catch {
    continue // ignore malformed frames
  }
  if (req === null || typeof req !== 'object' || Array.isArray(req)) {
    process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } })}\n`)
    continue
  }
  const hasId = Object.prototype.hasOwnProperty.call(req, 'id')
  try {
    const res = await handleRequest(req)
    // JSON-RPC notifications carry no id and must not receive a response.
    if (res !== null && hasId) process.stdout.write(`${JSON.stringify(res)}\n`)
  } catch (error) {
    if (hasId) {
      process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id: req.id ?? null, error: { code: -32603, message: String(error?.message ?? error) } })}\n`)
    }
  }
}
