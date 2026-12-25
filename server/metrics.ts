import type { MiddlewareHandler } from 'hono'
import { matchedRoutes } from 'hono/route'
import { collectDefaultMetrics, Histogram, Registry } from 'prom-client'

export const metrics = new Registry()
collectDefaultMetrics({ register: metrics })

const seconds = new Histogram({
  name: 'http_request_duration_seconds', help: 'How long each answer took', registers: [metrics],
  labelNames: ['method', 'route', 'status'], buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
})

/** One time series for each route, never for each address. What only a wildcard catches is a page or a file. */
export const measure: MiddlewareHandler = async (c, next) => {
  if (c.req.path === '/healthz' || c.req.path === '/metrics') return next()
  const end = seconds.startTimer({ method: c.req.method })
  await next()
  end({ route: matchedRoutes(c).findLast((r) => !r.path.endsWith('*'))?.path ?? 'page', status: c.res.status })
}
