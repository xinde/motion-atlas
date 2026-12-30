import {
  model,
  range,
  bench,
  cos,
  deg,
  sin,
  ring,
  dark,
  iron,
  disc,
  brass,
  group,
  TAU,
  xy,
  PI,
  bright,
  orange,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 103,
  modern: true,
  cat: '支承',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['导向与支承', '平衡与补偿'],
    scene: ['机床', '机器人'],
    also: ['滚动导向'],
  },
  title: '交叉滚子轴承',
  type: '旋转 → 旋转',
  desc: '相邻滚子轴线交替正交，观察不同方向受力时的接触对。',
  detail:
    '滚子按两个互相垂直的方向交替排列。内圈转动时，保持架带动整列公转，观察不同颜色的两组滚子如何分担轴向和径向约束。内外滚道按剖面简化显示。',
  english: {
    title: 'Crossed roller bearing',
    summary: 'Alternating rollers provide two perpendicular support directions.',
    detail:
      'The cage carries both roller sets around the bearing as the inner race turns. Contrasting colors distinguish the two contact directions. Simplified races expose the roller axes.',
  },
  keywords: '接触角 滚子数量',
  angle: 36,
  controls: [range('接触角', 32, 58, 1, 45, '°'), range('滚子数量', 12, 24, 2, 18)],
  build(g, [tilt, n]) {
    bench(g, -2.452, 5.981, 3.824)
    pillar(g, 0, -2.452, -2.163, 0, 0.916, 0.715)
    const R = 1.676,
      r = 0.207
    const reach = r * (cos(tilt * deg) + sin(tilt * deg)) + 0.027
    ring(g, dark, 0, 0, 0, 2.231, R + reach, 0.78)
    const hub = ring(g, iron, 0, 0, 0, R - reach, 0.907, 0.794)
    disc(hub, brass, R - reach - 0.181, 0, 0.409, 0.072, 0.046)
    const holder = group(g)
    const rollers = Array.from({ length: n }, (_, i) => {
      const a = (i * TAU) / n,
        p = group(holder, ...xy(0, 0, R, a), 0)
      p.rotation.set(0, tilt * deg - (i % 2 ? PI / 2 : 0), a, 'ZYX')
      const q = group(p)
      disc(q, i % 2 ? bright : orange, 0, 0, 0, r, 2 * r)
      disc(q, dark, 0, 0.098, 0.213, 0.045, 0.017)
      return q
    })
    return rig(
      t => {
        hub.rotation.z = t
        holder.rotation.z = (t * (R - reach)) / (2 * R)
        rollers.forEach((o, i) => (o.rotation.z = ((i % 2 ? -1 : 1) * t * (R - reach)) / (2 * r)))
      },
      tag('内滚道', hub, 0.033, -1.137, 0.411, -1),
      tag('交叉滚子', rollers[1], 0, 0, 0.229),
      tag('外滚道', g, 0, 2.123, 0.392)
    )
  },
})
