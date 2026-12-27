import {
  PI,
  cos,
  sin,
  group,
  bench,
  pulley,
  ring,
  box,
  rodY,
  strut,
  bolt,
  dark,
  iron,
  paint,
  brass,
  bore,
  orange,
  steel,
  rope,
} from './solid.js'
import { cord } from './bands.js'
export function gantry(g, w, h = 3, b = -3, d = 3.5, z = -1.23) {
  bench(g, b, w + 0.76, d)
  for (const x of [-1, 1]) {
    box(g, paint, (x * w) / 2, (h + b) / 2, z, 0.219, h - b, 0.353)
    box(g, dark, (x * w) / 2, b + 0.104, z, 0.451, 0.208, 0.597)
    bolt(g, (x * w) / 2, h, z + 0.19, 0.081)
  }
  box(g, iron, 0, h, z, w + 0.319, 0.252, 0.39)
}
export function hanger(g, x, h, z, back = -1.23) {
  box(g, iron, x, h, (z + back) / 2, 0.208, 0.191, z - back + 0.217)
  rodY(g, brass, x, h - 0.102, z, 0.092, 0.181)
}
export function load(g, x, y, z, w = 0.966, h = 0.622) {
  const body = group(g, x, y, z)
  box(body, dark, 0, -h / 2, 0, w, h, 0.485, 0.046)
  box(body, orange, 0, -h * 0.5, 0, w + 0.013, 0.132, 0.496, 0.022)
  box(body, iron, 0, -0.064, 0, w + 0.04, 0.105, 0.521)
  return body
}
export function sheave(g, x, y, z, r, m = iron, d = 0.233) {
  const p = pulley(g, x, y, z, r - 0.042, m, d, r > 0.49 ? 5 : 0, bore, false)
  for (const s of [-1, 1]) ring(p, steel, 0, 0, s * (d / 2 + 0.016), r + 0.004, r * 0.797, 0.031, 0.005)
  return p
}
export function hand(g) {
  const c = group(g)
  rodY(c, orange, 0, -0.123, 0, 0.083, 0.251)
  rodY(c, dark, 0, -0.222, 0, 0.139, 0.081)
  return c
}
export function lineCord(g, r = 0.032, m = rope) {
  const s = strut(g, m, [0, 0, 0], [0, 1, 0], r, 12)
  const join = s.join
  s.join = (a, b) => {
    const dy = Math.sign(b[1] - a[1])
    return join([a[0], a[1] + dy * 0.006, a[2]], [b[0], b[1] - dy * 0.006, b[2]])
  }
  return s
}
export function bowCord(g, x, y, z, r, up = true) {
  const o = cord(g, rope, 0.032, 44)
  o.setPath(t => [r * cos(t * PI), r * sin(t * PI) * (up ? 1 : -1), 0])
  o.position.set(x, y, z)
  return o
}
export function hook(g, x, y, z, m = iron) {
  const a = group(g, x, y, z)
  box(a, m, 0, -0.149, 0, 0.175, 0.299, 0.156)
  ring(a, dark, 0, 0, 0, 0.137, 0.074, 0.154, 0.007)
  return a
}
