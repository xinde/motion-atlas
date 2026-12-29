import { range, T, PI, TAU, cos, sin, ceil, max, mesh, group, disc, ring, iron } from './solid.js'
// Sweep a closed trapezoid around the axis. Four vertices per station, with
// separate cap faces at both ends. Also used for planar scrolls.
export function sweep(g, m, fn, resolution) {
  const positions = [],
    indices = []
  for (let i = 0; i <= resolution; i++) {
    const pts = fn(i / resolution),
      L = pts.length
    for (const p of pts) positions.push(...p)
    if (i)
      for (let j = 0; j < L; j++) {
        const n = (j + 1) % L,
          x = i * L + j,
          y = i * L + n
        indices.push(x - L, y - L, x, x, y - L, y)
      }
    if (!i || i === resolution)
      for (let j = 1; j < L - 1; j++) {
        const k = i * L
        if (!i) indices.push(k, k + j + 1, k + j)
        else indices.push(k, k + j, k + j + 1)
      }
  }
  // Mirroring the handedness also reverses the triangle winding. Compute
  // signed volume once so a left-handed solid still has outward normals.
  const a = new T.Vector3(),
    b = a.clone(),
    c = a.clone()
  let volume = 0
  for (let j = 0; j < indices.length; j += 3) {
    a.fromArray(positions, indices[j] * 3)
    b.fromArray(positions, indices[j + 1] * 3)
    c.fromArray(positions, indices[j + 2] * 3)
    volume += a.cross(b).dot(c)
  }
  if (volume < 0)
    for (let j = 0; j < indices.length; j += 3) {
      const tmp = indices[j]
      indices[j] = indices[j + 2]
      indices[j + 2] = tmp
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return mesh(g, geo, m)
}
export function screw(
  g,
  m,
  x,
  y,
  z,
  r,
  R,
  pitch,
  length,
  { starts = 1, h = 0, root = iron, phase = 0, hand = 1, width = 0.277, top = 0.104 } = {}
) {
  const a = group(g, x, y, z)
  if (h) ring(a, root, 0, 0, 0, r, h, length, 0.008)
  else disc(a, root, 0, 0, 0, r, length, 56)
  const run = length - pitch * width * 2
  for (let i = 0; i < starts; i++)
    sweep(
      a,
      m,
      t => {
        const f = (t - 0.5) * run
        const u = phase + (i * TAU) / starts + (hand * TAU * f) / (pitch * starts)
        return [
          [r - 0.004, -width],
          [R, -top],
          [R, top],
          [r - 0.004, width],
        ]
          .reverse()
          .map(([r, v]) => [r * cos(u), r * sin(u), f + v * pitch])
      },
      ceil((run / (pitch * starts)) * 47)
    )
  return a
}
export function scroll(g, m, z, r1, r2, pitch, h, width = 0.11) {
  return sweep(
    g,
    m,
    t => {
      const r = r1 + (r2 - r1) * t,
        u = (TAU * (r - r1)) / pitch
      return [
        [-width, 0],
        [-width, h],
        [width, h],
        [width, 0],
      ].map(([a, b]) => [(r + a) * cos(u), (r + a) * sin(u), z + b])
    },
    ceil(((r2 - r1) / pitch) * 92)
  )
}

// Matching half-pitch female thread. An allowance at the crest, root and
// both flanks keeps the nut free to move on the sampled helix.
export function nut(
  g,
  m,
  x,
  y,
  z,
  r,
  R,
  p,
  length,
  { sides = 6, phase = 0, hand = 1, outer = R + 0.213 } = {}
) {
  const a = group(g, x, y, z)
  const s = new T.Shape()
  for (let i = 0; i < sides; i++) {
    const phi = (TAU * i) / sides
    if (i) s.lineTo(outer * cos(phi), outer * sin(phi))
    else s.moveTo(outer, 0)
  }
  s.closePath()
  const h = new T.Path()
  h.absarc(0, 0, R + 0.028, 0, TAU, true)
  s.holes.push(h)
  const geo = new T.ExtrudeGeometry(s, {
    depth: length - 0.036,
    bevelEnabled: true,
    bevelSize: 0.018,
    bevelThickness: 0.018,
    bevelSegments: 2,
    curveSegments: 14,
  })
  geo.translate(0, 0, -length / 2 + 0.018)
  mesh(a, geo, m)
  const run = length - p * 0.51
  sweep(
    a,
    m,
    u => {
      const f = (u - 0.5) * run,
        t = phase + PI + (hand * TAU * f) / p
      return [
        [R + 0.016, -0.257],
        [r + 0.013, -0.099],
        [r + 0.013, 0.099],
        [R + 0.016, 0.257],
      ].map(([v, w]) => [v * cos(t), v * sin(t), f + w * p])
    },
    max(42, ceil((run / p) * 44))
  )
  return a
}

export const pitch = range('螺距', 0.235, 0.58, 0.005, 0.38)
