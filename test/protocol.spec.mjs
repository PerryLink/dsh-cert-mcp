// Protocol robustness regressions: malformed frames, notifications, registry shape.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { handleRequest, isRegistry } from '../src/server.js'

const ENTRY = fileURLToPath(new URL('../src/index.js', import.meta.url))

test('stdio stays alive on a null frame and does not answer notifications', () => {
  const result = spawnSync(process.execPath, [ENTRY], {
    input: 'null\n{"jsonrpc":"2.0","method":"notifications/cancelled","params":{}}\n{"jsonrpc":"2.0","id":1,"method":"ping"}\n',
    encoding: 'utf8',
    timeout: 5000,
  })
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /"code":-32600/)
  assert.match(result.stdout, /"id":1/)
  assert.doesNotMatch(result.stdout, /notifications\/cancelled/)
})

test('registry shape validation rejects malformed snapshots', () => {
  assert.equal(isRegistry({ entries: [] }), true)
  assert.equal(isRegistry({ entries: [{ repo: 'a/b', grade: 'A' }] }), true)
  assert.equal(isRegistry(null), false)
  assert.equal(isRegistry({ entries: 'not-an-array' }), false)
  assert.equal(isRegistry({ entries: [{ grade: 'A' }] }), false)
})

test('concurrent and repeated offline refreshes share one attempt', async () => {
  const originalFetch = globalThis.fetch
  let calls = 0
  globalThis.fetch = async () => {
    calls += 1
    await new Promise((resolve) => setTimeout(resolve, 10))
    throw new Error('offline')
  }
  try {
    const request = { jsonrpc: '2.0', id: 9, method: 'tools/call', params: { name: 'list_certified', arguments: {} } }
    const [first, second] = await Promise.all([handleRequest(request), handleRequest({ ...request, id: 10 })])
    assert.equal(first.error, undefined)
    assert.equal(second.error, undefined)
    assert.equal(calls, 1, 'concurrent calls must share one refresh')
    const third = await handleRequest({ ...request, id: 11 })
    assert.equal(third.error, undefined)
    assert.equal(calls, 1, 'a failed refresh must be throttled')
  } finally {
    globalThis.fetch = originalFetch
  }
})
