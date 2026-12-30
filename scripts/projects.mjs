// Invariants on assembled geometry. A model can pass an intersection check
// even when an axle jumps, the wrong part turns, or a membrane stops moving.
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { entries, settings } from './common.mjs'
import { topics, topicOf } from '../lib/everyday.js'
import { catalog, match, resolve } from '../lib/routes.js'

const projects = entries.filter(m => m.project)
const byId = new Map(projects.map(m => [m.project, m]))
const normalized = s =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s-]+/g, '')
for (const key of [m => m.key, m => m.file, m => normalized(m.title), m => normalized(m.english.title)]) {
  assert.equal(new Set(entries.map(key)).size, entries.length, 'Duplicate mechanism key, file or title')
}
for (let n = 1; n <= 190; n++) {
  const id = 'p' + String(n).padStart(3, '0'),
    spec = byId.get(n)
  assert(spec?.modern && !spec.legacy && !spec.refs.length, id)
  assert.equal(spec.key, id)
  const item = resolve('#' + id).item
  assert.equal(item.file, spec.file)
  assert.equal(topicOf(item), Math.ceil(n / 10))
  assert.notEqual(resolve('#b' + n).item, item)
  for (const term of topics[topicOf(item)]) assert(match(item, term), id + ' ' + term)
}
assert.equal(new Set(projects.map(m => m.build.toString())).size, projects.length)
for (const [i] of topics.entries()) {
  const group = catalog.filter(m => topicOf(m) === i)
  assert(group.length > 0, 'Missing everyday topic ' + i)
  if (i <= 19) assert.equal(group.length, 10)
}

let checks = 0
function near(value, expected, tol = 1e-5) {
  assert(Number.isFinite(value) && Math.abs(value - expected) < tol, value + ' differs from ' + expected)
  checks++
}
function run(id, test, params = settings(byId.get(id), 2)) {
  const m = byId.get(id)
  for (const values of params) {
    const root = new Group()
    const rig = m.build(root, values)
    const labels = rig.labels.map(label => label[1])
    function move(t) {
      rig.move(t)
      root.updateMatrixWorld(true)
    }
    try {
      test({ root, move, labels, values })
    } catch (error) {
      throw new Error(m.key + ' at ' + values.join(', ') + ' ' + error.message, { cause: error })
    } finally {
      root.traverse(o => {
        o.geometry?.dispose()
        if (o.material?.userData.owned) o.material.dispose()
      })
    }
  }
}
const phases = Array.from({ length: 23 }, (_, i) => ((i - 4) * Math.PI) / 7)
const vertex = (mesh, k) => new Vector3().fromBufferAttribute(mesh.geometry.attributes.position, k)

