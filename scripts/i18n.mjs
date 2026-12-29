import assert from 'node:assert/strict'
import { entries, settings } from './common.mjs'
import { catalog, match, matchingRef, sources } from '../lib/routes.js'
import { control, motion, resolveLanguage, setLanguage, t, title } from '../lib/i18n.js'
import readouts from '../locales/en/readouts.json' with { type: 'json' }

for (const system of ['zh', 'zh-Hans-CN', 'zh-Hant', 'zh_TW', 'zh-HK', 'ZH-cn']) {
  assert.equal(resolveLanguage('system', system), 'zh-CN')
  assert.equal(resolveLanguage('en', system), 'en')
}
for (const system of ['en-GB', 'fr', 'ja-JP', 'ar', 'zhx', '', undefined]) {
  assert.equal(resolveLanguage('system', system), 'en')
  assert.equal(resolveLanguage('zh-CN', system), 'zh-CN')
}
for (const [pattern, translation] of Object.entries(readouts)) {
  assert.equal(pattern.split('#').length, translation.split('#').length, pattern)
}
for (const [n, q] of [
  [92, 'rotary to linear motion'],
  [92, 'Rotation → linear stroke'],
  [92, 'Slider crank'],
  [93, 'Scotch-yoke'],
  [68, 'Geneva drive'],
  [24, 'gearbox'],
  [31, 'worm gear'],
  [50, 'Cardan joint'],
  [504, "Ferguson's paradox"],
  [507, '25,000'],
])
  assert(match(sources.get(n), q), q)

const numbers = s => (s.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) || []).sort()
const english = (s, key) => {
  assert.equal(typeof s, 'string', key)
  assert(s.trim(), key)
  assert.doesNotMatch(s, /\p{Script=Han}|undefined|<\/?\w/gu, key + ' ' + s)
}
let figures = 0,
  controls = 0
setLanguage('en')
for (const [i, m] of entries.entries()) {
  const item = catalog[i]
  const note = m.english
  assert.equal(title(item.title), note.title)
  if (note.keywords) for (const term of note.keywords.split('|')) assert(match(item, term), m.key + ' ' + term)
  for (const s of [title(item.title), t(item.cat), motion(item.type), note.summary, note.detail])
    english(s, m.key)
  if (m.use) english(t(m.use), m.key)
  assert.deepEqual(numbers(note.summary + ' ' + note.detail), numbers(m.desc + ' ' + m.detail), m.key)
  assert(match(item, title(item.title)), m.key)
  for (const n of item.refs) {
    const label = title(item.aliases[n] || item.title)
    english(label, m.key)
    assert(match(item, label), label)
    if (item.aliases[n]) {
      assert.equal(label, note.aliases[n])
      assert.equal(matchingRef(item, label), n, label)
    }
    assert.equal(matchingRef(item, 'Fig. ' + n), n)
    figures++
  }
  for (const source of m.controls) {
    const c = control(source)
    english(c.name, m.key)
    assert.doesNotMatch(c.unit, /\p{Script=Han}/u)
    for (const label of c.choices || []) english(label, m.key)
    controls++
  }
  if (m.disabled)
    for (const p of settings(m, 2)) {
      for (const fn of Object.values(m.disabled)) {
        const reason = fn?.(p)
        if (reason) english(t(reason), m.key)
      }
    }
}
assert.equal(figures, sources.size)
setLanguage('zh-CN')
for (const m of entries) {
  assert.equal(title(m.title), m.title)
  assert.equal(motion(m.type), m.type)
  for (const c of m.controls) assert.equal(control(c), c)
}
console.log('Bilingual catalog checked', { entries: entries.length, figures, controls })
