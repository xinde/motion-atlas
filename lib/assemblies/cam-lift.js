import {
  PI,
  TAU,
  cos,
  mod,
  T,
  sin,
  abs,
  min,
  group,
  bench,
  post,
  hole,
  plate,
  bore,
  box,
  tag,
  steel,
  iron,
  dark,
} from '../solid.js'
import { polar, cam, rockerAngle } from '../cam.js'

// Long rise and short release; the finite ramp avoids an instantaneous jump.
export function wipers(n, r, h, rise = 0.75) {
  return polar(a => {
    const f = mod((PI / 2 - a) * n) / TAU
    const u = f < rise ? f / rise : (1 - f) / (1 - rise)
    return r + h * (0.5 - 0.5 * cos(PI * u))
  }, n * 72)
}

export function liftPair(g, n, h, press) {
  const X = press ? -1.814 : 0.558,
    Y = -0.321,
    D = 2.257,
    P = [X + D, 0.731],
    H = -2.18
  bench(g, H, 8.253, 3.015)
  post(g, X, Y, H, -0.875, 0.341)
  post(g, ...P, H, -0.886, 0.276)
  const pts = wipers(n, 0.521, h, 0.869)
  const disk = cam(g, X, Y, 0, pts)
  const length = press ? 5.02 : 5.401,
    offset = press ? 2.861 : length
  const lever = group(g, ...P, 0)
  const s = new T.Shape()
  s.moveTo(-offset, -0.162)
  s.lineTo(length - offset + 0.14, -0.162)
  s.lineTo(length - offset + 0.14, 0.162)
  s.lineTo(-offset, 0.162)
  s.closePath()
  hole(s, 0, 0, bore)
  plate(lever, steel, s, 0, 0, 0, 0.481, 0)
  const solve = t => rockerAngle(pts, t, D, P[1] - Y, 0.162)
  let strike = Infinity
  // Each lobe repeats the same motion. Sample that interval densely before
  // setting the anvil height so narrow minima between lobes are included.
  for (let i = 0; i < 192; i++) {
    const a = solve((i * TAU) / (n * 192))
    strike = min(
      strike,
      P[1] + (press ? length - offset : -offset) * sin(a) - 0.725 * cos(a) - 0.244 * abs(sin(a))
    )
  }
  const x = press ? length - offset : -offset
  box(lever, dark, x, -0.19, 0, 0.484, 1.046, 0.668, 0.045)
  box(lever, iron, x, -0.65, 0, 0.493, 0.152, 0.683, 0.026)
  const q = P[0] + x
  box(g, dark, q, (H + strike) * 0.5 - 0.132, 0, 0.681, strike - H - 0.262, 0.772)
  box(g, iron, q, strike - 0.142, 0, 0.958, 0.231, 0.804, 0.032)
  return {
    move(t) {
      lever.rotation.z = solve(t)
      disk.rotation.z = t
    },
    labels: [
      tag(press ? '上刃' : '锤头', lever, x, 0.141, 0.341, press ? 1 : -1),
      tag('凸轮', disk, 0, 0, 0.427, press ? -1 : 1, 1),
    ],
    metric: '每圈 ' + n + ' 次' + (press ? '剪切' : '落锤'),
  }
}