// Fixed panel pitch must survive the curved part of the track.
run(3, ({ root, move, values: [pitch] }) => {
  const pins = root.children.filter(
    o => o.children.length === 3 && o.children.every(c => c.geometry?.type === 'CylinderGeometry')
  )
  assert.equal(pins.length, 9)
  for (const t of phases) {
    move(t)
    pins.slice(1).forEach((o, i) => near(o.position.distanceTo(pins[i].position), pitch))
  }
})
// Full sensor gain must cancel chassis roll and translation simultaneously.
run(
  33,
  ({ labels: [sensor], move }) => {
    for (const t of phases) {
      move(t)
      const center = sensor.getWorldPosition(new Vector3())
      near(Math.hypot(center.x, center.y), 0)
      near(sensor.matrixWorld.elements[0], 1)
    }
  },
  [
    [0, 1],
    [65, 1],
    [100, 1],
    [150, 1],
  ]
)
// The output marker indexes backwards by the tooth difference.
run(81, ({ labels: [, marker], move, values: [difference] }) => {
  move(2 * Math.PI)
  near(Math.atan2(marker.position.y, marker.position.x), (-2 * Math.PI * difference) / (64 - difference))
})
// Every Stewart leg reaches its own upper ball. End clearances and the
// exposed gap between the rod and cylinder are measured in model units.
run(82, ({ root, move, labels: [deck] }) => {
  const struts = root.children.filter(o => o.join)
  const lower = root.children.filter(o => o.geometry?.type === 'SphereGeometry')
  const upper = deck.children.filter(o => o.geometry?.type === 'SphereGeometry')
  assert.equal(struts.length, 12)
  assert.equal(lower.length, 6)
  assert.equal(upper.length, 6)
  for (const t of phases) {
    move(t)
    lower.forEach((p, i) => {
      const [cylinder, rod] = struts.slice(2 * i, 2 * i + 2)
      const length = p.position.distanceTo(upper[i].getWorldPosition(new Vector3()))
      near(length, cylinder.scale.y + rod.scale.y + 0.143 + 0.014 + 0.147)
    })
  }
})
// Oldham center projections on each hub's slot normal are zero.
run(104, ({ move, labels: [disc, output], values: [offset] }) => {
  for (const t of phases) {
    move(t)
    const { x, y } = disc.position
    near((x + offset / 2) * Math.sin(t) - y * Math.cos(t), 0)
    near((x - offset / 2) * Math.cos(t) + y * Math.sin(t), 0)
    near(output.rotation.z - disc.rotation.z, Math.PI / 2)
  }
})
// The powered wheel may unload, but the passive wheel must support the
// chassis even at an extreme riser height and low preload.
run(155, ({ move, labels: [arm, wheel, , rear], values: [step] }) => {
  const floor = -1.623
  function clearance({ position: { x, y }, scale: { x: r } }) {
    // Distance to the union of the ground and the raised half-plane.
    return Math.min(y - floor, Math.hypot(Math.min(0, x), y - floor - step)) - r
  }
  for (let k = 0; k <= 96; k++) {
    move((Math.PI * k) / 96)
    near(arm.localToWorld(new Vector3(1.494, 0, 0)).x, wheel.position.x)
    near(arm.localToWorld(new Vector3(1.494, 0, 0)).y, wheel.position.y)
    assert(clearance(wheel) >= 0)
    assert(clearance(rear) >= 0 && clearance(rear) < 0.017)
  }
})
// Check both endpoints of the folding door, including the offset guide.
run(164, ({ move, labels: [first, second, roller], values: [width, offset] }) => {
  for (const t of phases) {
    move(t)
    const joint = first.localToWorld(new Vector3(width, 0, 0))
    near(joint.distanceTo(second.position), 0)
    const free = second.localToWorld(new Vector3(width, 0, 0))
    near(free.x, roller.position.x)
    near(free.z, offset)
  }
})
// Each panel keeps both side lengths and its sector angle, with shared
// crease endpoints even when the fold is fully flat.
run(183, ({ root, move, values: [, sector] }) => {
  const cells = root.children.filter(o => o.reshape)
  assert.equal(cells.length, 42)
  for (const t of phases) {
    move(t)
    cells.forEach((cell, i) => {
      const p = vertex(cell, 0),
        u = vertex(cell, 2).sub(p),
        v = vertex(cell, 1).sub(p)
      near(u.length(), 0.913)
      near(v.length(), 0.873)
      near(Math.abs(u.normalize().dot(v.normalize())), Math.cos((sector * Math.PI) / 180))
      if (i % 6) near(vertex(cells[i - 1], 1).distanceTo(p), 0)
      if (i >= 6) near(vertex(cells[i - 6], 2).distanceTo(p), 0)
    })
  }
})
// Measure the actual slit at its midpoint. A regular vertex stride can
// accidentally land exclusively on the two fixed seams.
const gaps = new Map()
run(184, ({ root, move, values: [thickness, direction, pressure] }) => {
  const lips = root.children.filter(o => o.reshape)
  assert.equal(lips.length, 2)
  function gap(t) {
    move(t)
    const {
      attributes: { position },
      boundingBox,
    } = lips[1].geometry
    let tipGap = 0
    for (let i = 0; i < position.count; i++) {
      if (position.getX(i) === boundingBox.max.x) tipGap = Math.max(tipGap, 2 * position.getY(i))
    }
    return tipGap
  }
  const rest = gap(0),
    loaded = gap(Math.PI)
  if (direction) near(loaded, 0)
  else assert(loaded > rest)
  gaps.set([thickness, direction, pressure].join(), loaded)
})
assert(gaps.get('0.06,0,0.92') > gaps.get('0.18,0,0.92'))
// Once a stripe has turned the growing tip it stays fixed in world space.
run(190, ({ move, root, labels: [tip, , reel] }) => {
  const band = root.children.find(o => o.userData.visual && o.reshape)
  move(0)
  const start = tip.position.x,
    point = vertex(band, 0)
  for (const t of phases) {
    move(t)
    near(-1.062 * reel.rotation.z, 2 * (tip.position.x - start))
    near(vertex(band, 0).distanceTo(point), 0)
  }
})
console.log('P-series models:', projects.length, 'geometric checks:', checks)
