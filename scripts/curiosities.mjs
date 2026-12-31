// Verify the distinctive motion of each Q assembly in addition to the common
// mesh, bilingual, control and routing suites. Measure the actual scene after
// seeking, including poses on either side of a turn.
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { selected, settings } from './common.mjs'
import { catalog, resolve, match, modelLink, configFor } from '../lib/routes.js'
import { collections } from '../lib/collections.js'
import { setLanguage, part } from '../lib/i18n.js'

const { sin, cos, hypot, PI, sqrt, abs } = Math
const deg = PI / 180,
  tau = 2 * PI
const list = selected(['curiosities'])
const items = new Map(list.map(m => [m.curiosity, m]))
const phases = Array.from({ length: 25 }, (_, i) => ((i - 6) * PI) / 8)
let checks = 0
function near(value, expected, tolerance = 1e-5) {
  assert.ok(Number.isFinite(value) && abs(value - expected) < tolerance, value + ' differs from ' + expected)
  checks++
}
const vertex = (o, i) => new Vector3().fromBufferAttribute(o.geometry.attributes.position, i)
function run(id, verify, values = [items.get(id).defaults]) {
  const m = items.get(id)
  for (const p of values) {
    const root = new Group()
    const rig = m.build(root, p)
    const labels = rig.labels.map(([, o]) => o)
    function set(t) {
      rig.move(t)
      root.updateMatrixWorld(true)
      return rig.gauge.value()
    }
    try {
      verify({ p, root, labels, set })
    } catch (err) {
      throw new Error(m.key + ' ' + p + ' ' + err.message, { cause: err })
    } finally {
      root.traverse(o => {
        o.geometry?.dispose()
        if (o.material?.userData.owned) o.material.dispose()
      })
    }
  }
}

assert.equal(list.length, items.size)
for (let i = 1; i <= 30; i++) assert(items.has(i), 'Missing Q' + i)
assert.equal(resolve('#m4').item.legacy, 4)
for (const m of list) {
  const q = m.curiosity,
    id = m.key
  assert.equal(id, 'q' + String(q).padStart(3, '0'))
  const { item } = resolve('#' + id)
  assert.equal(item.file, m.file)
  assert.equal(item.collection, 'curiosities')
  assert(!item.modern && !item.refs.length && !item.project && !item.legacy)
  assert.equal(item.topic, Math.ceil(q / 10))
  for (const term of collections.curiosities.topics[item.topic]) assert(match(item, term))
  for (const term of [id, '#' + id.toUpperCase(), 'Q' + q]) {
    assert.deepEqual(
      catalog.filter(entry => match(entry, term)),
      [item]
    )
    assert.equal(resolve('#' + term.replace('#', '')).item, item)
  }
  for (const prefix of ['p', 'b', 'm']) assert.notEqual(resolve('#' + prefix + q).item, item)
  assert(m.tryIt.every(s => s.trim().length > 15))
  assert.doesNotMatch(m.tryIt[1], /\p{Script=Han}|undefined/u)
  for (const { label, url } of m.reading) {
    assert(label.trim() && new URL(url).protocol === 'https:')
    assert.doesNotMatch(label, /\p{Script=Han}/u)
  }
  const states = settings(m, 2, 3)
  for (const values of states) {
    const camera = [-402.5, 1, 1, 1, 0, 0, 0]
    const route = resolve(modelLink(m, undefined, values, camera))
    assert.equal(route.item, item)
    assert.deepEqual(configFor(m, undefined, route.params), values)
    assert.deepEqual(route.camera, camera)
  }
  setLanguage('en')
  const root = new Group(),
    assembly = m.build(root, m.defaults)
  assert.doesNotMatch(part(assembly.gauge.label), /\p{Script=Han}/u, m.key)
  if (m.viewDirection)
    assert(
      m.viewDirection.length === 3 && m.viewDirection.every(Number.isFinite) && hypot(...m.viewDirection) > 0
    )
  const read = t => {
    assembly.move(t)
    return assembly.gauge.value()
  }
  const start = read(0.593)
  for (const t of phases) assert(Number.isFinite(read(t)), id)
  near(read(0.593), start)
  root.traverse(o => {
    o.geometry?.dispose()
    if (o.material?.userData.owned) o.material.dispose()
  })
}
setLanguage('zh-CN')

