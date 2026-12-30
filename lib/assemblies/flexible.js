import { T, mesh, TAU, sin, cos, hypot } from '../solid.js'

// Animate a swept surface with fixed topology. Reuse the position attribute
// and update bounds for both the display and collision sampling.
export function gridSurface(parent, material, rows, columns) {
  const geo = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array((rows + 1) * (columns + 1) * 3), 3)
  geo.setAttribute('position', pos)
  const index = []
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < columns; j++) {
      const a = i * (columns + 1) + j,
        b = a + columns + 1
      index.push(a, b, a + 1, a + 1, b, b + 1)
    }
  geo.setIndex(index)
  const finish = material.clone()
  finish.side = T.DoubleSide
  finish.userData.owned = true
  const shape = mesh(parent, geo, finish)
  shape.reshape = fn => {
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= columns; j++) pos.setXYZ(i * (columns + 1) + j, ...fn(i / rows, j / columns, i, j))
    pos.needsUpdate = true
    geo.computeVertexNormals()
    geo.computeBoundingBox()
    geo.computeBoundingSphere()
    return shape
  }
  return shape
}

// A strip with finite thickness following an XY centerline.
export function ribbon(parent, material, z, thickness = 0.05, depth = 0.3, count = 40) {
  const s = gridSurface(parent, material, count, 4)
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
    [-1, -1],
  ]
  s.bend = fn => {
    const pts = Array.from({ length: count + 1 }, (_, i) => fn(i / count, i))
    let nx, ny
    s.reshape((u, v, i, j) => {
      const [x, y] = pts[i]
      if (!j) {
        const [x0, y0] = pts[i ? i - 1 : i],
          [x1, y1] = pts[i < count ? i + 1 : i]
        const w = thickness / 2 / Math.max(1e-10, hypot(x1 - x0, y1 - y0))
        nx = (y0 - y1) * w
        ny = (x1 - x0) * w
      }
      const [a, b] = corners[j]
      return [x + nx * a, y + ny * a, z + (b * depth) / 2]
    })
    return s
  }
  return s
}
// Flexible profile about the vertical axis; the profile returns [radius,height].
export function membrane(g, m, rows = 18, sides = 48, opening = TAU) {
  const shape = gridSurface(g, m, rows, sides)
  shape.form = fn =>
    shape.reshape((s, v) => {
      const [r, y] = fn(s)
      return [r * cos(opening * v), y, r * sin(opening * v)]
    })
  return shape
}
