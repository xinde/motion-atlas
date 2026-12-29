import {
  PI,
  TAU,
  mod,
  abs,
  floor,
  clamp,
  range,
  model,
  bench,
  post,
  disc,
  sector,
  tag,
  round,
  orange,
  iron,
  brass,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'

export default model({
  refs: [211],
  cat: '间歇',
  facets: { motion: ['旋转 → 间歇'], purpose: ['分度'], scene: ['自动化', '机床'], also: ['齿轮'] },
  title: '扇齿整周分度',
  type: '输入一圈 → 间歇一圈',
  desc: '主动轮只保留一段齿，经过小轮时让它快速转过一整圈，接着进入停歇。',
  detail:
    '改变小轮齿数，比较啮合时长和瞬时速比。交接端留出两侧退齿余量，模型按理想分度角定位，省略附加导钩和锁止曲面。',
  english: {
    title: 'Full-turn indexer',
    summary:
      'Only one sector of the driver carries teeth. As it passes the pinion, the pinion makes one quick turn and pauses.',
    detail:
      'Change the pinion tooth count to compare the time in mesh and the instantaneous speed ratio. Clearance at both ends eases the handoff. The model uses the ideal indexing angle and omits the auxiliary guide hook and locking surfaces.',
  },
  controls: [range('小轮齿数', 12, 22, 2, 16, ' 齿'), range('大轮分度齿数', 30, 44, 2, 36, ' 齿')],
  angle: 327,
  build(g, [n, N]) {
    const m = 3.792 / N,
      r = (m * n) / 2,
      R = (m * N) / 2,
      h = -2.263
    bench(g, h, 7.861, 3.024)
    for (const x of [-R, r]) post(g, x, 0, h, -0.881, 0.547)
    const large = gear(g, r, 0, 0, N, m, orange, { cut: i => abs(i - N / 2) < n / 2 - 1.72 })
    const small = gear(g, -R, 0, 0, n, m, iron)
    sector(
      large,
      brass,
      0,
      0,
      0.291,
      R - 0.176,
      R - 0.313,
      PI + (n * PI) / N,
      3 * PI - (n * PI) / N,
      0.137,
      0.006
    )
    disc(small, orange, r * 0.509, 0, 0.31, 0.087, 0.172)
    return {
      move(t) {
        const phi = mod(t + PI) - PI,
          j = floor((t + PI) / TAU)
        large.rotation.z = t
        small.rotation.z = PI / n - TAU * j - clamp((phi * N) / n, -PI, PI)
      },
      labels: [tag('缺齿轮', large, 0, 0, 0.633), tag('分度轮', small, 0, 0, 0.622, -1)],
      metric: '停歇 ' + round(100 * (1 - n / N), 1) + '%',
    }
  },
})