// A polygon's supporting edge must stay one apothem below the axle
// along the normal. The two heights of Q002 can change in opposite senses.
run(
  1,
  ({ set, labels: [wheel, contact], p: [n, r] }) => {
    const baseline = set(0)
    for (const t of phases) {
      near(set(t), baseline)
      near(
        (wheel.position.y - contact.position.y - 0.012) *
          Math.max(...Array.from({ length: n }, (_, i) => cos(wheel.rotation.z + (i * tau) / n))),
        r
      )
    }
  },
  [
    [4, 1.02],
    [6, 1.08],
    [8, 0.86],
  ]
)
run(
  2,
  ({ set, p: [spread, rise] }) => {
    near(set(0), 0)
    assert.equal(Math.sign(set(PI)), Math.sign(Math.tan(rise * deg) - 0.564 * Math.tan(spread * deg)))
  },
  [
    [12, 3],
    [9, 7],
  ]
)
run(
  3,
  ({ set, p: [R, spacing] }) => {
    const history = phases.map(set)
    if (spacing === 1) for (const h of history) near(h, R / Math.SQRT2 + 0.077)
    else assert(Math.max(...history) - Math.min(...history) > 0.005)
  },
  [
    [1, 0],
    [1, 1],
    [1, 2],
  ]
)
run(4, ({ set, labels: [, bit], p: [width] }) => {
  for (const t of phases) {
    set(t)
    const mesh = bit.children[0],
      points = mesh.geometry.attributes.position
    const extents = [0, 0, 0, 0]
    for (let i = 0; i < points.count; i++) {
      const { x, y } = mesh.localToWorld(vertex(mesh, i))
      for (const [k, d] of [x, -x, y, -y].entries()) extents[k] = Math.max(extents[k], d)
    }
    for (const d of extents) near(d, width / 2, 0.025)
  }
})
run(5, ({ set, labels: [pencil, tip], p: [L, b] }) => {
  const origin = -1.843
  const d = o => hypot(o.position.x - origin, o.position.y)
  set(0)
  const x = tip.position.x
  for (const t of phases) {
    set(t)
    near(tip.position.x, x)
    near(d(pencil) * d(tip), L * L - b * b)
  }
})
run(6, ({ set, labels: [stage, elbow], p: [L] }) => {
  for (const t of phases) {
    near(set(t), elbow.position.y * 2)
    near(hypot(elbow.position.x - 1.131, elbow.position.y), L)
    near(stage.position.x, 0)
    near(stage.position.z, 0)
  }
})
run(
  7,
  ({ set, root, p: [alpha, L] }) => {
    const joints = root.children.slice(3, 7)
    for (const t of phases) {
      set(t)
      const axes = joints.map(o => new Vector3(0, 1, 0).applyQuaternion(o.quaternion))
      joints.forEach((o, i) => {
        const k = (i + 1) % 4,
          span = joints[k].position.clone().sub(o.position)
        near(span.length(), L)
        near(span.dot(axes[i]), 0)
        near(span.dot(axes[k]), 0)
        near(axes[i].dot(axes[k]), cos(alpha * deg))
      })
    }
  },
  [
    [23, 2.16],
    [41, 2.52],
    [59, 2.88],
  ]
)
run(8, ({ set, root, p: [n] }) => {
  const members = root.children[1].children
  for (const t of phases) {
    set(t)
    for (let i = 0; i < n; i++) {
      const center = members[i * 5].position
      for (const j of [i, (i + n - 1) % n])
        for (const k of [1, 2]) near(center.distanceTo(members[j * 5 + k].position), 2.788 * sin(PI / n))
    }
  }
})
run(9, ({ set, root, p: [, r] }) => {
  const corners = root.children[1].children.filter(o => o.geometry?.type === 'SphereGeometry')
  assert.equal(corners.length, 12)
  for (const t of phases) {
    set(t)
    for (const p of corners) {
      const sides = corners.filter(q => abs(p.position.distanceTo(q.position) - sqrt(2) * r) < 1e-5)
      assert(sides.length >= 4)
    }
  }
})
run(
  10,
  ({ set, labels: [shell] }) => {
    near(set(0), 0)
    const start = shell.parent.quaternion.clone()
    near(set(PI / 2), 180, 0.001)
    near(set(PI), 0, 0.001)
    near(shell.parent.quaternion.angleTo(start), 0)
  },
  [
    [0.23, 1.12],
    [0.46, 1.37],
    [0.54, 1.47],
  ]
)
run(11, ({ set, labels: [middle, link], p: [gap, L] }) => {
  for (const t of phases) {
    near(set(t), sqrt(L * L - (gap * gap) / 4))
    near(middle.rotation.z, t)
    // Each floating pin sits one link length from its matching end pin.
    const x = link.position.x + L * cos(link.rotation.z),
      y = link.position.y + L * sin(link.rotation.z)
    near(x, gap / 2 + 1.362 * cos(t + tau / 3))
    near(y, -0.51 + 1.362 * sin(t + tau / 3))
  }
})
run(12, ({ set, labels: [top, bottom], p: [r] }) => {
  for (const t of phases) {
    set(t)
    near(top.rotation.z + bottom.rotation.z, 0)
    near(top.position.distanceTo(bottom.position), 2 * (r + 0.0335 + 0.013 + 0.024))
  }
})
run(13, ({ set, labels: [rotor, , axis], p: [ecc] }) => {
  for (const t of phases) {
    set(t)
    near(rotor.rotation.z * 3, t)
    near(rotor.position.x, ecc * cos(t))
    near(rotor.position.y, ecc * sin(t))
    near(axis.position.x, rotor.position.x)
  }
})
run(14, ({ set }) => {
  assert(set(0.25) > set(4.7))
})
run(15, ({ set, labels: [control, blade] }) => {
  for (const t of phases) {
    set(t)
    const chord = new Vector3(1, 0, 0).applyQuaternion(blade.quaternion)
    near(control.position.clone().sub(blade.position).dot(chord), 0)
  }
})
run(16, ({ set, labels: [inside, outside], p: [p, q] }) => {
  for (const t of phases) {
    set(t)
    near(p * inside.rotation.z + q * outside.rotation.z, 0)
  }
})
// The links follow a curved track but their chord, not their arc, is fixed.
run(17, ({ set, root, p: [pitch] }) => {
  const chains = root.children.filter(
    o => o.children.length === 5 && o.children[0].isGroup && o.children[1].isGroup
  )
  assert.equal(chains.length, 28)
  for (const t of phases) {
    set(t)
    for (let k = 0; k < 2; k++)
      for (let i = 1; i < 14; i++) {
        const o = chains[14 * k + i],
          end = o.localToWorld(new Vector3(pitch, 0, 0))
        near(end.distanceTo(chains[14 * k + i - 1].position), 0)
      }
  }
})
run(18, ({ set, p: [pitch, n] }) => {
  near(set(0), 0)
  near(set(PI), n * pitch)
})
run(19, ({ set, labels: [, , motor], p: [r] }) => {
  for (const t of phases) {
    const h = 5.374 - set(t)
    near(hypot(h, motor.rotation.x * r), 5.374)
  }
})
run(20, ({ set, labels: [, top], p: [angle] }) => {
  for (const t of phases) {
    const a = set(t) * deg
    near((top.position.y + 2.148) / cos(a), 4.383 / cos(angle * deg))
  }
})
run(21, ({ set, labels: [crank, tip], root, p: [r, foot] }) => {
  set(0)
  const initial = tip.position.clone()
  for (const t of phases) {
    set(t)
    const [, C, , E, , G] = root.children.filter(
      o => o.children.length === 4 && o.children[0].geometry?.type === 'CylinderGeometry'
    )
    const len = (a, b) => hypot(a.position.x - b.position.x, a.position.y - b.position.y) / 0.0461
    near(len(C, crank), r)
    near(len(E, tip), foot)
    near(len(G, tip), 65.7)
  }
  set(tau)
  near(initial.distanceTo(tip.position), 0)
})
run(
  22,
  ({ set, root, p: [H, phase] }) => {
    const sides = root.children.filter(o => o.isGroup && o.children.length === 5 && o.children[0].isGroup)
    assert.equal(sides.length, 2)
    for (const t of phases) {
      const pitch = set(t)
      for (const [i, side] of sides.entries())
        for (const {
          position: { x, y },
        } of side.children.slice(0, 3))
          near(y, -0.814 + H * sin(1.07 * x + t + (i - 0.5) * phase * deg))
      near(pitch * deg, (sides[0].children[3].rotation.z + sides[1].children[3].rotation.z) / 2)
    }
  },
  [
    [0.43, 165, 1.13],
    [0.31, 115, 1.04],
    [0.11, 25, 0.92],
  ]
)
run(23, ({ set, labels: [wheel, pivot] }) => {
  const foot = pivot.position.clone()
  for (const t of phases) {
    near(set(t) * deg, wheel.rotation.z)
    near(pivot.position.distanceTo(foot), 0)
  }
})
run(24, ({ set, labels: [plane, deck], root, p: [, height] }) => {
  const joints = root.children.filter(o => o.geometry?.type === 'SphereGeometry')
  const elbows = joints.filter((_, i) => i % 2)
  assert.equal(elbows.length, 3)
  for (const t of phases) {
    set(t)
    const axis = new Vector3(0, 1, 0).applyQuaternion(plane.quaternion)
    for (const o of elbows) near(o.position.clone().sub(plane.position).dot(axis), 0)
    near(deck.position.distanceTo(plane.position), height)
  }
})
run(25, ({ set }) => {
  assert(set(0) > set(PI))
})
run(26, ({ set, p: [a] }) => {
  near(set(0), 0)
  near(set(PI), a)
})
run(
  27,
  ({ set, labels: [, deck], p: [, twist, mode] }) => {
    const full = set(0),
      a = deck.rotation.y
    assert(set(PI) < full)
    near(a - deck.rotation.y, mode ? 2 * twist * deg : 0)
  },
  [
    [7, 42, 0],
    [7, 42, 1],
  ]
)
run(28, ({ set, root, p: [n] }) => {
  const tiles = root.children[1].children.filter(o => o.isGroup)
  assert.equal(tiles.length, n * n)
  for (const t of phases) {
    set(t)
    const d = tiles[1].position.y - tiles[0].position.y
    near(tiles[n].position.x - tiles[0].position.x, d)
    near(tiles[0].rotation.z + tiles[1].rotation.z, 0)
  }
})
run(29, ({ set, root, p: [, length] }) => {
  const nodes = root.children.filter(o => o.geometry?.type === 'SphereGeometry')
  assert.equal(nodes.length, 6)
  for (const t of phases) {
    set(t)
    for (let i = 0; i < 3; i++) near(nodes[i].position.distanceTo(nodes[3 + ((i + 1) % 3)].position), length)
  }
})
run(30, ({ set, labels: [, anchor], root }) => {
  const fixed = anchor.position.clone()
  const shell = root.children.find(o => o.reshape)
  for (const t of phases) {
    set(t)
    for (const row of [0, 11, 30, 49, 60]) {
      let L = 0
      for (let i = 0; i < 50; i++) L += vertex(shell, row * 51 + i).distanceTo(vertex(shell, row * 51 + i + 1))
      near(L, 2.125)
    }
    near(anchor.position.distanceTo(fixed), 0)
  }
})
console.log('Verified', checks, 'geometric constraints across', list.length, 'curiosities')
