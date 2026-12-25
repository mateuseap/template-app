import { readdir, readFile } from 'node:fs/promises'
import postgres from 'postgres'

/** Null when the project was created without a database. */
export const sql = process.env.DATABASE_URL ? postgres(process.env.DATABASE_URL, { max: 10, onnotice: () => {} }) : null

export const reachable = () => sql ? sql`select 1`.then(() => true, () => false) : Promise.resolve(true)
export const close = () => sql ? sql.end({ timeout: 5 }) : Promise.resolve()

/** Runs each file of migrations/ once, in the order of the names. Two copies starting together wait for each other. */
export async function migrate() {
  if (!sql) return console.log('No DATABASE_URL: everything is kept in memory')
  const folder = new URL('migrations/', import.meta.url)
  const files = (await readdir(folder)).filter((f) => f.endsWith('.sql')).sort()
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(20261224)`
    await tx`create table if not exists migration (name text primary key, at timestamptz not null default now())`
    const done = new Set((await tx`select name from migration`).map((row) => row.name))
    for (const file of files.filter((f) => !done.has(f))) {
      await tx.unsafe(await readFile(new URL(file, folder), 'utf8'))
      await tx`insert into migration ${tx({ name: file })}`
      console.log(`Migration ${file}`)
    }
  })
}
