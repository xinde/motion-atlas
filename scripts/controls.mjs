// Exercise each control independently. Sample the shape and transforms at
// strictly different, non-symmetric phases, including the next revolution.
import { selected } from './common.mjs'
import { Group } from 'three'
import { normalize } from '../lib/model.js'
import assert from 'node:assert/strict'
const args = process.argv.slice(2)
const list = selected(args)
const failures = []
let knobs = 0,
  configurations = 0,
  contexts = 0
function signature(m, p) {
  const g = new Group(),
    rig = m.build(g, p),
    pose = []
  configurations++
  for (const t of [0.127, 1.573, 2.731, 3.944, 5.638, 7.041]) {
    rig.move(t)
    g.updateMatrixWorld(true)
    g.traverse(o => {
      if (!o.isMesh) return
      const pos = o.geometry.attributes.position
      pose.push(o.visible ? 1 : 0, o.material.color.getHex(), ...o.matrixWorld.elements)
      if (t === 0.127 || pos.version) {
        pose.push(pos.count)
        // Supplement the regular stride with interior samples. On a grid the
        // stride can otherwise land on the same clamped edge in every row.
        if (pos.version)
          for (const fraction of [0.137, 0.291, 0.443, 0.582, 0.713, 0.926]) {
            const j = Math.floor(pos.count * fraction)
            pose.push(pos.getX(j), pos.getY(j), pos.getZ(j))
          }
        for (let j = 0; j < pos.count; j += Math.max(1, Math.floor(pos.count / 11))) {
          pose.push(pos.getX(j), pos.getY(j), pos.getZ(j))
        }
      }
    })
  }
  g.traverse(o => o.geometry?.dispose())
  return pose.map(x => Math.round(x * 1e5)).join(',')
}
for (const m of list) {
  const cache = new Map()
  function sig(p) {
    const k = p.join(',')
    if (!cache.has(k)) cache.set(k, signature(m, p))
    return cache.get(k)
  }
  for (const [i, c] of m.controls.entries()) {
    knobs++
    const modes = [m.defaults]
    for (const [j, v] of m.controls.entries()) {
      if (!v.choices || i === j) continue
      for (const [index] of v.choices.entries()) {
        if (index === v.value) continue
        const p = m.defaults.slice()
        p[j] = index
        modes.push(p)
      }
    }
    if (args.includes('--presets')) for (const p of Object.values(m.presets || {})) modes.push(normalize(m, p))
    let effective = false
    const seen = new Set()
    for (const p of modes) {
      const id = p.map((x, j) => (j === i ? '_' : x)).join(',')
      if (seen.has(id)) continue
      seen.add(id)
      const variants = c.choices
        ? c.choices.map((_, n) => n).slice(0, m.options?.[i]?.(p) ?? c.choices.length)
        : [c.min, c.max, c.value]
      const appearances = new Set()
      for (const v of new Set(variants)) {
        const state = p.slice()
        state[i] = v
        appearances.add(sig(state))
      }
      contexts++
      const disabled = Boolean(m.disabled?.[i]?.(p))
      if (appearances.size > 1 && !disabled) effective = true
      if ((appearances.size === 1) !== disabled)
        failures.push([m.key, c.name, id, disabled ? '禁用的参数仍然生效' : '启用的参数无效果'])
    }
    if (!effective) failures.push([m.key, m.file, c.name])
  }
}
console.log({ models: list.length, knobs, contexts, configurations, failures: failures.length })
if (failures.length) console.log(failures)
assert.ok(list.length && !failures.length)
