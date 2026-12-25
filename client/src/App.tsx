import { initHeader } from '@originlabsbr/halora/header'
import { startReveal } from '@originlabsbr/halora/reveal'
import { initTheme } from '@originlabsbr/halora/theme'
import { useEffect, useState, type FormEvent } from 'react'
import project from '../../project.json'
import { add, list, remove, tick, type Item } from './api'

const start = [
  ['client/src/App.tsx', 'This page. Replace all of it.'],
  ['client/src/brand.css', 'The colours and the letters.'],
  ['server/items.ts', 'The API behind the list above.'],
  ['server/migrations', 'One file for each change to the database.'],
  ['project.json', 'The name, the sentence and the hue.'],
]

const Icon = ({ path }: { path: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
)

export function App() {
  useEffect(() => {
    const stop = [initTheme().destroy, startReveal(), initHeader()]
    return () => stop.forEach((end) => end())
  }, [])

  return (
    <>
      <div className="ha-page-lights" aria-hidden="true" />
      <header className="ha-header">
        <div className="ha-header__bar">
          <a className="ha-brand" href="/"><span className="mark" aria-hidden="true">{project.title[0]}</span><span className="ha-brand__name">{project.title}</span></a>
          <div className="ha-header__actions">
            <button type="button" className="ha-icon-button ha-theme-toggle" data-ha-theme-toggle aria-label="Switch theme">
              <span className="ha-theme-toggle__sun"><Icon path="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></span>
              <span className="ha-theme-toggle__moon"><Icon path="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5" /></span>
            </button>
          </div>
        </div>
      </header>

      <main className="ha-container">
        <section className="ha-hero ha-hero--start">
          <p className="ha-eyebrow ha-reveal"><span className="ha-pulse-dot" aria-hidden="true" />It is live</p>
          <h1 className="ha-display title ha-reveal"><span className="ha-hl">{project.title}</span></h1>
          <p className="ha-lede ha-reveal">{project.about}</p>
        </section>

        <h2 className="ha-h3 ha-reveal">Try it</h2>
        <Items />

        <h2 className="ha-h3 ha-reveal">Start here</h2>
        <div className="pair">
          <section className="ha-card ha-card--glass ha-reveal">
            <dl className="steps">{start.map(([file, what]) => <div key={file}><dt>{file}</dt><dd>{what}</dd></div>)}</dl>
          </section>
          <Colour />
        </div>
      </main>
    </>
  )
}

/** An example from end to end: a page, an API and a table. Replace it with what the project is about. */
function Items() {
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
    <section className="ha-card ha-card--glass ha-card--wash ha-reveal">
      <form className="add" onSubmit={send}>
        <input className="ha-input" value={text} onChange={(e) => setText(e.target.value)} maxLength={200} aria-label="Something to remember" placeholder="Something to remember" />
        <button className="ha-button ha-button--primary" disabled={!text.trim()}>Add</button>
      </form>
      {trouble && <p className="ha-alert ha-alert--danger" role="alert">{trouble}</p>}
      {!!items?.length && (
        <ul className="ha-list ha-list--plain ha-list--divided items" role="list">
          {items.map((item) => (
            <li key={item.id}>
              <label className="ha-check"><input className="ha-check__input" type="checkbox" checked={item.done} onChange={(e) => attempt(tick(item.id, e.target.checked))} /><span>{item.text}</span></label>
              <button className="ha-button ha-button--ghost ha-button--sm" onClick={() => attempt(remove(item.id))} aria-label={`Remove ${item.text}`}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      {items && <p className="ha-small">{kept ? 'Saved in PostgreSQL, and copied every night.' : 'No database: this list lives until the next restart.'}</p>}
    </section>
  )
}

/** Moves the hue of the whole page, to choose the one of the project. */
function Colour() {
  const [hue, setHue] = useState(project.hue)
  useEffect(() => document.documentElement.style.setProperty('--hue', String(hue)), [hue])
  return (
    <section className="ha-card ha-card--glass ha-reveal">
      <h3 className="ha-card__title" id="colour">Choose its colour</h3>
      <input className="hue" type="range" min="0" max="359" value={hue} onChange={(e) => setHue(e.target.valueAsNumber)} aria-labelledby="colour" />
      <p className="ha-card__text">Any of them can be read, light and dark. Keep it in <code className="ha-inline-code">project.json</code>: <code className="ha-inline-code">"hue": {hue}</code></p>
    </section>
  )
}
