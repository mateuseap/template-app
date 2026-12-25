// Runs once, in the first push of a repository made from this template (.github/workflows/ship.yml).
// Gives the project its own name, colour and README, then removes itself.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const { NAME: name, ABOUT: about = '', YEAR_OF: born = '' } = process.env
if (!/^[a-z][a-z0-9-]*$/.test(name ?? '')) throw new Error(`${name} is not a name for a project`)

const old = JSON.parse(readFileSync('project.json', 'utf8'))
const project = {
  name,
  title: name.replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase()),
  about: about || 'A new project.',
  hue: [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 7), // a colour of its own, from the name
}
writeFileSync('project.json', JSON.stringify(project, null, 2) + '\n')

// The name of the package, wherever the tools of the language keep it.
for (const file of ['package.json', 'package-lock.json', 'pyproject.toml', 'uv.lock'])
  if (existsSync(file)) writeFileSync(file, readFileSync(file, 'utf8').replaceAll(`"${old.name}"`, () => `"${name}"`))

const words = { ...project, year: born.slice(0, 4) || String(new Date().getFullYear()) }
const fill = (text) => text.replace(/\{\{(\w+)\}\}/g, (_, word) => words[word])
writeFileSync('README.md', fill(readFileSync('template/README.md', 'utf8')))
writeFileSync('LICENSE', readFileSync('LICENSE', 'utf8').replace(/\(c\) \d{4}/, `(c) ${words.year}`))
rmSync('template', { recursive: true })
