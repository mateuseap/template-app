import { Hono, type Context } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { sql } from './db.ts'

// An example from end to end: a table, an API and a list on the page. Replace it with what the project is about.
export type Item = { id: number; text: string; done: boolean }

let memory: Item[] = [], last = 0 // only without a database, and only until the next restart

const store = sql ? {
  list: () => sql!<Item[]>`select id::int, text, done from item order by id`,
  add: async (text: string) => (await sql!<Item[]>`insert into item ${sql!({ text })} returning id::int, text, done`)[0]!,
  tick: async (id: number, done: boolean) => (await sql!<Item[]>`update item set ${sql!({ done })} where id = ${id} returning id::int, text, done`)[0],
  remove: async (id: number) => (await sql!`delete from item where id = ${id}`).count > 0,
} : {
  list: async () => memory,
  add: async (text: string) => { const item = { id: ++last, text, done: false }; memory.push(item); return item },
  tick: async (id: number, done: boolean) => { const item = memory.find((i) => i.id === id); return item && Object.assign(item, { done }) },
  remove: async (id: number) => { const before = memory.length; memory = memory.filter((i) => i.id !== id); return memory.length < before },
}

const wrong = (message: string, status: 400 | 404 = 400) => new HTTPException(status, { message })
/** What was sent, or nothing at all when it is not JSON. Every field still has to be checked. */
const sent = async (c: Context) => (await c.req.json().catch(() => null) ?? {}) as Record<string, unknown>

const gone = () => wrong('It is not there any more.', 404)

export const items = new Hono()
  .get('/', async (c) => c.json({ items: await store.list(), kept: Boolean(sql) }))
  .post('/', async (c) => {
    const { text } = await sent(c)
    if (typeof text !== 'string' || !text.trim() || text.trim().length > 200) throw wrong('Write something, up to 200 characters.')
    return c.json(await store.add(text.trim()), 201)
  })
  .patch('/:id{[0-9]{1,9}}', async (c) => {
    const { done } = await sent(c)
    if (typeof done !== 'boolean') throw wrong('Say whether it is done.')
    const item = await store.tick(Number(c.req.param('id')), done)
    if (!item) throw gone()
    return c.json(item)
  })
  .delete('/:id{[0-9]{1,9}}', async (c) => {
    if (!await store.remove(Number(c.req.param('id')))) throw gone()
    return c.body(null, 204)
  })
