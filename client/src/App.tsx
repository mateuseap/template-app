import { useEffect, useState, type FormEvent } from 'react'
import project from '../../project.json'
import { add, list, remove, tick, type Item } from './api'

export function App() {
  const [items, setItems] = useState<Item[] | null>(null)
  const [kept, setKept] = useState(true)
  const [text, setText] = useState('')
  const [trouble, setTrouble] = useState('')

  // Says what went wrong and shows again what the server has.
  const load = () => list().then((all) => { setItems(all.items); setKept(all.kept); setTrouble('') }).catch((e: Error) => setTrouble(e.message))
  const attempt = (work: Promise<unknown>) => work.then(load, async (e: Error) => { await load(); setTrouble(e.message) })
  useEffect(() => void load(), [])

  const send = (event: FormEvent) => {
    event.preventDefault()
    if (text.trim()) attempt(add(text).then(() => setText('')))
  }

  return (
    <main>
      <header>
        <span className="mark" aria-hidden="true">{project.title[0]}</span>
        <h1>{project.title}</h1>
        <p>{project.about}</p>
      </header>

      <section>
        <h2>Try it</h2>
        <div>
          <form onSubmit={send}>
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={200} aria-label="Something to remember" placeholder="Something to remember" />
            <button disabled={!text.trim()}>Add</button>
          </form>
          {trouble && <p role="alert">{trouble}</p>}
          <ul>
            {items?.map((item) => (
              <li key={item.id}>
                <label><input type="checkbox" checked={item.done} onChange={(e) => attempt(tick(item.id, e.target.checked))} /><span>{item.text}</span></label>
                <button className="plain" onClick={() => attempt(remove(item.id))} aria-label={`Remove ${item.text}`}>Remove</button>
              </li>
            ))}
          </ul>
          {items && <p className="note">{kept ? 'Saved in PostgreSQL, and copied every night.' : 'No database: this list lives until the next restart.'}</p>}
        </div>
      </section>

      <section>
        <h2>Start here</h2>
        <dl>
          <div><dt><code>client/src/App.tsx</code></dt><dd>This page. Replace all of it.</dd></div>
          <div><dt><code>server/items.ts</code></dt><dd>The API behind the list above.</dd></div>
          <div><dt><code>server/migrations</code></dt><dd>One file for each change to the database.</dd></div>
          <div><dt><code>project.json</code></dt><dd>The name, the sentence and the hue.</dd></div>
        </dl>
      </section>
    </main>
  )
}
