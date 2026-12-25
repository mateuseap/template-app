import type { Item } from '../../server/items.ts'
export type { Item }

/** Every call to the server passes here, so every failure becomes a sentence. */
async function call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const answer = await fetch(`/api${path}`, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined }).catch(() => null)
  if (!answer) throw new Error('No connection to the server. Try again in a moment.')
  if (answer.status === 204) return undefined as T
  const said = await answer.json().catch(() => null)
  if (!answer.ok) throw new Error(said?.error ?? 'Something broke on our side.')
  return said as T
}

export const list = () => call<{ items: Item[]; kept: boolean }>('/items')
export const add = (text: string) => call<Item>('/items', 'POST', { text })
export const tick = (id: number, done: boolean) => call<Item>(`/items/${id}`, 'PATCH', { done })
export const remove = (id: number) => call<void>(`/items/${id}`, 'DELETE')
