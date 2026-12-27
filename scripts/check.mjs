import { selected, settings } from './common.mjs'
import { Group, Box3, Vector3 } from 'three'
import { setLanguage, part, readout } from '../lib/i18n.js'

import { existsSync } from 'node:fs'
import { strict as assert } from 'node:assert'
const args = process.argv.slice(2),
  models = selected(args)
assert(models.length > 0)
setLanguage('en')
let total = 0,
  poses = 0
const signatures = new Map(),
  failures = []
const samples = Number(args.find(s => s.startsWith('--steps='))?.slice(8)) || 24
const dims = v =>
  v
    .toArray()
    .map(x => Math.round(1000 * x))
    .join(' ')
const cube = new Box3(),
  center = new Vector3(),
  size = new Vector3()
function verify(m, p, strict) {
  const g = new Group(),
    rig = m.build(g, p),
    meshes = [],
    pose = []
  g.traverse(o => {
    if (o.isMesh) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
      assert.ok(!o.geometry.boundingBox.isEmpty(), 'empty mesh')
      if (strict) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite), 'bad vertex')
      meshes.push(o)
    }
  })
  assert.ok(meshes.length > 0 && rig.labels?.length, '缺少模型或标注')
  const metric = readout(rig.metric || '')
  assert.doesNotMatch(metric, /\p{Script=Han}|undefined/u, m.key + ' ' + metric)
  const numbers = s => s.match(/-?\d+(?:[.,]\d+)*/g) || []
  assert.deepEqual(numbers(metric), numbers(rig.metric || ''), m.key + ' ' + metric)
  for (const [name, o] of rig.labels) {
    assert.doesNotMatch(part(name), /\p{Script=Han}/u, m.key + ' ' + name)
    let root = o
    while (root.parent) root = root.parent
    assert.ok(name && root === g, '标注未绑定到本模型')
  }
  const prior = []
  let moved = false
  for (let i = 0; i <= samples + 2; i++) {
    const t = i === samples + 1 ? -1.37 : i === samples + 2 ? 51.087 : (Math.PI * 2 * i) / samples
    rig.move(t)
    g.updateMatrixWorld(true)
    poses++
    for (let j = 0; j < meshes.length; j++) {
      const o = meshes[j],
        mat = o.matrixWorld
      assert.ok(
        mat.elements.every(x => Number.isFinite(x) && Math.abs(x) < 1000),
        '无效变换'
      )
      if (!i) prior.push(mat.clone())
      else if (!mat.equals(prior[j]) || o.geometry.attributes.position.version > 3) moved = true
      if (i === 0 || i === Math.floor(samples / 3)) {
        cube.copy(o.geometry.boundingBox).applyMatrix4(mat)
        pose.push(dims(cube.getCenter(center)) + ' ' + dims(cube.getSize(size)))
      }
    }
  }
  // A manual scrub back to the starting phase must reconstruct the same
  // pose after reverse and multi-turn playback, with no accumulated drift.
  rig.move(0)
  g.updateMatrixWorld(true)
  poses++
  for (let j = 0; j < meshes.length; j++) {
    const before = prior[j].elements,
      after = meshes[j].matrixWorld.elements
    assert(
      after.every((v, k) => Math.abs(v - before[k]) < 1e-6),
      '倒放或重置后位姿漂移'
    )
  }
  assert.equal(moved, !m.stationaryWhen?.(p), moved ? '应当保持静止' : '没有运动')
  g.traverse(o => o.geometry?.dispose())
  total++
  return pose.join('|')
}
for (const m of models) {
  const signature = new Set(),
    presets = settings(m).map(v => v.join())
  for (const p of settings(m, args.includes('--quick') ? 0 : 2)) {
    try {
      const catalogued = presets.includes(p.join()),
        key = verify(m, p, catalogued)
      if (catalogued) {
        assert(
          !signatures.has(key) || signatures.get(key) === m.title,
          '预设装配与 ' + signatures.get(key) + ' 相同'
        )
        signatures.set(key, m.title)
      }
      signature.add(key)
    } catch (e) {
      failures.push([m.key, m.title, p, e.message])
      break
    }
  }
  if (!args.includes('--quick') && signature.size < 2)
    failures.push([m.key, m.title, '改变参数未改变几何体或运动'])
  if (args.includes('--assets') && !existsSync('public/thumb/' + (m.legacy || m.key) + '.webp'))
    failures.push([m.key, '缺少缩略图'])
}
console.log({ models: models.length, configurations: total, poses, failures: failures.length })
if (failures.length) {
  console.log(failures)
  process.exitCode = 1
}
