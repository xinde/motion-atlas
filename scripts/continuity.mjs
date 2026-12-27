// Probe the two sides of common wrap points in both directions. A mechanism
// need not repeat in 360 degrees, but a reversible drive should have no jump
// when the player wraps the input dial or crosses a quarter-turn.
import { Group } from 'three'
import { selected, settings } from './common.mjs'
import assert from 'node:assert/strict'
const args = process.argv.slice(2),
  list = selected(args)
const count = +(args.find(s => s.startsWith('--steps='))?.slice(8) || 12)
const eps = 1e-7
let checks = 0,
  errors = 0
for (const m of list)
  for (const p of settings(m, args.includes('--all') ? 2 : 0)) {
    const g = new Group(),
      rig = m.build(g, p),
      parts = []
    g.traverse(o => {
      if (o.isMesh && !o.material.transparent && !o.userData.visual)
        parts.push({ o, before: o.matrixWorld.clone() })
    })
    for (let j = -1; j <= count; j++) {
      const t = (2 * Math.PI * j) / count
      rig.move(t - eps)
      g.updateMatrixWorld(true)
      for (const { o, before } of parts) before.copy(o.matrixWorld)
      rig.move(t + eps)
      g.updateMatrixWorld(true)
      checks++
      const which = parts.findIndex(({ o, before }) =>
        before.elements.some((x, i) => Math.abs(x - o.matrixWorld.elements[i]) > 0.005)
      )
      if (which !== -1) {
        console.log(m.key, m.title, p, (j * 360) / count, '° 处可能跳变，零件', which)
        errors++
        break
      }
    }
  }
console.log({ models: list.length, checks, errors })
assert.ok(!errors && checks)
