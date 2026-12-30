// Check geometry-independent constraints in addition to the mesh sweeps.
import assert from 'node:assert/strict'
import { Group } from 'three'
import { entries, settings } from './common.mjs'
import { catalog, configFor, match, modelLink, resolve } from '../lib/routes.js'
import { irisPose } from '../models/camera-iris.js'
import { umbrellaPose } from '../models/umbrella-runner.js'
import { clickPose } from '../models/retractable-pen.js'
import { brakePose } from '../models/floating-disc-brake.js'
import { orbitRadius, pocketMarker } from '../models/scroll-compressor.js'
import { flank } from '../models/cycloidal-pin-drive.js'
import { beltSpans, carriagePose } from '../models/corexy-stage.js'
import { solveBranch, toolPath } from '../models/delta-picker.js'
import { barrelRadius, wheelTravel } from '../models/mecanum-rover.js'
const modern = entries.filter(m => m.modern)
const ids = modern.map(m => m.legacy),
  tau = 2 * Math.PI
let checks = 0
const eq = (a, b, eps = 1e-7) => {
  assert(Math.abs(a - b) < eps, a + ' differs from ' + b)
  checks++
}
for (let i = 13; i <= 22; i++) assert(ids.includes(i))
for (const spec of modern) {
  assert.equal(spec.refs.length, 0)
  const item = resolve('#' + spec.key).item
  assert(item.modern)
  for (const term of spec.project
    ? [spec.key.toUpperCase(), '#' + spec.key, 'p' + spec.project]
    : ['E' + spec.legacy, 'EXT. ' + spec.legacy, '#' + spec.key]) {
    assert.deepEqual(
      catalog.filter(m => match(m, term)),
      [item]
    )
  }
  assert.equal(resolve(spec.project ? '#P' + spec.project : '#E' + spec.legacy).item, item)
  assert.notEqual(resolve('#b' + (spec.legacy || spec.project)).item, item)
  for (const values of settings(spec, 2, 3)) {
    const view = [-450.25, 1, 2, 3, 4, 5, 6]
    const link = modelLink(spec, undefined, values, view),
      target = resolve(link)
    assert.equal(target.item, item)
    assert.deepEqual(configFor(spec, target.num, target.params), values)
    assert.deepEqual(target.camera, view)
  }
}
for (let step = -27; step <= 257; step++) {
  const t = (tau * step) / 127
  for (const swing of [12, 18, 24]) {
    const iris = irisPose(swing, t)
    assert(iris.diameter > 0 && iris.diameter <= 2.18)
    eq(iris.blade - Math.PI / 2, ((54 + (swing * iris.ring) / -0.245) * Math.PI) / 180)
  }
  for (const limit of [54, 78]) {
    const { d, x, y } = umbrellaPose(limit, t)
    eq(Math.hypot(x - 0.401, y - 2.19), 1.59)
    eq(Math.hypot(x - 0.401, y - 2.19 + d), 1.59)
  }
  for (const n of [6, 8, 10]) {
    const a = clickPose(t, n, 0.45),
      b = clickPose(t + tau, n, 0.45)
    eq(b.angle - a.angle, (2 * tau) / n)
    eq(a.z, b.z)
    eq(clickPose(Math.PI, n, 0.45).z - clickPose(0, n, 0.45).z, 0.45)
  }
  const brake = brakePose(t, 0.27, 2)
  assert(brake.carriage >= 0 && brake.carriage <= brake.inner && brake.inner <= 0.27)
  eq(brakePose(t + tau, 0.27, 2).angle - brake.angle, 2 * tau)
  if (brake.inner < 0.26999) eq(brake.carriage, 0)
  for (const wall of [0.144, 0.226]) eq(wall + orbitRadius(wall) + 0.014, Math.PI * 0.148)
  for (const n of [9, 11, 13, 15]) {
    const [x, y] = flank(t, n, 0.125)
    eq(
      Math.hypot(
        2.56 * Math.cos(t) - 0.125 * Math.cos(n * t) - x,
        2.56 * Math.sin(t) - 0.125 * Math.sin(n * t) - y
      ),
      0.172
    )
  }
  for (const mode of [0, 1, 2, 3]) {
    const { x, y, A, B } = carriagePose(t, mode, 1.94)
    eq((A + B) / 2, x)
    eq((A - B) / 2, y)
    for (const hand of [-1, 1]) {
      const length = (x, y) =>
        beltSpans(x, y, hand).reduce((d, [x0, x1, y0, y1]) => d + Math.hypot(x1 - x0, y1 - y0), 0)
      eq(length(x, y), length(0, 0))
    }
  }
  for (const mode of [0, 1, 2]) {
    const p = toolPath(t, 1.09, mode)
    for (let i = 0; i < 3; i++) {
      const { elbow, joint } = solveBranch(i, p)
      eq(Math.hypot(elbow[0] - 1.56, elbow[1] - 2.42), 1.467)
      eq(Math.hypot(...elbow.map((x, k) => x - joint[k])), 3.614)
    }
  }
  const x = Math.cos(t),
    z = Math.sin(t)
  const positive = wheelTravel(x, z, 1),
    negative = wheelTravel(x, z, -1)
  eq(((positive.hub - negative.hub) * 0.718) / 2, x)
  eq(((positive.hub + negative.hub) * 0.718) / 2, z)
  eq(wheelTravel(x, x, -1).hub, 0)
  assert(barrelRadius(0.34 * x) > 0)
}
// The output carrier goes through one reversed turn in N-1 input turns.
// Measure this on the actual scene as well as checking the tooth profile.
const reducer = modern.find(m => m.legacy === 19)
for (const values of settings(reducer, 2)) {
  const root = new Group(),
    rig = reducer.build(root, values)
  const [disc, shaft, cage] = rig.labels.map(row => row[1])
  const lobes = 8 + values[0] * 2
  for (const t of [-tau, 0, 1.453, tau, tau * lobes]) {
    rig.move(t)
    eq(shaft.rotation.z, t)
    eq(cage.rotation.z * lobes, -t)
    eq(disc.rotation.z, cage.rotation.z)
    eq(Math.hypot(disc.position.x, disc.position.y), values[1])
  }
  root.traverse(o => o.geometry?.dispose())
}
// At the minimum clearance the fixed involute's normal points against
// the orbit displacement. Follow this contact across the turn, unwrapped.
const compressor = modern.find(m => m.legacy === 18)
for (const [wall, turns] of settings(compressor, 2)) {
  const root = new Group(),
    rig = compressor.build(root, [wall, turns])
  const moving = rig.labels[0][1].parent
  let last = Infinity
  for (let j = 0; j <= 120; j++) {
    const t = (j / 120) * tau
    rig.move(t)
    const a = 3.5 * Math.PI - t
    const dot = moving.position.x * Math.sin(a) - moving.position.y * Math.cos(a)
    eq(dot, -orbitRadius(wall))
    eq(moving.rotation.z, 0)
    const p = pocketMarker(t, wall, turns, t <= Math.PI / 2 ? tau : 0)
    const r = Math.hypot(p.x, p.y)
    assert(r < last, 'A compression pocket must advance toward the center')
    last = r
  }
  root.traverse(o => o.geometry?.dispose())
}
// The voice coil and cone move together, both suspension rims remain seated.
const speaker = modern.find(m => m.legacy === 16)
for (const p of settings(speaker, 2)) {
  const g = new Group(),
    rig = speaker.build(g, p)
  const [coil, cone, magnet] = rig.labels.map(row => row[1])
  const rim = []
  g.traverse(o => {
    if (o.isMesh && o.material.userData.owned) rim.push(o.geometry.attributes.position)
  })
  assert.equal(rim.length, 2)
  for (const t of [0, 0.12, Math.PI / 2, -4, 17, 0]) {
    rig.move(t)
    g.updateMatrixWorld(true)
    eq(coil.position.z, p[0] * Math.sin((p[1] + 1) * t))
    eq(cone.matrixWorld.elements[14], coil.position.z)
    eq(magnet.position.z, -0.793)
    for (const attr of rim) {
      eq(attr.getZ(0) - attr.getZ(attr.count - 1), coil.position.z, 5e-7)
    }
  }
  g.traverse(o => o.geometry?.dispose())
}
console.log('Modern mechanisms:', modern.length, 'independent constraints:', checks)
