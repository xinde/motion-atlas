import assert from 'node:assert/strict'
import { catalog, match, sources } from '../lib/routes.js'
import { axes, vocabulary, selection, fits, optionCounts, attributes } from '../lib/facets.js'
import { entries } from './common.mjs'

assert.equal(catalog.length, entries.length)
for (const item of catalog) {
  assert.deepEqual(item.facets, attributes(entries[item.index]))
}
let checked = 0
for (const axis of axes) {
  const tags = Object.entries(vocabulary[axis])
  assert.equal(tags.length, new Set(tags.map(([, english]) => english)).size)
  const counts = optionCounts(catalog, selection(), axis)
  for (const [name, english] of tags) {
    assert(english && !/\p{Script=Han}/u.test(english), name)
    const selected = selection()
    selected[axis].add(name)
    const matches = catalog.filter(m => fits(m, selected))
    assert(matches.length > 0, 'No models for ' + name)
    assert.equal(matches.length, counts.get(name))
    for (const item of matches) {
      assert(match(item, name) && match(item, english), item.file + ' ' + name)
    }
    checked++
  }
}
for (const [id, terms] of [
  [92, ['旋转变直线', 'rotary to linear', '汽车', 'Automotive']],
  [106, ['rotation to linear', '旋转变横向运动']],
  [503, ['汽车', 'Automotive']],
]) {
  for (const term of terms) assert(match(sources.get(id), term), term)
}
const selected = selection()
selected.kind.add('连杆').add('凸轮')
selected.motion.add('旋转 → 直线')
selected.purpose.add('往复驱动')
selected.scene.add('发动机')
const current = catalog.filter(m => fits(m, selected))
for (const n of [92, 93, 85, 146]) assert(current.includes(sources.get(n)))
for (const n of [24, 31, 68, 288]) assert(!current.includes(sources.get(n)))
// Counts use all other dimensions, also for a restricted candidate list.
for (const items of [catalog, catalog.slice(0, 30), []]) {
  for (const axis of axes) {
    const counts = optionCounts(items, selected, axis)
    for (const [value, n] of counts) {
      const one = { ...selected, [axis]: new Set([value]) }
      assert.equal(n, items.filter(m => fits(m, one)).length)
    }
  }
}
console.log('Verified', checked, 'bilingual filter options across', catalog.length, 'mechanisms.')
