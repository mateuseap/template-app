import assert from 'node:assert/strict'
import test, { after } from 'node:test'
import project from '../project.json' with { type: 'json' }
import { app } from '../server/app.ts'
import { close, migrate } from '../server/db.ts'

// With DATABASE_URL these run against a real database. Without it, against memory. The answers have to be the same.
await migrate()
after(close)

const ask = (path: string, method = 'GET', body?: unknown) => app.request(path, { method, body: body === undefined ? undefined : JSON.stringify(body) })

test('an item is added, ticked and removed', async () => {
  const made = await ask('/api/items', 'POST', { text: '  bread ' })
  assert.equal(made.status, 201)
  const { id, text, done } = await made.json()
  assert.deepEqual([text, done], ['bread', false])
  assert.equal((await (await ask(`/api/items/${id}`, 'PATCH', { done: true })).json()).done, true)
  assert.ok((await (await ask('/api/items')).json()).items.some((i: { id: number; done: boolean }) => i.id === id && i.done))
  assert.equal((await ask(`/api/items/${id}`, 'DELETE')).status, 204)
  assert.equal((await ask(`/api/items/${id}`, 'DELETE')).status, 404)
})

test('what is wrong is refused with a sentence', async () => {
  for (const body of [{}, { text: ' ' }, { text: 'x'.repeat(201) }, { text: 7 }, null]) {
    const answer = await ask('/api/items', 'POST', body)
    assert.equal(answer.status, 400)
    assert.match((await answer.json()).error, /\.$/)
  }
  assert.equal((await ask('/api/items/1', 'PATCH', { done: 'yes' })).status, 400)
  assert.equal((await ask('/api/nothing')).status, 404)
  assert.equal((await ask('/api/items', 'POST', { text: 'x'.repeat(200_000) })).status, 413)
})

test('the page, its files and what Prometheus reads', async () => {
  const page = await ask('/any/page')
  assert.equal(page.status, 200)
  assert.ok((await page.text()).includes(`<title>${project.title}</title>`))
  assert.match(page.headers.get('content-security-policy')!, /default-src 'self'/)
  assert.equal((await ask('/assets/nothing.js')).status, 404)
  assert.equal(await (await ask('/healthz')).text(), 'ok')
  const said = await (await ask('/metrics')).text()
  assert.ok(said.includes('http_request_duration_seconds_count{method="POST",route="/api/items",status="201"} 1'), 'counted by route')
  assert.ok(!said.includes('any/page'), 'never by address')
})
