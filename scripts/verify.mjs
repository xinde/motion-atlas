import { strict as assert } from 'node:assert'
import { Group, Vector3 } from 'three'
import fs from 'node:fs'
import { entries, selected, settings } from './common.mjs'
import { book, original, platePage } from '../lib/book.js'
import { refId, normalize } from '../lib/model.js'
import {
  catalog,
  sources,
  resolve,
  match,
  matchingRef,
  configFor,
  referenceFor,
  modelLink,
} from '../lib/routes.js'
import { indexAngle } from '../models/geneva-drive.js'
import { slowRatio } from '../models/planetary-reduction-drive.js'

const tau = Math.PI * 2
let count = 0
const equal = (v, w, eps = 1e-7) => {
  count++
  assert(Math.abs(v - w) < eps, `Expected ${v} ≈ ${w}`)
}
assert.equal(sources.size, 507)
assert.equal(entries.length, catalog.length)
assert.equal(entries.length, new Set(catalog.map(m => m.file)).size)
assert.deepEqual(
  selected(['slider-crank']).map(m => m.key),
  ['b92']
)
assert.deepEqual(
  selected(['cranks']).map(m => m.key),
  ['b92', 'b93', 'b100']
)
// Siblings can only share code through a common dependency, never through
// another model's entry point. The production check also covers indirect imports.
for (const { file, key } of entries) {
  assert.equal(catalog.find(m => m.key === key).file, file)
  const code = fs.readFileSync(new URL('../models/' + file + '.js', import.meta.url), 'utf8')
  assert(!/from\s*['"](?:\.\/|.*\/models\/)/.test(code), '机构模块互相依赖 ' + file)
}
for (let i = 1; i <= 12; i++) assert.equal(resolve('#m' + i).item.legacy, i)
// Multiple figures share each plate. Check the offsets against sample plates.
for (const [n, p] of [
  [1, 14],
  [10, 14],
  [11, 16],
  [92, 32],
  [93, 34],
  [125, 40],
  [329, 86],
  [341, 90],
  [486, 122],
  [507, 126],
])
  assert.equal(platePage(n), p)
assert.equal(new Set([...sources.keys()].map(platePage)).size, 57)
for (let n = 1; n <= 507; n++) {
  assert.equal(original(n), book.scan + '#page=' + platePage(n))
  if (n > 1) assert([0, 2].includes(platePage(n) - platePage(n - 1)))
  const item = sources.get(n),
    m = entries[item.index]
  assert.equal(item.key, m.key)
  const target = resolve('#b' + refId(n))
  assert.equal(target.item, item)
  assert.equal(target.num, n)
  for (const q of [String(n), '图 ' + refId(n), '#b' + n, 'mm_' + refId(n) + '.html']) {
    assert.deepEqual(
      catalog.filter(row => match(row, q)),
      [item]
    )
  }
  if (item.aliases[n]) {
    assert(match(item, item.aliases[n]))
    assert.equal(matchingRef(item, item.aliases[n]), n)
  }
  const p = configFor(m, n)
  assert.equal(referenceFor(m, n, p), n)
  assert.deepEqual(p, normalize(m, m.presets?.[n]))
  for (const values of [p, m.controls.map(c => c.max)]) {
    const optics = [-1385.123, 0.564, 1.267, 3.5, -1, 0, 1.11]
    const state = normalize(m, values),
      newTarget = resolve(modelLink(m, n, state, optics))
    assert.equal(newTarget.num, n)
    assert.deepEqual(configFor(m, n, newTarget.params), state)
    assert.deepEqual(newTarget.camera, optics)
  }
}
assert(match(sources.get(92), '旋转变横向运动'))
assert.equal(resolve('#b999').item, catalog[0])
assert.equal(resolve('#b6~bad').params, null)
assert.equal(resolve('#b6@1,2,3').camera, null)
assert.equal(configFor(entries[0], 92, [1e7, NaN])[0], entries[0].controls[0].max)
assert.equal(configFor(entries[0], 92, [1e7, NaN])[1], entries[0].defaults[1])

function each(n, test) {
  const m = entries[sources.get(n).index]
  for (const params of settings(m, 2, 3)) {
    const group = new Group(),
      rig = m.build(group, params)
    const parts = rig.labels.map(([, o]) => o)
    const set = t => {
      rig.move(t)
      group.updateMatrixWorld(true)
    }
    test(params, parts, set)
  }
}
const times = [-13.9, -Math.PI, 0, 0.584, 1.29, Math.PI / 2, Math.PI, 5.683, tau, 27.468]
const point = (g, r = 0) => g.localToWorld(new Vector3(r, 0, 0))
const atHinge = (a, b) => {
  equal(a.x, b.x)
  equal(a.y, b.y)
}
each(92, ([r, L], [crank, rod, slider], set) => {
  for (const t of times) {
    set(t)
    atHinge(point(crank, r), point(rod))
    atHinge(point(rod, L), point(slider))
    equal(slider.position.y, 0)
  }
  set(0)
  const x = slider.position.x
  set(Math.PI)
  equal(x - slider.position.x, 2 * r)
})
each(93, ([r], [slide], set) => {
  for (const t of times) {
    set(t)
    equal(slide.position.x, r * Math.cos(t))
  }
})
each(24, ([n, N], [a, b], set) => {
  set(0)
  const offset = b.rotation.z
  for (const t of times) {
    set(t)
    equal(a.rotation.z * n + (b.rotation.z - offset) * N, 0)
  }
})
for (let n = 4; n <= 16; n++) {
  for (const t of times) equal(indexAngle(t, n) - indexAngle(t + tau, n), tau / n)
  equal(indexAngle(0.95 * Math.PI, n), indexAngle(0.79 * Math.PI, n))
}
each(340, ([length, , near], [pillar, beam], set) => {
  const span = 3.672,
    arm = span * (near ? 0.31 : 0.5)
  for (const t of times) {
    set(t)
    atHinge(point(beam, span), point(pillar, length))
    const pivot = point(beam, arm)
    equal(Math.hypot(pivot.x + 1.836, pivot.y - 1.611), arm)
    assert(Math.abs(point(beam).x + 1.836) < 0.266)
  }
})
each(329, ([, r], [planet, pointOnSlide], set) => {
  for (const t of times) {
    set(t)
    const plate = planet.children.at(-1)
    atHinge(point(plate, r), point(pointOnSlide))
  }
})
each(356, ([tilt], [axis], set) => {
  for (const t of times) {
    set(t)
    const n = point(axis).sub(axis.localToWorld(new Vector3(0, 0, -1)))
    equal(n.x, Math.sin((tilt * Math.PI) / 180))
    equal(n.y, 0)
    equal(n.z, Math.cos((tilt * Math.PI) / 180))
  }
})
each(505, ([n, , lock], [sun, planet], set) => {
  const N = n + 36
  for (const t of times) {
    set(t)
    const w = planet.parent.rotation.z
    const ring = lock === 1 || lock === 3 ? t : lock >= 2 ? (-t * n) / N : 0
    equal(n * sun.rotation.z + N * ring, (N + n) * w)
  }
})
each(507, ([e, k, index], [, marker], set) => {
  const c = 100 - 20 * index
  const ratio = slowRatio(e, 49, k, 51, 10, c)
  set(0)
  const initial = marker.parent.rotation.z
  for (const t of times) {
    set(t)
    equal(marker.parent.rotation.z - initial, t * ratio)
  }
  if (e === 61 && k === 41 && c === 100) {
    equal(ratio, 1 / 25000, 1e-12)
    set(tau * 25000)
    equal(marker.parent.rotation.z - initial, tau)
  }
})
console.log(
  'Verified ' + sources.size + ' figure links, 12 legacy links and ' + count + ' kinematic constraints.'
)
