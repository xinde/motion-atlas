import {
  PI,
  TAU,
  cos,
  sin,
  asin,
  abs,
  hypot,
  atan2,
  xy,
  min,
  post,
  bench,
  group,
  ring,
  disc,
  box,
  tag,
  bore,
  dark,
  orange,
  brass,
  iron,
  steel,
} from '../solid.js'
import { escapeWheel, beats, suspension } from '../clockwork.js'
import { connecting } from '../linkage.js'

export function anchorFrame(g, n, L, k) {
  const R = 1.581,
    step = TAU / n,
    j = Math.round(0.18 * n),
    a = 0.5 * (j + 0.5) * step
  const H = R / cos(a),
    h = min(-2.062, H - L - 0.528),
    stud = k >= 4
  bench(g, h, 5.184, 3.854)
  post(g, 0, 0, h, -1.061, stud ? 0.542 : 0.246)
  post(g, 0, H, h, -1.58, 1.468)
  const wheel = escapeWheel(g, 0, 0, 0, n, R, iron, stud ? 'stud' : 'point')
  if (k === 4)
    for (let i = 0; i < n; i++) disc(wheel, brass, ...xy(0, 0, R - 0.055, i * step), -0.299, 0.061, 0.372, 20)
  if (k === 5) ring(wheel, dark, 0, 0, 0.166, R + 0.017, R - 0.143, 0.087, 0.011)
  const z = stud ? 0.788 : 0.451
  const fork = group(g, 0, H, z)
  ring(fork, dark, 0, 0, 0, 0.231, bore, 0.176)
  const sway = suspension(g, 0, H, 1.29, L)
  const phi = asin(0.191 / (H * sin(a)))
  const ends = []
  for (const s of [-1, 1]) {
    const x = s * (R + 0.049) * sin(a),
      y = (R + 0.049) * cos(a) - H,
      len = hypot(x, y)
    const link = connecting(fork, k === 2 ? brass : orange, len, k === 4 && s === 1 ? -2 * z : 0, 0.166, {
      holes: [[0, 0, bore]],
      flat: true,
    })
    link.rotation.z = atan2(y, x)
    const C = k === 4 && s === 1 ? -z : z,
      tail = k === 4 && s === 1 ? -0.303 : stud ? 0.388 : 0.03
    const tip = disc(fork, steel, x, y, (C + tail) / 2 - z, 0.052, abs(C - tail) + 0.136, 26)
    ends.push(tip)
  }
  if (k === 1 || k === 0) box(fork, orange, 0, -0.297, 0, 0.94, 0.191, 0.161)
  if (k === 3) box(fork, iron, 0, 0.372, 0, 0.169, 0.534, 0.162)
  return {
    move(t) {
      fork.rotation.z = sway.rotation.z = phi * cos(t)
      wheel.rotation.z = PI / 2 + a - step / 2 + beats(t, n, k === 0 ? 0.111 : 0)
    },
    labels: [
      tag('擒纵叉', fork, 0.138, 0.031, 0.156),
      tag(stud ? '销钉轮' : '擒纵轮', wheel, -0.742, -0.661, 0.151, -1, 1),
    ],
    metric: '一个摆动周期前进 1 齿',
  }
}
