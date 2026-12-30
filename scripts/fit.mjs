// Dev-only cross-check of moving pairs. No BVH code is shipped to the browser.
// This samples non-coplanar surface intersections. A fit test is not a
// continuous collision proof, stress check or verification of machining fits.
import { MeshBVH } from 'three-mesh-bvh'
import { Box3, Group, Matrix4, Vector3, Plane } from 'three'
import { selected, settings } from './common.mjs'
import assert from 'node:assert/strict'
const argv = process.argv.slice(2)
const count = +(argv.find(x => x.startsWith('--steps='))?.split('=')[1] || 24)
const cycles = Number(argv.find(v => v.startsWith('--turns='))?.slice(8) || 1)
const interior = Number(argv.find(v => v.startsWith('--interior='))?.slice(11) || 0)
assert(Number.isInteger(count) && count > 0 && cycles > 0 && Number.isInteger(interior) && interior >= 0)
const trace = argv.includes('--list'),
  includeGlass = argv.includes('--glass'),
  keep = argv.includes('--fixed')
const p = new Plane(),
  M = new Matrix4(),
  B = new Box3(),
  offset = new Vector3()
function straddles(a, b) {
  a.getPlane(p)
  const v = p.distanceToPoint(b.a),
    w = p.distanceToPoint(b.b),
    u = p.distanceToPoint(b.c)
  return Math.min(v, w, u) < -1e-5 && Math.max(v, w, u) > 1e-5
}
function intersectsTriangles(a, b) {
  return straddles(a, b) && straddles(b, a) && a.intersectsTriangle(b)
}
const vec = v =>
  v
    .toArray()
    .map(x => +x.toFixed(3))
    .join(',')
const path = o =>
  o.parent?.parent ? path(o.parent) + '.' + o.parent.children.indexOf(o) : String(o.parent.children.indexOf(o))
function description(a) {
  const { o, id } = a
  return (
    id +
    ' ' +
    path(o) +
    ' ' +
    o.geometry.type.slice(0, 3) +
    ' #' +
    o.material.color.getHexString() +
    ' ' +
    vec(a.box.getCenter(offset)) +
    ' / ' +
    vec(a.box.getSize(offset))
  )
}
function bvh({ o }) {
  const geo = o.geometry
  if (geo.boundsTree && geo.attributes.position.version !== geo.refitAt) geo.boundsTree.refit()
  geo.refitAt = geo.attributes.position.version
  return (geo.boundsTree ??= new MeshBVH(geo, { verbose: false, indirect: true, maxLeafSize: 8 }))
}
let tests = 0,
  pairs = 0,
  issues = 0,
  hitModels = 0
function probe(m, params) {
  const g = new Group(),
    model = m.build(g, params)
  let meshes = []
  g.traverse(o => {
    if (!o.isMesh || (!includeGlass && o.material.transparent) || o.userData.visual) return
    const a = {
      o,
      version: o.geometry.attributes.position.version,
      id: meshes.length,
      box: new Box3(),
      initial: new Matrix4(),
      world: o.matrixWorld,
      inv: new Matrix4(),
      travels: false,
    }
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    meshes.push(a)
  })
  function advance(t) {
    model.move(t)
    g.updateMatrixWorld(true)
  }
  advance(0)
  for (const a of meshes) a.initial.copy(a.world).invert()
  // Two meshes with exactly the same displacement matrix are part of a
  // single rigid assembly. Check their fit only when explicitly requested.
  const ids = new Map()
  for (const a of meshes) a.motion = ''
  if (!keep) {
    for (const t of [0.197, 1.42, 2.863, 4.11, 5.879, 6.751, -0.37]) {
      advance(t)
      for (const a of meshes)
        a.motion +=
          M.multiplyMatrices(a.world, a.initial)
            .elements.map(v => Math.round(v * 1e6))
            .join(',') + '|'
    }
    for (const a of meshes) {
      if (a.o.geometry.attributes.position.version !== a.version) a.motion += ':deforms:' + a.id
      if (!ids.has(a.motion)) ids.set(a.motion, ids.size)
      a.rigid = ids.get(a.motion)
    }
  } else for (const a of meshes) a.rigid = a.id
  const found = new Set()
  for (let i = 0; i < count; i++) {
    advance((i * Math.PI * 2 * cycles) / count)
    for (const a of meshes) {
      const { o, world } = a
      a.box.copy(o.geometry.boundingBox).applyMatrix4(world)
      a.inv.copy(world).invert()
      assert.ok(world.elements.every(Number.isFinite), m.title + ' 非有限矩阵')
      if (trace && !i) console.log('  ', description(a), 'body', a.rigid)
    }
    meshes.sort((a, b) => a.box.min.x - b.box.min.x)
    for (let j = 0; j < meshes.length; j++) {
      const a = meshes[j]
      for (let k = j + 1; k < meshes.length; k++) {
        const b = meshes[k]
        if (a.box.max.x < b.box.min.x + 0.00001) break
        if (a.rigid === b.rigid || !a.box.intersectsBox(b.box)) continue
        const id = Math.min(a.id, b.id) * meshes.length + Math.max(a.id, b.id)
        if (found.has(id)) continue
        B.copy(a.box).intersect(b.box).getSize(offset)
        if (Math.min(...offset.toArray()) < 0.00001) continue
        M.multiplyMatrices(a.inv, b.world)
        pairs++
        if (bvh(a).bvhcast(bvh(b), M, { intersectsTriangles })) {
          if (!found.size) console.log(m.key, m.title, params)
          found.add(id)
          issues++
          if (found.size <= 15)
            console.log(
              '  ' + ((360 * i * cycles) / count).toFixed(1) + '°',
              description(a),
              ' <> ',
              description(b)
            )
        }
      }
    }
  }
  if (found.size > 15) console.log('  +' + (found.size - 15))
  tests++
  return found.size
}
const list = selected(argv)
assert(list.length, '未找到模型')
for (const m of list) {
  const start = issues
  for (const v of settings(m, argv.includes('--all') ? 2 : argv.includes('--limits') ? 1 : 0, interior))
    probe(m, v)
  hitModels += +(start !== issues)
  if (trace) console.log(m.key)
}
console.log({ models: list.length, configs: tests, steps: count, turns: cycles, pairs, issues, hitModels })
if (issues) process.exitCode = 1
