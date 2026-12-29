import {
  PI,
  TAU,
  deg,
  sin,
  cos,
  asin,
  mod,
  round,
  tag,
  range,
  pick,
  model,
  group,
  bench,
  post,
  pin,
  pulley,
  rodX,
  slotted,
  place,
  box,
  sector,
  orange,
  dark,
  bright,
  brass,
  iron,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'
import { lateral } from '../lib/bevel.js'

export default model({
  refs: [54, 371],
  cat: '齿轮',
  facets: { motion: ['旋转 → 摆动'], purpose: ['换向', '往复驱动'], scene: ['机床', '工业传动'] },
  title: '双面换向星轮',
  type: '连续旋转 → 往复旋转',
  desc: '横轴小齿轮在轮盘两侧交替啮合。到达开口处，它绕过末端销齿，从正面转到背面。',
  detail:
    '切换俯视图观察小轮的滑移方向。正面与背面的切向运动相反，所以小齿轮不必反转，大轮仍能往返。本例将轮缘两面共用的牙齿表示成径向销列，一周期展示一次完整往复。',
  english: {
    title: 'Double-faced star wheel',
    summary:
      'The pinion on the horizontal shaft drives alternate faces of the wheel, rounding the end pin at the gap.',
    detail:
      'Watch the pinion slide in top view. Contact on opposite faces reverses the tangential drive, so the large wheel reverses while the pinion keeps turning the same way. Radial pins represent teeth shared by both faces. Each cycle shows a complete round trip.',
    aliases: { 54: 'Reversing star wheel', 371: 'Open reversing wheel' },
  },
  controls: [range('工作齿距', 17, 28, 1, 24, ' 齿'), pick('轮缘结构', ['封边', '开口'])],
  aliases: { 54: '换向星轮', 371: '开口双面换向轮' },
  presets: { 371: [28, 1] },
  build(g, [N, k]) {
    const R = 1.965,
      n = 10,
      M = 38,
      m = (2 * R) / M,
      r = (n * m) / 2,
      x = -0.619,
      h = -2.765
    bench(g, h, 7.046, 3.661)
    post(g, x, 0, h, -0.91, 0.253)
    const w = pulley(g, x, 0, 0, R - 0.351, iron, 0.323, 5)
    const A = (N * TAU) / M,
      L = (N * TAU) / n,
      S = 2 * L + TAU
    for (let j = 0; j <= N; j++) {
      const p = group(w)
      p.rotation.z = (-j * TAU) / M
      rodX(p, k ? bright : brass, R - 0.022, 0, 0, m * 0.334, 0.703)
    }
    if (!k) sector(w, dark, 0, 0, 0, R + 0.47, R + 0.284, -A - 0.024, 0.024, 0.174)
    const ax = lateral(g),
      seat = group(ax, 0, 0, x + R)
    const wheel = gear(seat, 0, 0, 0, n, m, orange, { d: 0.318, width: 0.168, add: 0.788, detail: false })
    pin(seat, 0, 0, -0.185, 1.458, 0.087)
    const bracket = slotted(
      ax,
      iron,
      2 * r + 0.342,
      x + R + 1.023,
      0.208,
      0.21,
      0.116,
      2 * r + 0.226,
      0.102,
      []
    )
    place(bracket, [-r - 0.171, 0])
    box(g, dark, x + R + 1.023, h / 2 - 0.075, 0, 0.247, -h - 0.149, 1.427)
    return {
      move(t) {
        const f = (mod(t) * S) / TAU
        let a, z
        if (f < L) {
          a = (f * n) / M
          z = r
        } else if (f < L + PI) {
          a = A + asin((r * sin(f - L)) / R)
          z = r * cos(f - L)
        } else if (f < 2 * L + PI) {
          a = A - ((f - L - PI) * n) / M
          z = -r
        } else {
          a = asin((r * sin(f - S)) / R)
          z = r * cos(f - S)
        }
        w.rotation.z = a
        seat.position.x = -z
        wheel.rotation.z = PI / n + (t * S) / TAU
      },
      labels: [tag('星轮', w, 0, 0, 0.34, -1), tag('滑移轴', seat, 0, 0, 1.227)],
      metric: '齿段圆心角 ' + round(A / deg) + '°',
    }
  },
})
