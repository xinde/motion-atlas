// Broad-phase connectivity check. A visual gap is actionable when a whole
// component is farther from every other part than the assembly clearance.
import { MeshBVH } from 'three-mesh-bvh'
import { Box3, Group, Vector3, Matrix4 } from 'three'
import { selected, settings } from './common.mjs'
const args = process.argv.slice(2),
  steps = +(args.find(k => k.startsWith('--steps='))?.slice(8) || 16)
const precise = args.includes('--precise')
const interior = Number(args.find(s => s.startsWith('--interior='))?.slice(11) || 0)
const turns = Number(args.find(s => s.startsWith('--turns='))?.slice(8) || 1)
if (!Number.isInteger(steps) || steps <= 0 || !Number.isInteger(interior) || interior < 0 || !(turns > 0))
  throw Error('Invalid sample range')
const clearance = Number(args.find(s => s.startsWith('--gap='))?.slice(6) || 0.056)
const center = new Vector3(),
  size = new Vector3(),
  relative = new Matrix4()
function closeEnough(a, b, limit = clearance) {
  // AABB proximity is a fast rejection. In precise mode, test the surface
  // gap in world units as well, including rotated and scaled geometry.
  for (const item of [a, b]) {
    if (item.tree) continue
    const { o } = item
    const geometry = o.geometry.clone().applyMatrix4(o.matrixWorld)
    geometry.computeBoundingBox()
    item.tree = geometry.boundsTree = new MeshBVH(geometry, { indirect: true, verbose: false })
  }
  if (a.tree.intersectsGeometry(b.tree.geometry, relative)) return true
  const nearest = a.tree.closestPointToGeometry(b.tree.geometry, relative, {}, null, clearance, limit)
  return nearest && nearest.distance <= clearance
}
// Closest-point tree traversal may miss a near-tangent edge facing a long
// triangle (for example a polygon tire over a catenary). Only for unresolved
// components, compare the actual triangles within the same clearance. The
// geometry in these trees is already in world coordinates.
function withinClearance(a, b) {
  const region = b.box.clone().expandByScalar(clearance / 2)
  const nearby = new Box3()
  return a.tree.shapecast({
    intersectsBounds: bounds => region.intersectsBox(bounds),
    intersectsTriangle: first => {
      nearby.setFromPoints([first.a, first.b, first.c]).expandByScalar(clearance)
      if (!nearby.intersectsBox(b.box)) return false
      return b.tree.shapecast({
        intersectsBounds: bounds => nearby.intersectsBox(bounds),
        intersectsTriangle: second => first.distanceToTriangle(second) <= clearance,
      })
    },
  })
}
function test(m, p) {
  const g = new Group(),
    rig = m.build(g, p),
    meshes = []
  g.traverse(o => {
    if (!o.isMesh || o.userData.visual) return
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    meshes.push({ o, box: new Box3(), index: meshes.length })
  })
  for (let j = 0; j < steps; j++) {
    rig.move((j * Math.PI * 2 * turns) / steps)
    g.updateMatrixWorld(true)
    for (const a of meshes) {
      a.box
        .copy(a.o.geometry.boundingBox)
        .applyMatrix4(a.o.matrixWorld)
        .expandByScalar(clearance / 2)
      a.tree = null
      a.parent = a
    }
    const root = a => {
      while (a.parent !== a) a = a.parent
      return a
    }
    const retry = []
    meshes.sort((a, b) => a.box.min.x - b.box.min.x)
    for (let k = 0; k < meshes.length; k++) {
      const a = meshes[k],
        r = root(a)
      for (let l = k + 1; l < meshes.length; l++) {
        const b = meshes[l]
        if (b.box.min.x > a.box.max.x) break
        if (!a.box.intersectsBox(b.box) || root(b) === r) continue
        if (!precise || closeEnough(a, b)) root(b).parent = r
        else retry.push([a, b])
      }
    }
    for (const [a, b] of retry)
      if (root(a) !== root(b) && (closeEnough(a, b, Infinity) || withinClearance(a, b)))
        root(b).parent = root(a)
    const groups = {}
    for (const a of meshes) (groups[root(a).index] ??= []).push(a)
    if (Object.keys(groups).length > 1 && !m.detachedAt?.((j * Math.PI * 2 * turns) / steps, p)) {
      const components = Object.values(groups).sort((a, b) => b.length - a.length)
      console.log(
        m.key,
        m.title,
        p,
        (j * 360 * turns) / steps,
        components.map(c => c.length)
      )
      for (const group of components.slice(1, 4)) {
        const b = new Box3()
        group.forEach(a => b.union(a.box))
        console.log(
          ' ',
          group
            .slice(0, 6)
            .map(a => a.index)
            .join(','),
          b
            .getCenter(center)
            .toArray()
            .map(v => +v.toFixed(2)),
          b
            .getSize(size)
            .toArray()
            .map(v => +v.toFixed(2))
        )
      }
      return 1
    }
  }
  return 0
}
let warnings = 0
for (const m of selected(args))
  for (const p of settings(m, args.includes('--all') ? 2 : 0, interior)) {
    if (test(m, p)) {
      warnings++
      break
    }
  }
console.log('Connectivity warnings:', warnings)
if (warnings) process.exitCode = 1
