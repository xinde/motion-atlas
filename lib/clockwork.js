import {
  PI,
  TAU,
  cos,
  xy,
  clamp,
  smooth,
  mod,
  floor,
  path,
  hole,
  plate,
  box,
  disc,
  ring,
  group,
  bore,
  bright,
  dark,
  orange,
  iron,
  brass,
  steel,
} from './solid.js'
// A complete phase represents one full oscillation. The wheel advances by
// a half pitch at each unlock, with an optional short recoil while locked.
export function beats(t, n, recoil = 0, unlock = 0.058) {
  const v = mod(t + PI / 2, PI) - PI / 2
  const k = floor((t + PI / 2) / PI)
  const a = clamp((v - PI / 2 + unlock) / (2 * unlock), 0, 1)
  const b = clamp((v + PI / 2 + unlock) / (2 * unlock), 0, 1)
  return ((k + smooth(a) + smooth(b) - 1 + recoil * (0.5 - 0.5 * cos(2 * v))) * PI) / n
}
export function escapeWheel(g, x, y, z, n, R, material = iron, type = 'point', depth = 0.233) {
  const p = group(g, x, y, z),
    step = TAU / n
  const r = R - (type === 'stud' ? 0.311 : 0.298)
  const pts = []
  for (let i = 0; i < n; i++) {
    const a = i * step
    if (type === 'stud') {
      disc(p, brass, ...xy(0, 0, R - 0.055, a), depth * 0.5 + 0.183, 0.061, 0.372, 20)
    } else {
      for (const [u, q] of [
        [-0.5, r],
        [-0.267, r],
        [-0.053, R - 0.035],
        [0.038, R],
        [0.067, r],
      ])
        pts.push(xy(0, 0, q, a + u * step))
    }
  }
  if (pts.length) {
    const s = path(pts)
    hole(s, 0, 0, r - 0.202)
    plate(p, material, s, 0, 0, 0, depth, 0)
  } else ring(p, material, 0, 0, 0, r + 0.345, r - 0.202, depth, 0.01)
  ring(p, dark, 0, 0, 0, 0.316, bore, depth + 0.139)
  for (let j = 0; j < 4; j++) {
    const a = (PI * j) / 2
    const q = group(p)
    q.rotation.z = a
    box(q, material, (r + 0.099) / 2, 0, 0, r - 0.353, 0.161, depth * 0.807, 0.05)
  }
  disc(p, orange, r - 0.062, 0, 0.5 * depth + 0.013, 0.065, 0.031, 22)
  return p
}
export function suspension(g, x, y, z, length, m = steel) {
  const p = group(g, x, y, z)
  ring(p, dark, 0, 0, 0, 0.241, bore, 0.137, 0.012)
  box(p, m, 0, -length / 2 - 0.067, 0, 0.121, length - 0.212, 0.083, 0.024)
  disc(p, brass, 0, -length, 0, 0.346, 0.171)
  disc(p, bright, 0, -length, 0.09, 0.231, 0.039)
  return p
}
