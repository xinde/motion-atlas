import {
  PI,
  sin,
  abs,
  round,
  tag,
  group,
  model,
  range,
  bench,
  pin,
  pulley,
  ring,
  box,
  rodX,
  orange,
  iron,
  dark,
  steel,
  brass,
  belt,
} from '../lib/solid.js'
import { trio, bearing } from '../lib/transmission.js'
import { lateral, bevelAngle } from '../lib/bevel.js'
import { band } from '../lib/bands.js'

export default model({
  refs: [61, 62],
  cat: '轮系',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['运动合成', '变速'],
    scene: ['工业传动'],
    also: ['齿轮', '带传动'],
  },
  title: '差动带轮变速',
  type: '叠加转速 → 差动输出',
  desc: '一条带驱动行星架，另一条带可调节侧锥轮的转速。观察右半轴在加速和减速之间切换。',
  detail:
    '行星架转速等于两侧转速的平均值。把输入架的转速设为 1，输出就等于 2 减去左半轴的速度。图 61 采用制动带固定左端，图 62 另设一条输入带。模型展示差动档，省略空挡和直连套筒。',
  english: {
    title: 'Belt differential',
    summary:
      'One belt drives the carrier. A second can vary the speed of a side gear to speed up or slow down the right shaft.',
    detail:
      'Carrier speed is the average of the two side speeds. With the carrier at 1, the right shaft speed is 2 minus the left shaft speed. Fig. 61 holds the left side with a brake band. Fig. 62 adds an input belt. The model shows differential drive and omits the neutral and direct-drive sleeves.',
    aliases: { 61: 'Band brake differential', 62: 'Twin belt differential' },
  },
  controls: [range('左轴相对转速', -0.83, 0.83, 0.01, 0, '×'), range('带轮半径', 0.39, 0.65, 0.01, 0.52)],
  aliases: { 61: '制动带差速传动', 62: '双带差动传动' },
  presets: { 62: [0.54, 0.52] },
  build(g, [v, r]) {
    const h = -1.919,
      Y = 2.723
    bench(g, h, 7.674, 4.176)
    const { l, r: right, fork, upright } = trio(g, 16, 0.106, { carrier: true })
    const axis = lateral(g)
    for (const x of [-3.18, 3.18]) {
      bearing(g, x, 0, h)
      box(g, iron, x, Y / 2 + 0.172, 0, 0.268, Y - 0.198, 0.245)
    }
    pin(axis, 0, 0, -3.576, 3.592)
    pin(axis, 0, Y, -3.536, 3.551)
    const drum = pulley(axis, 0, 0, -2.421, r, v ? iron : dark, 0.483)
    const input = pulley(axis, 0, 0, 2.192, r, orange, 0.457)
    const cover = group(fork)
    // Two offset straps connect the pulley to the carrier without touching
    // the half-shafts. Their swept cylinder clears the bevel gears.
    for (const s of [-1, 1]) {
      rodX(cover, steel, 0.927, 0, s * 1.418, 0.06, 1.854)
      box(cover, dark, 0, 0, s * 0.774, 0.09, 0.122, 1.294)
      box(cover, orange, 1.842, 0, s * 0.834, 0.142, 0.128, 1.193)
    }
    ring(cover, iron, 1.918, 0, 0, 0.302, 0.126, 0.274, 0.009).rotation.y = PI / 2
    const out = pulley(axis, 0, 0, 2.683, 0.517, brass, 0.325, 4)
    const hi = pulley(axis, 0, Y, 2.192, r, orange, 0.436)
    band(
      axis,
      [
        [0, 0, r],
        [0, Y, r],
      ],
      2.192,
      0.274
    )
    ring(axis, iron, 0, 0, -1.624, 0.211, 0.118, 0.999, 0.01)
    if (v) {
      const R = 0.313 + abs(v) * 0.289
      var lo = pulley(axis, 0, Y, -2.421, R, steel, 0.423, 5)
      band(
        axis,
        [
          [0, 0, r],
          [0, Y, v < 0 ? -R : R],
        ],
        -2.421,
        0.161,
        0.054,
        v < 0 ? (i, u) => (i ? 1 : -1) * 0.18 * sin(PI * u) ** 2 : null
      )
    } else {
      ring(axis, belt, 0, 0, -2.421, r + 0.067, r + 0.005, 0.22, 0.008)
      box(g, dark, -2.421, -0.963, 0, 0.18, 1.816, 0.238)
    }
    return {
      move(t) {
        const q = 2 - v
        fork.rotation.x = input.rotation.z = hi.rotation.z = t
        l.rotation.z = bevelAngle(0, 16, 16, -1) - t * v
        right.rotation.z = bevelAngle(0, 16, 16) + q * t
        upright.rotation.z = t * (v - 1)
        drum.rotation.z = t * v
        out.rotation.z = t * q
        if (lo) lo.rotation.z = (t * abs(v) * r) / (0.313 + abs(v) * 0.289)
      },
      labels: [tag('左侧轮', drum, 0, 0, 0.275, -1), tag('输出轮', out, 0, 0, 0.294)],
      metric: '右轴转速 ' + round(2 - v) + '×',
    }
  },
})
