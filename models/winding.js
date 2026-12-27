import {
  T,
  PI,
  TAU,
  cos,
  sin,
  sqrt,
  atan2,
  hypot,
  abs,
  model,
  range,
  pick,
  round,
  bench,
  post,
  pin,
  bore,
  pulley,
  ring,
  disc,
  box,
  group,
  rodY,
  strut,
  tag,
  steel,
  dark,
  bright,
  iron,
  brass,
  orange,
  paint,
  rope,
} from '../lib/solid.js'
import { cord, band, routing } from '../lib/bands.js'
import { sheave, load, lineCord, bowCord } from '../lib/hoist.js'
import { gearbox, lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'

const windlass = model(
  [129, 352],
  '滑轮',
  '差动绞盘',
  '同轴卷绕 → 缓慢提升',
  '同轴的两只卷筒一收一放。只有收放长度之差会用来提起下方动滑轮。',
  '大筒每圈多收的绳长等于两个圆周长之差，重物两侧各分担一半。半径差越小，提升越慢。仔细看，动滑轮虽然升得慢，却转得很快。这里示意单层收放绳。',
  [
    range('大筒半径', 0.649, 0.934, 0.005, 0.799),
    range('半径差', 0.054, 0.304, 0.005, 0.189),
    pick('悬挂形式', ['单吊轮', '三角支架']),
  ],
  (g, [R, d, k]) => {
    const r = R - d,
      y = 1.892,
      h = -3.611,
      q = 0.806,
      L = hypot(2 * q, d) / 2,
      z = (R + r) / 2 + 0.041
    bench(g, h, 6.454, 3.786)
    const axis = lateral(g)
    for (const x of [-2.521, 2.521]) bearing(g, x, y, h)
    pin(axis, 0, y, -2.869, 2.985)
    const spool = group(axis, 0, y)
    const lines = [lineCord(g), lineCord(g)]
    for (const i of [-1, 1]) {
      const radius = i === -1 ? R : r
      pulley(spool, 0, 0, i * q, radius, i < 0 ? orange : iron, 1.434, 0)
      for (const s of [-1, 1]) ring(spool, dark, 0, 0, i * q + s * 0.693, radius + 0.093, bore, 0.107)
      for (let k = 0; k < 5; k++)
        ring(spool, rope, 0, 0, i * q + i * (k + 1) * 0.093, radius + 0.074, radius + 0.001, 0.071, 0.022)
    }
    const p = group(g, 0, 0, z)
    p.rotation.y = atan2(d, 2 * q)
    const wheel = sheave(p, 0, 0, 0, L, steel, 0.318)
    pin(p, 0, 0, -0.334, 0.364)
    bowCord(p, 0, 0, 0, L, false)
    rodY(p, iron, 0, -0.61, 0.305, 0.046, 1.254)
    load(p, 0, -1.149, 0.303, 1.027, 0.587)
    if (k)
      for (const i of [-1, 1]) {
        strut(p, steel, [0, 0.077, 0.322], [i * 0.754, -1.118, 0.322], 0.052)
        box(p, brass, 0, -1.111, 0.334, 1.73, 0.116, 0.136)
      }
    return {
      move(t) {
        const u = PI * sin(t)
        spool.rotation.z = u
        p.position.y = -0.967 - (u * d) / 2
        wheel.rotation.z = (u * (R + r)) / (2 * L)
        for (let j = 0; j < 2; j++) {
          const x = j ? q : -q,
            w = (j ? r : R) + 0.041
          lines[j].join([x, p.position.y, w], [x, y, w])
        }
      },
      labels: [tag('大卷筒', spool, 0, R, -q, -1), tag('动滑轮', p, 0, 0, 0.427)],
      metric: '每圈提升 ' + round(d * PI, 3),
    }
  },
  {
    keywords: '中国绞盘 差动卷筒 省力',
    aliases: { 129: '差动绞盘', 352: '支架式差动绞盘' },
    presets: { 352: [0.804, 0.214, 1] },
  }
)

const fiddle = model(
  [124, 134],
  '带传动',
  '绕绳卷筒',
  '绳索平移 ⇄ 轴转动',
  '绳索在卷筒上绕一周。可以拉弓让钻轴正反转，也可以转动卷筒牵引绳索。',
  '图 124 为弓钻，图 134 将输入和输出互换。侧面可以看到绳子进出卷筒时分处两个高度，避免绳股在交会处摩擦。按不打滑条件，绕绳长度除以有效半径就是转角。',
  [
    pick('输入', ['移动弓架', '转动卷筒']),
    range('鼓轮半径', 0.263, 0.787, 0.001, 0.469),
    range('半行程', 0.67, 1.751, 0.001, 1.203),
  ],
  (g, [k, r, s]) => {
    const h = -2.427,
      R = r + 0.043
    bench(g, h, 7.025, 3.469)
    const axis = k ? group(g) : gearbox(g)
    if (k) post(g, 0, 0, h, -1.109, 0.543)
    else {
      box(g, dark, -2.677, 0.149, -0.516, 0.328, 5.151, 0.236)
      box(g, iron, -1.327, 2.619, -0.269, 3.036, 0.249, 0.753)
      ring(axis, dark, 0, 0, 2.322, 0.298, 0.121, 0.394)
    }
    const drum = pulley(axis, 0, 0, 0, r, orange, 0.704, 0)
    if (!k) {
      disc(drum, bright, 0, 0, 0, 0.109, 4.364)
      disc(drum, dark, 0, 0, -1.784, 0.193, 0.346)
      const tip = new T.Mesh(new T.ConeGeometry(0.189, 0.414, 26), iron)
      tip.rotation.x = -PI / 2
      tip.position.z = -2.149
      drum.add(tip)
    }
    const carrier = group(axis),
      c = cord(axis, rope, 0.036, 172)
    const a = 3.082
    if (!k) {
      const bow = cord(carrier, dark, 0.089, 92)
      bow.setPath(f => [a * (2 * f - 1), -R - 1.55 * sin(PI * f) ** 0.67, 0.259 * (2 * f - 1)])
    } else {
      for (const i of [-1, 1]) box(carrier, brass, a * i, -R, i * 0.259, 0.227, 0.277, 0.267)
    }
    return {
      move(t) {
        const u = s * sin(t)
        carrier.position.x = u
        drum.rotation.z = u / R
        c.setPath(f =>
          f < 0.25
            ? [(-a + u + 0.128) * (1 - 4 * f), -R, -0.259]
            : f > 0.75
              ? [(a + u - 0.128) * (4 * f - 3), -R, 0.259]
              : [R * sin(TAU * (2 * f - 0.5)), -R * cos(TAU * (2 * f - 0.5)), (2 * f - 1) * 0.518]
        )
      },
      labels: [tag('卷筒', drum, 0, 0, 0.457, -1), tag(k ? '绳端' : '弓架', carrier, a, -R, 0.259)],
      metric: '单程转动 ' + round((2 * s) / (R * TAU)) + ' 圈',
    }
  },
  { aliases: { 124: '弓钻', 134: '绕绳卷筒' }, presets: { 134: [1, 0.746, 1.279] } }
)

const saw = model(
  141,
  '带传动',
  '环形带锯',
  '连续旋转 → 连续直线运动',
  '两只带轮带动一条闭合钢带，直线段始终朝同一个方向经过工作区。',
  '观察锯带上的铜色接头。带轮等大时角速度相同，带速由带轮半径与转速共同决定。工作台在锯带处留有通过间隙。',
  [range('带轮半径', 0.584, 1.049, 0.005, 0.794), range('轴间距', 2.342, 3.764, 0.002, 2.998)],
  (g, [r, D]) => {
    const h = -D / 2 - r - 0.495,
      x = 0.332
    bench(g, h, 5.122, 3.474)
    const rolls = [-1, 1].map(i => {
      post(g, x, (i * D) / 2, h, -1.086, 0.441)
      return pulley(g, x, (i * D) / 2, 0, r, i < 0 ? orange : iron, 0.642, 5)
    })
    const way = [
      [x, -D / 2, r],
      [x, D / 2, r],
    ]
    band(g, way, 0, 0.325, 0.059, null, steel)
    const track = routing(way.map(([x, y, R]) => [x, y, R + 0.108]))
    const mark = group(g)
    box(mark, brass, 0, 0, 0, 0.073, 0.135, 0.346, 0.01)
    box(g, paint, -1.745, h / 2, 0, 0.311, -h, 0.464)
    box(g, dark, -1.264, -0.01, -0.614, 2.494, 0.138, 0.817)
    box(g, iron, -1.264, -0.01, 0.6, 2.494, 0.138, 0.778)
    box(g, iron, -1.694, -0.01, 0, 0.816, 0.138, 0.671)
    return {
      move(t) {
        rolls.forEach(o => (o.rotation.z = t))
        const a = track.point(r * t),
          b = track.point(r * t + 0.02)
        mark.position.set(...a, 0)
        mark.rotation.z = atan2(b[1] - a[1], b[0] - a[0]) - PI / 2
      },
      labels: [tag('主动轮', rolls[0], 0, 0, 0.568, 1, 1), tag('锯带', g, x - r, 0.742, 0.158, -1)],
      metric: '每圈送带 ' + round(TAU * (r + 0.035), 2),
    }
  }
)
const drill = model(
  359,
  '带传动',
  '泵式手钻',
  '横杆起落 → 飞轮正反转',
  '按下横杆，两股绳展开，钻杆快速转动。靠飞轮的惯性反向绕绳，横杆便再度上升。',
  '每次横杆经过最低点时，两股绳接近伸直，随后改向缠绕。模型由绳长计算横杆高度，缠绕角按给定周期变化，未模拟手力与飞轮惯量。',
  [range('横杆半长', 1.371, 1.996, 0.005, 1.821), range('缠绕圈数', 1, 2, 1, 1, ' 圈')],
  (g, [x, n]) => {
    const h = -3.317
    bench(g, h, 4.954, 3.017)
    const axis = gearbox(g),
      shaft = group(axis)
    disc(shaft, steel, 0, 0, 0, 0.116, 5.743)
    pulley(shaft, 0, 0, -2.434, 1.108, iron, 0.321, 6, 0.119)
    disc(shaft, brass, 0, 0, 2.675, 0.234, 0.239)
    const bit = new T.Mesh(new T.ConeGeometry(0.157, 0.417, 26), dark)
    bit.rotation.x = -PI / 2
    bit.position.z = -3.063
    shaft.add(bit)
    const handle = group(g)
    for (const i of [-1, 1]) box(handle, orange, i * (x / 2 + 0.122), 0, 0, x - 0.127, 0.233, 0.385)
    ring(handle, dark, 0, 0, 0, 0.254, 0.134, 0.287, 0.015).rotation.x = PI / 2
    const cords = [-1, 1].map(() => cord(g, rope, 0.024, 156))
    return {
      move(t) {
        const u = n * TAU * sin(t),
          rad = 0.146,
          L = hypot(3.4, x),
          length = rad * abs(u),
          y = 2.66 - sqrt((L - length) ** 2 - (x - rad) ** 2)
        handle.position.y = y
        shaft.rotation.z = u
        cords.forEach((c, i) => {
          const side = i ? 1 : -1
          c.setPath(v => {
            if (v < 0.5)
              return [side * rad * cos(u * (1 - 2 * v)), 2.517 - 0.402 * v, -side * rad * sin(u * (1 - 2 * v))]
            return [side * (rad + (x - rad) * (2 * v - 1)), 2.316 + (y + 0.159 - 2.316) * (2 * v - 1), 0]
          })
        })
      },
      labels: [tag('横杆', handle, -x * 0.691, 0, 0.206, -1), tag('飞轮', shaft, 0.782, 0, -2.253, 1, 1)],
      metric: '转角范围 ±' + n + ' 圈',
    }
  }
)
export default [windlass, fiddle, saw, drill]
