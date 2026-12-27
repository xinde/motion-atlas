import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const PI = Math.PI,
  TAU = PI * 2,
  { sin, cos, sqrt, atan2 } = Math
const metal = (color, metalness = 0.78, roughness = 0.32) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })
export const steel = metal(0xbcc5ce),
  bright = metal(0xd3dae1, 0.929, 0.198),
  dark = metal(0x404957, 0.71, 0.33),
  iron = metal(0x717b86),
  black = metal(0x1d242c, 0.55, 0.38),
  orange = metal(0xff6305, 0.3, 0.289),
  brass = metal(0xe9a253, 0.65, 0.28),
  paint = metal(0x303943, 0.38, 0.42)

export function put(g, o, x = 0, y = 0, z = 0) {
  g.add(o)
  o.position.set(x, y, z)
  return o
}
export const group = (g, ...xyz) => put(g, new T.Group(), ...xyz)
function mesh(g, geometry, m, ...xyz) {
  if (!m?.isMaterial) throw Error('零件未指定材质')
  const obj = new T.Mesh(geometry, m)
  obj.castShadow = obj.receiveShadow = true
  return put(g, obj, ...xyz)
}
export const box = (g, m, x, y, z, w, h, d, b = 0.04) =>
  mesh(g, b ? new RoundedBoxGeometry(w, h, d, 2, b) : new T.BoxGeometry(w, h, d), m, x, y, z)
export function disc(g, m, x, y, z, r, d, n = 64) {
  const geo = new T.CylinderGeometry(r, r, d, n)
  geo.rotateX(PI / 2)
  return mesh(g, geo, m, x, y, z)
}
export function shaft(g, m, x, y, z, r, d, axis = 'x') {
  const obj = disc(g, m, x, y, z, r, d, 36)
  if (axis === 'x') obj.rotation.y = PI / 2
  if (axis === 'y') obj.rotation.x = PI / 2
  return obj
}
export function hole(shape, x, y, r) {
  const path = new T.Path()
  path.absarc(x, y, r, 0, TAU, true)
  shape.holes.push(path)
}
export function plate(g, m, shape, x, y, z, d, b = 0.022) {
  const geo = new T.ExtrudeGeometry(shape, {
    depth: d - 2 * b,
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 3,
    curveSegments: 28,
  })
  geo.translate(0, 0, b - d / 2)
  return mesh(g, geo, m, x, y, z)
}
export function ring(g, m, x, y, z, r, inner, d, b = 0.018) {
  if (!(r > inner && inner > 0 && d > 0)) throw Error('无效环形尺寸 ' + [r, inner, d])
  b = Math.min(b, (r - inner) * 0.32, d * 0.41)
  const s = new T.Shape()
  s.absarc(0, 0, r - b, 0, TAU)
  hole(s, 0, 0, inner + b)
  return plate(g, m, s, x, y, z, d, b)
}
export function bolt(g, x, y, z, r = 0.12, top = false) {
  const p = group(g, x, y, z)
  if (top) p.rotation.x = -PI / 2
  disc(p, black, 0, 0, 0, r * 1.18, r * 0.28, 32)
  disc(p, bright, 0, 0, 0.22 * r, r, r * 0.42, 32)
  disc(p, black, 0, 0, 0.44 * r, r * 0.49, 0.012, 6)
  return p
}
export function slot(s, len, r) {
  s.absarc(0, 0, r, PI / 2, PI * 1.5)
  s.absarc(len, 0, r, -PI / 2, PI / 2)
  s.closePath()
  return s
}
export function link(p, x, y, X, Y) {
  p.position.x = x
  p.position.y = y
  p.rotation.z = atan2(Y - y, X - x)
}
export function base(g, w, floor = -2.12, x = 0, depth = 2.8) {
  const p = group(g, x, floor, 0)
  box(p, black, 0, -0.33, 0, w - 0.22, 0.18, depth - 0.18, 0.08)
  box(p, iron, 0, -0.22, 0, w - 0.06, 0.05, depth - 0.06, 0.024)
  box(p, paint, 0, -0.11, 0, w, 0.22, depth, 0.06)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) bolt(p, i * (w / 2 - 0.29), 0, j * (depth / 2 - 0.28), 0.106, true)
  return p
}
