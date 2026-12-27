import { T, PI, mat, group, mesh, box, disc, bolt, pin, bench, dark, orange, brass } from './solid.js'
const paper = mat(0xe1e4e3, 0.136, 0.655),
  lead = mat(0x153145, 0.28, 0.5)
const gridColor = new T.LineBasicMaterial({ color: 0x899399, opacity: 0.39, transparent: true })
export const ink = mat(0x0d7887, 0.21, 0.49)
export function board(g, w = 6.62, h = 4.92) {
  bench(g, -h / 2 - 0.116, w + 0.261, 2.423)
  const a = group(g)
  box(a, dark, 0, 0, -0.263, w + 0.162, h + 0.235, 0.275, 0.087)
  box(a, paper, 0, 0, -0.069, w, h, 0.137, 0.066)
  for (const x of [-1, 1])
    for (const y of [-1, 1]) bolt(a, x * (w / 2 - 0.214), y * (h / 2 - 0.216), 0.016, 0.075)
  const pts = []
  for (let x = 0.5 - Math.round(w) * 0.5; x < w * 0.5 - 0.17; x += 0.5)
    pts.push(x, -h / 2 + 0.141, 0.002, x, h / 2 - 0.141, 0.002)
  for (let y = 0.5 - Math.round(h) * 0.5; y < h * 0.5 - 0.17; y += 0.5)
    pts.push(-w / 2 + 0.141, y, 0.002, w / 2 - 0.141, y, 0.002)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  a.add(new T.LineSegments(geo, gridColor))
  return a
}
export function trace(g, fn, z = 0.021, m = ink, t = 0.018, n = 128, loop = false) {
  const curve = new T.CatmullRomCurve3(
    Array.from({ length: n + (loop ? 0 : 1) }, (_, i) => new T.Vector3(...fn(i / n), z)),
    loop
  )
  const path = mesh(g, new T.TubeGeometry(curve, 2 * n, t, 8, loop), m)
  path.userData.visual = true
  path.castShadow = false
  return path
}
export function pencil(g, z = 0.689, tip = 0.039) {
  const p = group(g)
  pin(p, 0, 0, tip + 0.083, z + 0.171, 0.073, 0, brass)
  disc(p, orange, 0, 0, z + 0.234, 0.125, 0.201, 18)
  disc(p, dark, 0, 0, z + 0.351, 0.076, 0.051, 18)
  const point = new T.ConeGeometry(0.074, 0.139, 20)
  point.rotateX(-PI / 2)
  mesh(p, point, lead, 0, 0, tip + 0.069)
  return p
}
export function tickMarks(g, x, y, z, count, pitch) {
  for (let i = 0; i <= count; i++) {
    const L = i % 5 ? 0.062 : 0.114
    box(g, dark, x + pitch * i, y - L / 2, z, 0.011, L, 0.011, 0)
  }
}
