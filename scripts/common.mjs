import { readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { normalize } from '../lib/model.js'
import legacyFamilies from './legacy-families.json' with { type: 'json' }

export const thumbnail = m => 'thumb/' + (m.legacy || m.key) + '.webp'
export const digest = bytes => createHash('sha256').update(bytes).digest('hex')
export const revision = bytes => digest(bytes).slice(0, 16)

// Discovery runs only in Node. The browser uses the generated catalog and
// Vite's lazy imports, so reading the catalog never constructs a model.
const files = readdirSync(new URL('../models/', import.meta.url))
  .filter(f => f.endsWith('.js'))
  .sort()
export const entries = []
for (const file of files) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.js$/.test(file)) throw Error('Invalid mechanism filename: ' + file)
  const { default: spec } = await import('../models/' + file)
  if (!spec?.key || typeof spec.build !== 'function') throw Error('Expected one model in ' + file)
  entries.push({ ...spec, file: file.slice(0, -3) })
}
// Keep the original 12 shortcuts first, then extensions and numbered plates.
const rank = m =>
  m.legacy
    ? m.legacy
    : m.classic
      ? 500 + m.classic
      : m.curiosity
        ? 1000 + m.curiosity
        : m.project
          ? 2000 + m.project
          : 3000 + m.refs[0]
entries.sort((a, b) => rank(a) - rank(b))
function inSeries(item, selector) {
  if (selector === 'sequel') return !!item.classic
  if (selector === 'projects') return !!item.project
  if (selector === 'curiosities') return !!item.curiosity
  const match = selector.match(/^([pqc])(\d+)(?:-\1?(\d+))?$/i)
  if (!match) return false
  const n = { p: item.project, q: item.curiosity, c: item.classic }[match[1].toLowerCase()]
  return n >= Number(match[2]) && n <= Number(match[3] || match[2])
}
export function selected(args) {
  const targets = args.filter(x => !x.startsWith('-'))
  const selected = targets.length
    ? entries.filter(m =>
        targets.some(
          a =>
            m.file === a ||
            inSeries(m, a) ||
            (Object.hasOwn(legacyFamilies, a) && legacyFamilies[a].includes(m.key)) ||
            m.key === a ||
            m.refs.includes(+a) ||
            a === 'm' + m.legacy ||
            (/^\d+-\d+$/.test(a) && m.refs.some(n => n >= +a.split('-')[0] && n <= +a.split('-')[1]))
        )
      )
    : entries
  const shard = args.find(a => a.startsWith('--shard='))
  if (!shard) return selected
  const [i, total] = shard.slice(8).split('/').map(Number)
  if (!(Number.isInteger(i) && Number.isInteger(total) && i > 0 && i <= total)) throw Error('Use --shard=1/4')
  return selected.filter((_, k) => k % total === i - 1)
}
export function settings(m, level = 0, interior = 0) {
  const all = [m.defaults]
  const add = values => {
    const p = normalize(m, values)
    if (!all.some(v => v.every((x, i) => x === p[i]))) all.push(p)
  }
  for (const p of Object.values(m.presets || {})) add(p)
  if (level >= 1) {
    m.controls.forEach(({ choices, min, max }, i) => {
      for (const v of choices ? choices.map((_, n) => n) : [min, max]) {
        const p = m.defaults.slice()
        p[i] = v
        add(p)
      }
    })
  }
  if (level >= 2) {
    let combos = [[]]
    m.controls.forEach(c => {
      const vals = c.choices ? c.choices.map((v, i) => i) : [c.min, c.max]
      combos = combos.flatMap(row => vals.map(v => [...row, v]))
    })
    combos.forEach(add)
  }
  // Irrational step sizes give deterministic interior samples with different
  // fractional positions on each parameter axis in addition to corner cases.
  for (let k = 1; k <= interior; k++) {
    add(
      m.controls.map((c, i) => {
        const u = (k * Math.sqrt([2, 3, 5, 7, 11, 13][i])) % 1
        return c.min + Math.floor(u * (1 + Math.round((c.max - c.min) / c.step))) * c.step
      })
    )
  }
  return all
}
