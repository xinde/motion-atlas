import {
  PI,
  TAU,
  mod,
  min,
  max,
  abs,
  sin,
  cos,
  asin,
  sqrt,
  xy,
  group,
  plate,
  hole,
  ring,
  disc,
  box,
  orange,
  iron,
  brass,
  dark,
  bore,
  path,
} from './solid.js'

// The face at zero points into the preceding gap. A positive-moving
// pawl drives counterclockwise. Reverse by mirroring the whole subassembly.
export function ratchet(g, x, y, z, R, n, m = iron, d = 0.304, h = bore) {
  const w = group(g, x, y, z),
    pitch = TAU / n
  const height = min(0.247, (3.27 * R) / n, R * 0.289)
  const pts = []
  for (let i = 0; i < n; i++)
    for (let j = 0; j <= 9; j++) pts.push(xy(0, 0, R - (height * j) / 9, pitch * (i + j / 9)))
  const s = path(pts)
  if (h) hole(s, 0, 0, h)
  if (R > 1)
    for (let i = 0; i < 6; i++) hole(s, cos((i * PI) / 3) * R * 0.521, sin((i * PI) / 3) * R * 0.521, 0.159 * R)
  plate(w, m, s, 0, 0, 0, d, 0)
  if (h && R * 0.31 > h + 0.026) ring(w, dark, 0, 0, d / 2 + 0.029, R * 0.31, h, 0.058, 0.007)
  disc(
    w,
    m === orange ? dark : orange,
    R * 0.47 * cos(PI / 6),
    R * 0.47 * sin(PI / 6),
    d * 0.5 + 0.01,
    0.048,
    0.019,
    16
  )
  w.rim = { R, n, height, pitch, d }
  return w
}
// Radial spring-loaded follower with rounded nose. Sample the neighbouring
// tooth to find the free radius before placing the spring pin.
export function ratchetPawl(g, wheel, offset = 0, m = orange, r = 0.041) {
  const { R, height, pitch, d } = wheel.rim
  const p = group(g, wheel.position.x, wheel.position.y, wheel.position.z)
  const v = group(p),
    outer = R + 0.126
  box(v, m, 0.178, 0, 0, 0.351, r * 1.84, d * 0.752, 0.018)
  disc(v, brass, 0, 0, 0, r, d * 0.913, 18)
  for (const s of [-1, 1]) box(p, dark, outer + 0.049, s * (r + 0.054), 0, 0.226, 0.084, d * 0.885, 0.014)
  box(p, iron, outer + 0.049, 0, d * 0.672, 0.217, 0.301, 0.083, 0.011)
  const delta = asin((r + 0.009) / (R - height))
  p.set = (drive, rotation, extra = 0) => {
    const a = drive + offset - delta
    let val = -Infinity
    for (let i = 0; i <= 18; i++) {
      const u = -delta + (2 * delta * i) / 18
      const rho = R - (height * mod(a + u - rotation, pitch)) / pitch
      const y = rho * sin(u)
      if (abs(y) <= r + 0.01) val = max(val, rho * cos(u) + sqrt((r + 0.01) ** 2 - y * y))
    }
    const next = pitch - mod(a - rotation, pitch),
      y = R * sin(next)
    if (next < delta && y <= r + 0.008) val = max(val, R * cos(next) + sqrt((r + 0.008) ** 2 - y * y))
    v.position.x = val + extra
    p.rotation.z = a
  }
  return p
}
export function stepMotion(t, n, portion = 0.45) {
  const u = mod(t) / TAU
  return ((Math.floor(t / TAU) + (u < portion ? 0.5 - 0.5 * cos((PI * u) / portion) : 1)) * TAU) / n
}
