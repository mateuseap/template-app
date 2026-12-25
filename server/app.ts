import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { HTTPException } from 'hono/http-exception'
import { secureHeaders } from 'hono/secure-headers'
import { reachable } from './db.ts'
import { items } from './items.ts'
import { measure, metrics } from './metrics.ts'

export const app = new Hono()

app.use(measure)
app.use(secureHeaders({
  contentSecurityPolicy: { defaultSrc: ["'self'"], imgSrc: ["'self'", 'data:'], fontSrc: ["'self'", 'data:'], styleSrc: ["'self'", "'unsafe-inline'"], objectSrc: ["'none'"], baseUri: ["'none'"], frameAncestors: ["'none'"] },
}))

// The cluster asks this every ten seconds, and only sends visitors while the answer is good.
app.get('/healthz', async (c) => (await reachable()) ? c.text('ok') : c.text('the database does not answer', 503))
// Closed to the outside by the address of the app. Prometheus reads it from inside.
app.get('/metrics', async (c) => c.text(await metrics.metrics(), 200, { 'content-type': metrics.contentType }))

app.use('/api/*', bodyLimit({ maxSize: 100 * 1024 }))
app.route('/api/items', items)
app.all('/api/*', (c) => c.json({ error: 'There is nothing at this address.' }, 404))

app.use('/assets/*', serveStatic({ root: 'dist', onFound: (_, c) => c.header('Cache-Control', 'public, max-age=31536000, immutable') }))
app.get('/assets/*', (c) => c.notFound())
app.get('*', serveStatic({ root: 'dist' }), serveStatic({ path: 'dist/index.html' })) // an address without a file is a page of the client

app.onError((error, c) => {
  if (error instanceof HTTPException) return c.json({ error: error.message }, error.status)
  console.error(error)
  return c.json({ error: 'Something broke on our side.' }, 500)
})
