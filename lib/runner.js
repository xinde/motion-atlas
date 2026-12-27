import { TAU, sin, cos, xy, path, plate, box, ring, sector, group, iron, dark, steel, bore } from './solid.js'

// Radial runners. Profiles are built in XY and extruded along their axle.
export function wheel(g, R, n = 8, z = 0, w = 0.151, m = iron, D = 0.151, r = bore) {
  const p = group(g, 0, 0, z)
  ring(p, m, 0, 0, 0, R, R - w, D, 0.009)
  ring(p, dark, 0, 0, 0, 0.299, r, D + 0.107, 0.013)
  for (let i = 0; i < n; i++) {
    const q = group(p)
    q.rotation.z = (i * TAU) / n
    box(q, m, (R + 0.218 - w) / 2, 0, 0, R - w - 0.195, 0.107, D * 0.894, 0.016)
  }
  return p
}
export function vanes(g, inner, outer, n, bend, z = 0, depth = 0.44, m = steel, t = 0.066) {
  const a = group(g, 0, 0, z)
  for (let i = 0; i < n; i++) {
    const pts = []
    for (const j of [-1, 1])
      for (let k = 0; k <= 18; k++) {
        const f = j < 0 ? k / 18 : 1 - k / 18,
          r = inner + (outer - inner) * f
        pts.push(xy(0, 0, r, bend * f * f + (t * j) / (2 * r)))
      }
    plate(a, m, path(pts), 0, 0, 0, depth, 0.006).rotation.z = (i * TAU) / n
  }
  return a
}
// The two ends of an axial blade differ by 'twist' radians.
export function cascade(g, ri, R, n, twist, z, depth, m = steel) {
  const p = group(g, 0, 0, z)
  for (let j = 0; j < n; j++) {
    const face = sector(p, m, 0, 0, 0, R, ri, -0.038, 0.038, depth, 0.009)
    const a = face.geometry.attributes.position
    for (let k = 0; k < a.count; k++) {
      const angle = (twist * a.getZ(k)) / depth,
        x = a.getX(k),
        y = a.getY(k)
      a.setXY(k, x * cos(angle) - y * sin(angle), x * sin(angle) + y * cos(angle))
    }
    face.geometry.computeVertexNormals()
    face.rotation.z = (TAU * j) / n
  }
  return p
}
