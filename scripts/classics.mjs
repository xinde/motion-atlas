// Test kinematic constraints independently of mesh intersections. Sample
// negative phases too: the player can reverse without resetting a linkage.
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { selected, settings } from './common.mjs'
import { catalog, match, resolve, modelLink, configFor } from '../lib/routes.js'
import { part, setLanguage } from '../lib/i18n.js'
import { dist, TAU, deg } from '../lib/motion.js'

const models = selected(['sequel'])
assert(models.length >= 108)
assert.deepEqual(
  models.map(m => m.classic),
  Array.from({ length: models.length }, (_, i) => i + 1)
)
assert.equal(new Set(models.map(m => m.build.toString())).size, models.length)
setLanguage('en')
let checks = 0,
  context = ''
const near = (x, y = 0) => {
  assert(Math.abs(x - y) < 1e-6, context + ' expected ' + y + ' got ' + x)
  checks++
}
const probe = new Vector3()
function verifyRig(rig, initial) {
  const p = rig.pose()
  for (const [name, pin] of Object.entries(rig.joints)) {
    near(pin.position.x, p[name][0])
    near(pin.position.y, p[name][1])
  }
  for (const k of rig.fixed + rig.front) near(dist(p[k], initial[k]))
  for (const [names, , , slides = '', pivot = ''] of rig.links) {
    const [a, b] = names
    for (const id of names) {
      near(dist(p[id], p[a]), dist(initial[id], initial[a]))
      near(dist(p[id], p[b]), dist(initial[id], initial[b]))
    }
    for (const id of slides) {
      const da = dist(p[a], p[id]),
        db = dist(p[b], p[id])
      near(da + db, dist(p[a], p[b]))
      if (pivot.includes(a)) assert(da >= 0.25, context + ' short slot at ' + a)
      if (pivot.includes(b)) assert(db >= 0.25, context + ' short slot at ' + b)
    }
  }
}
const refs = new Set()
for (const m of models) {
  if (m.classic > 36) assert(m.keywords.match(/A\d+/), m.key + ' needs a source number')
  const id = m.classic
  const { item } = resolve('#C' + id)
  assert.equal(item.key, m.key)
  assert.equal(match(item, 'C037-C108'), id >= 37 && id <= 108)
  assert.equal(match(item, 'C108–037'), id >= 37 && id <= 108)
  assert.equal(
    match(item, 'A2201-A2299'),
    item.artNumbers.some(n => n >= 2201 && n <= 2299)
  )
  assert.equal(item.collection, 'classics')
  assert.equal(item.topic, m.classicTopic)
  assert(!item.legacy && !item.project && !item.curiosity && !item.refs.length)
  if (item.topic === 1) assert(m.controls[0].choices)
  for (const term of new Set(m.keywords.match(/A\d+/g) || [])) {
    assert(
      m.reading.some(({ label }) => label.includes('№ ' + term.slice(1) + ' ')),
      term
    )
    assert.deepEqual(
      catalog.filter(row => match(row, term)).map(x => x.key),
      [item.key]
    )
    refs.add(term)
  }
  for (const v of settings(m, 2, 3)) {
    const scene = new Group(),
      r = m.build(scene, v),
      initial = r.pose?.()
    const shared = resolve(modelLink(m, null, v))
    assert.equal(shared.item, item)
    assert.deepEqual(configFor(m, null, shared.params), v)
    assert.doesNotMatch(part(r.gauge.label), /\p{Script=Han}/u)
    for (let j = -7; j <= 72; j++) {
      const t = (TAU * j) / 72
      context = m.key + ' ' + v + ' at ' + j
      r.move(t)
      const p = r.pose?.(),
        value = r.gauge.value()
      assert(Number.isFinite(value), context)
      if (p) verifyRig(r, initial)
      const [a, b] = v
      switch (id) {
        case 1:
          near(dist(p.A, p.D), [2.72, b, 2.43, 2.03][a])
          break
        case 3:
          if (a) {
            near(p.F[0], p.E[0])
            near(p.F[1] - p.E[1], 1.19)
          }
          break
        case 4:
          if (!a) near(value)
          break
        case 5:
          near(dist(p.B, p.F), 3.16)
          if (a === 2) near(dist(p.A, p.F), 2.15)
          break
        case 6:
          near(p.F[0])
          near(p.H[1])
          break
        case 7:
          near(p.Q[0])
          near(p.D[1])
          break
        case 8:
        case 9:
          near(dist(p.B, p.C), dist(p.C, p.D))
          break
        case 10:
          near(dist(p.E, p.F), 0.65 * b)
          break
        case 11:
          near(p.B[0], p.D[0])
          near(value, a)
          break
        case 12:
          near((p.B[0] / (a - b)) ** 2 + (p.B[1] / 2) ** 2, 1)
          break
        case 13:
          near(value, 2.08 ** 2 - a * a)
          break
        case 14:
          near(value, a * a)
          break
        case 15:
          near(value, a)
          near(dist(p.A, p.D) / dist(p.A, p.F), b)
          break
        case 16:
          near(value, a)
          break
        case 17:
          near(a * a * p.D[0] ** 2, p.D[1] ** 2 * value ** 2)
          break
        case 18:
          near(p.Q[1] * p.P[1], a * a)
          break
        case 19:
          near((p.P[0] - p.M[0]) * (p.M[0] - b) + (p.P[1] - p.M[1]) * p.M[1])
          near((p.P[0] / a) ** 2 + p.P[1] ** 2 / (a * a - b * b), 1)
          break
        case 20:
          near(p.P[0], 2 * p.M[0])
          near(p.P[0] ** 2, 4 * a * p.P[1])
          break
        case 21:
          near(value, b * Math.exp((Math.PI * (1 - Math.cos(t))) / Math.tan(a * deg)))
          break
        case 22:
          near(p.D[1] ** 2 * (a - p.D[0]), p.D[0] ** 3)
          break
        case 23:
          near(value, 2 * a)
          break
        case 24:
          near((p.C[0] / a) ** 2 + (p.C[1] / b) ** 2, 1)
          break
        case 25:
          near(dist(p.C, p.D), 2.87)
          near(dist(p.B, p.G), 2.3)
          break
        case 26:
        case 31: {
          const pin = r.labels[0][1]
          pin.getWorldPosition(probe)
          if (id === 26) near(Math.hypot(probe.x + 1.92 - value, probe.y), b)
          else near(value, b ? probe.y : probe.x)
          break
        }
        case 27: {
          // The active contact may be on a flank or at the vertex.
          const x = Math.abs(1.58 * Math.sin(t)),
            y = value - a + 1.325
          const q = Math.max(0, (1.8 * x - a * y) / (1.8 ** 2 + a * a))
          near(Math.hypot(x - 1.8 * q, y + a * q), b)
          break
        }
        case 28: {
          const normal = (value + b * 1.23 * Math.cos(t)) / Math.hypot(1, b)
          assert(Math.abs(normal) <= a / 2 + 0.007001, context)
          break
        }
        case 29:
          near(value, (3.32 - p.F[1]) / p.F[1])
          break
        case 30:
          near(value, 3.6 * Math.cos(a * deg * Math.sin(t)))
          break
        case 32: {
          const u = 0.04 + 1.21 * (1 - Math.cos(t))
          near(Math.hypot(2.47 + b * Math.cos(value * deg), b * Math.sin(value * deg)), 0.65 + a * u)
          break
        }
        case 33:
          if (Math.sin(t) <= 0) near(value)
          break
        case 34:
          near(value, (a * a - a * b * Math.cos(t)) / (a * a + b * b - 2 * a * b * Math.cos(t)))
          break
        case 35: {
          // Match every translating elbow to the actual hole on each
          // rotor in world space. Slot order reverses on the second shaft.
          const rods = scene.children.slice(-a)
          for (const [i, rod] of rods.entries()) {
            for (const side of [0, 1]) {
              const wheel = scene.children[side + 1].children[0]
              const phase = ((side ? -1 : 1) * TAU * i) / a
              const hole = wheel.localToWorld(new Vector3(-b * Math.sin(phase), b * Math.cos(phase), 0))
              near(hole.y, rod.position.y)
              near(side ? hole.x : hole.z, side ? rod.position.x : rod.position.z)
              const reach = side ? hole.z - rod.position.z : hole.x - rod.position.x
              assert(reach > 0.123 && reach < 2.53 - 0.123, context)
            }
          }
          break
        }
        case 36:
          for (const [, fork] of r.labels) {
            const support = fork.parent.children[3]
            const leg = support.children[1]
            leg.localToWorld(probe.set(0, -leg.geometry.parameters.height / 2, 0))
            near(probe.y, -1.73)
          }
          if (!a) near(value)
          break
        case 37:
          near(dist(p.B, p.P), dist(p.C, p.P))
          break
        case 39:
          near(dist(p.C, p.E), b)
          near(dist(p.F, p.E), b)
          break
        case 40:
          near(dist(p.F, p.P), b)
          break
        case 42:
          near(p.E[1], -p.F[1])
          break
        case 45:
          near(p.E[1] - p.D[1], p.C[1] - p.B[1])
          break
        case 46:
          near(dist(p.F, p.H), dist(p.C, p.E))
          break
        case 49:
          near(p.D[0], -p.F[0])
          near(p.D[1], -p.F[1])
          break
        case 51:
          near(dist(p.P, p.D), b)
          break
        case 52:
          near(dist(p.O, p.B), 3.63)
          break
        case 53:
          near(dist(p.O, p.P), 1.27)
          break
        case 55:
          near(p.E[0], p.P[0])
          break
        case 57:
          near(p.D[0])
          near(p.C[0], 2 * p.B[0])
          break
        case 58:
          near(p.B[1], -p.P[1])
          near(p.P[0], p.B[0])
          break
        case 59:
          near(p.L[0], p.L[1])
          near(p.Q[0])
          near(p.Q[1], p.P[0])
          break
        case 60:
          near(p.P[1] ** 2 - p.P[0] ** 2, a * a - b * b)
          break
        case 61:
          near(dist(p.B, p.P), b)
          break
        case 62:
          near(value, b)
          break
        case 63:
          near(p.D[0] * (b * b + p.D[1] ** 2), 2 * b * b * a)
          break
        case 64:
          near(value, a * a)
          break
        case 65:
          near(value, 1 / Math.cos(a * deg))
          break
        case 66:
          near(value, Math.sin((52 + 24 * Math.sin(t)) * deg) / Math.sin(a * deg))
          break
        case 67:
          near((p.C[0] - p.D[0]) * (p.E[0] - p.F[0]) + (p.C[1] - p.D[1]) * (p.E[1] - p.F[1]))
          break
        case 68:
          near(p.K[1], b * Math.exp(p.K[0] / a))
          break
        case 69:
          near(value * (b * deg + 1.75 * (1 - Math.cos(t))), a)
          break
        case 71:
          near(p.E[1], p.F[1])
          near(p.B[0], -p.C[0])
          break
        case 72:
          near(dist(p.M, p.P), 1.95)
          break
        case 73:
          assert(Math.abs(value) < 0.005, context)
          break
        case 74:
          near(dist(p.C, p.H), 1.24)
          break
        case 75:
          near(value ** 2, 2.25 + a * a + 3 * a * Math.cos(2 * t + b * deg))
          break
        case 76:
          near(value, b - a * Math.cos(t))
          break
        case 77:
          near(value, -a * Math.sin(t))
          break
        case 78:
          near(dist(p.F, p.C), 1.194)
          break
        case 79:
          near(value, (b / (2 * b + 32)) * (1 + a / (a + 32)))
          break
        case 80:
          near(value, b + a * Math.max(...[0, 1, 2].map(i => Math.sin(t + (i * TAU) / 3))))
          break
        case 81:
          near(
            (2.21 * Math.sin(value * deg) +
              0.67 -
              Math.tan(a * deg) * (2.21 * Math.cos(value * deg) - 2.21 - 1.17 * Math.sin(t))) *
              Math.cos(a * deg),
            b + 0.008
          )
          break
        case 82:
          near(value, -a * Math.sin(1.536 * Math.sin(t)))
          break
        case 83:
          near(value, b * Math.cos(2 * t))
          break
        case 84:
          near(value, 0.98 + a * Math.sin(t) ** 2 - 1.75 - b)
          break
        case 85:
          assert(value <= 1.370001 && value >= 1.37 - a - 0.000001, context)
          break
        case 86:
          near(value, 0.941 + b * Math.max(...[-1, 0, 1].map(i => Math.sin(t + i * a * deg))))
          break
        case 87:
          near(value, a * b * Math.sin(t))
          break
        case 88:
          near(value, a * Math.cos(t))
          break
        case 89:
          near(Math.hypot(value + 0.237 - a * Math.sin(t), a * Math.cos(t)), b + 0.231)
          break
        case 90: {
          const d = 1.39 - a * Math.sin(t)
          near(Math.hypot(d - b * Math.cos(value * deg), b * Math.sin(value * deg)), 1.34)
          break
        }
        case 91:
          near(2.2 - value, 2 * Math.sqrt(b * b - (1.39 - a * Math.sin(t)) ** 2))
          break
        case 92: {
          // Recover the driving link angle from its two closure distances.
          const dx = 2.68 + 1.47 * a * Math.sin(t)
          const length = Math.hypot(dx, 1.15)
          const swing = Math.atan2(1.15, dx) + Math.acos((2.8 ** 2 + length ** 2 - b * b) / (5.6 * length))
          near(value, 1.62 * Math.sin(swing) - 0.93)
          break
        }
        case 93:
          near(value, a / b)
          break
        case 94:
        case 95:
          near(value, a * b * Math.sin(t))
          break
        case 96:
          near(value, -Math.tan(a * deg) * b * Math.sin(t))
          break
        case 97:
          near(1.231 * Math.sin(value * deg), a * 0.47 * (1 - Math.cos(t)))
          break
        case 98:
          assert(value <= a + 0.000001, context)
          break
        case 99:
          near(value, ((0.743 / 0.519) * 0.48) / b + a * deg * Math.cos(t) * (1 - 0.48 / b))
          break
        case 100:
          near(value, a * Math.sin(t))
          break
        case 101:
          near(value, -2 * (0.36 * Math.sin(t) + b * Math.sin(t + a * deg)))
          break
        case 102:
          near(r.labels[0][1].rotation.z, -r.labels[1][1].rotation.z)
          break
        case 103:
          if (a === 0) near(value, 1)
          assert(value > 0)
          break
        case 104:
          near(value, (b * (1 + Math.cos(t))) / 2)
          break
        case 105:
          near(r.labels[0][1].parent.position.z, 0.5 * a * Math.sin(t))
          break
        case 106:
          near(value, (b * (1 - Math.cos(t))) / 2)
          break
        case 107:
          near(
            Math.hypot(
              2.16 - a * Math.sin(t) + b * Math.cos(value * deg + 0.66),
              0.524 + b * Math.sin(value * deg + 0.66)
            ),
            2.38
          )
          break
        case 108:
          assert(value >= 0 && value <= 1.204 * (a / b) ** 2 + 0.000001, context)
          break
      }
    }
    scene.traverse(o => o.geometry?.dispose())
  }
}
// The three cognates must match point for point, even off the default curve.
for (const v of [0.36, 0.5, 0.65]) {
  const rigs = [0, 1, 2].map(i => models[1].build(new Group(), [i, v]))
  for (let j = 0; j < 120; j++) {
    const [a, b, c] = rigs.map(r => {
      r.move((TAU * j) / 120)
      return r.pose().P
    })
    near(dist(a, b))
    near(dist(b, c))
  }
}
console.log('Classic mechanisms', models.length, 'source numbers', refs.size, 'constraint checks', checks)
