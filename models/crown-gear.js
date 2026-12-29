import {
  T,
  PI,
  TAU,
  sin,
  cos,
  asin,
  round,
  tag,
  model,
  range,
  group,
  bench,
  pin,
  bore,
  ring,
  hole,
  plate,
  box,
  rodY,
  iron,
  dark,
  steel,
  paint,
  orange,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'
import { gearbox, lateral } from '../lib/bevel.js'

export default model({
  refs: [26, 219],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['换向', '动力传递', '变速'], scene: ['工业传动', '机床'] },
  title: '冠齿轮传动',
  type: '端面啮合 → 直角旋转',
  desc: '轮齿竖立在圆盘端面，与横向的小齿轮啮合。改变轴心偏移量，观察输出转速的变化。',
  detail:
    '同心时小齿轮每转过一个齿，对应端面轮前进一个齿。图 219 让旋转轴偏离圆心，接触半径便周期变化。这里把小齿轮做成加宽的直齿，用较薄的端齿留出偏摆空间。',
  english: {
    title: 'Crown gear',
    summary:
      'Teeth on the face of a disc engage a horizontal pinion. Offset the axis and watch the output speed vary.',
    detail:
      'With a centered disc, each passing pinion tooth advances the face wheel one tooth. In Fig. 219 the axis is offset, so the contact radius varies cyclically. A wide spur pinion and narrow face teeth allow room for the offset motion.',
    aliases: { 26: 'Crown gear', 219: 'Eccentric crown gear' },
    keywords: 'face gear|speed change|perpendicular shafts',
  },
  controls: [
    range('冠轮齿数', 26, 40, 2, 34, ' 齿'),
    range('小轮齿数', 12, 18, 1, 14, ' 齿'),
    range('轴心偏移', 0, 0.19, 0.01, 0),
  ],
  presets: { 219: [34, 14, 0.17] },
  aliases: { 26: '冠齿轮传动', 219: '偏心冠齿轮' },
  keywords: '端齿轮 变速 垂直轴',
  build(g, [N, n, e]) {
    const R = 1.81,
      m = (2 * R) / N,
      r = (n * m) / 2,
      x = -0.371,
      h = -2.411
    bench(g, h, 6.732, 3.74)
    const main = gearbox(g, x, -0.346),
      wheel = group(main)
    const shape = new T.Shape()
    shape.absarc(e, 0, R + 0.147, 0, TAU)
    hole(shape, 0, 0, bore + 0.011)
    for (let i = 0; i < 6; i++) hole(shape, e + 0.968 * cos((TAU * i) / 6), 0.968 * sin((TAU * i) / 6), 0.369)
    plate(wheel, iron, shape, 0, 0, -1.44 * m - 0.119, 0.228, 0.011)
    ring(wheel, dark, e, 0, -1.44 * m - 0.01, R + 0.13, R - 0.132, 0.027, 0.006)
    for (let i = 0; i < N; i++) {
      const a = (i * TAU) / N
      const tooth = box(
        wheel,
        steel,
        e + R * cos(a),
        R * sin(a),
        -0.423 * m,
        0.178,
        PI * m * 0.215,
        1.924 * m,
        0.009
      )
      tooth.rotation.z = a
    }
    ring(wheel, iron, 0, 0, -0.127, 0.321, bore, 0.514)
    pin(main, 0, 0, h + 0.346, 0.217)
    rodY(g, paint, x, h + 0.585, 0, 0.303, 1.166)
    const axis = lateral(main)
    const pinion = gear(axis, -r, 0, R, n, m, orange, { d: 0.434 + 2 * e, window: 0, add: 0.772, width: 0.214 })
    pin(axis, -r, 0, R - 0.456 - e, R + 1.086)
    const t = x + R + 0.739,
      H = r - 0.346
    box(g, paint, t, (H + h) / 2 - 0.103, 0, 0.366, H - h - 0.206, 0.532)
    ring(g, dark, t, H, 0, 0.321, bore, 0.479).rotation.y = PI / 2
    return {
      move(u) {
        wheel.rotation.z = u
        pinion.rotation.z = PI / n + ((u + asin((e * sin(u)) / R)) * N) / n
      },
      labels: [tag('冠齿轮', wheel, -1.356, 0.932, 0.039, -1), tag('小齿轮', pinion, 0, 0, 0.401)],
      metric: e ? '接触半径周期变化' : '输出转速比 ' + round(N / n, 3),
    }
  },
})
