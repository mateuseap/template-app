import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { brands } from '../node_modules/@originlabsbr/halora/tokens/index.mjs'
import { checkTheme } from '../node_modules/@originlabsbr/halora/tokens/pairs.mjs'

const rules = [...readFileSync(import.meta.dirname + '/../client/src/brand.css', 'utf8').matchAll(/--ha-([a-z0-9-]+): light-dark\((.+), ((?:oklch|#).+)\);/g)]

/** What a browser shows for an oklch() with this hue, as the rgba() that Halora's checker reads. */
function shown(colour, hue) {
  const [, l, c, turn, a] = colour.match(/^oklch\(([\d.]+)% ([\d.]+) (?:var\(--hue\)|calc\(var\(--hue\) - (\d+)\))(?: \/ ([\d.]+))?\)$/) ?? []
  if (!l) return colour
  const angle = ((hue - Number(turn ?? 0)) * Math.PI) / 180
  const [A, B] = [Number(c) * Math.cos(angle), Number(c) * Math.sin(angle)]
  const [L, M, S] = [[.3963377774, .2158037573], [-.1055613458, -.0638541728], [-.0894841775, -1.291485548]].map(([x, y]) => (Number(l) / 100 + x * A + y * B) ** 3)
  const rgb = [4.0767416621 * L - 3.3077115913 * M + .2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - .3413193965 * S, -.0041960863 * L - .7034186147 * M + 1.707614701 * S]
  const byte = (v) => Math.round(255 * Math.min(1, Math.max(0, v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)))
  return `rgba(${rgb.map(byte).join(', ')}, ${a ?? 1})`
}

test('any hue can be read, in light and in dark', () => {
  assert.ok(rules.length > 15)
  const wrong = new Set()
  for (let hue = 0; hue < 360; hue++)
    for (const mode of ['light', 'dark']) {
      const theme = { ...brands.halora.themes[mode], ...Object.fromEntries(rules.map(([, name, light, dark]) => [name, shown(mode === 'light' ? light : dark, hue)])) }
      for (const pair of checkTheme(theme)) if (!pair.ok) wrong.add(`${mode}: ${pair.name} (hue ${hue}, ${pair.ratio.toFixed(2)} of ${pair.min})`)
    }
  assert.deepEqual([...wrong].slice(0, 10), [])
})
