import { serve } from '@hono/node-server'
import { app } from './app.ts'
import { close, migrate } from './db.ts'

await migrate()
const server = serve({ fetch: app.fetch, port: Number(process.env.PORT ?? 8080) }, ({ port }) => console.log(`Listening on ${port}`))

// A release stops this process: finish what was asked, then leave.
process.on('SIGTERM', () => server.close(() => void close().then(() => process.exit(0))))
