import {
  model,
  range,
  bench,
  disc,
  iron,
  group,
  teal,
  box,
  bright,
  dark,
  orange,
  brass,
  PI,
  cos,
  place,
  xy,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 104,
  modern: true,
  cat: '联轴器',
  facets: { motion: ['旋转 → 旋转', '直线 → 直线'], purpose: ['动力传递', '平衡与补偿'], scene: ['工业传动'] },
  title: '十字滑块联轴器',
  type: '旋转 → 旋转',
  desc: '中间盘两面互成直角的凸榫各自滑动，使平行偏置轴保持等速。',
  detail:
    '中间盘的中心位于前盘滑槽中心线与后盘垂直滑槽中心线的交点。两面凸榫分别吸收偏距在两条槽上的投影，因此主、从轴保持同相。对照原书单销入槽方式可以观察差别。',
  english: {
    title: 'Oldham coupling',
    summary: 'Perpendicular sliding tongues transmit constant rotation between offset parallel shafts.',
    detail:
      'The intermediate disc sits at the intersection of two slot centerlines. Each tongue absorbs one projection of the shaft offset. Unlike a single pin in a slot, both end discs stay in phase.',
  },
  keywords: '轴心偏距 滑槽长度',
  angle: 31,
  controls: [range('轴心偏距', 0.19, 0.73, 0.01, 0.48), range('滑槽半长', 1.23, 1.56, 0.01, 1.42)],
  build(g, [offset, length]) {
    bench(g, -2.088, 5.946, 5.297)
    const hubs = [-1, 1].map(s => {
      const x = (s * offset) / 2
      pillar(g, x, -2.088, -0.277, s * 2.039, 0.753, 0.475)
      disc(g, iron, x, 0, s * 1.612, 0.252, 1.264)
      const o = group(g, x, 0, s * 0.814)
      disc(o, s < 0 ? teal : iron, 0, 0, 0, 1.667, 0.266)
      for (const j of [-1, 1]) {
        box(o, bright, 0, j * 0.279, -s * 0.267, 2 * length, 0.263, 0.234)
        box(o, dark, j * length, 0, -s * 0.26, 0.104, 0.277, 0.222)
      }
      disc(o, orange, s > 0 ? 1.421 : 0, s > 0 ? 0 : 1.421, 0.144 * s, 0.13, 0.059)
      return o
    })
    const center = group(g)
    disc(center, orange, 0, 0, 0, 1.389, 0.608)
    for (const s of [-1, 1]) {
      const tongue = box(center, brass, 0, 0, s * 0.474, 2 * (length - 0.847), 0.243, 0.286)
      if (s > 0) tongue.rotation.z = PI / 2
    }
    return rig(
      t => {
        hubs[0].rotation.z = t
        hubs[1].rotation.z = t + PI / 2
        const travel = offset * cos(t)
        place(center, xy(-offset / 2, 0, travel, t), t)
      },
      tag('中间盘', center, 0.753, 0.618, 0.293, -1),
      tag('输出盘', hubs[1], 0.419, 0.893, 0.171),
      tag('横向凸榫', center, 0, -0.442, 0.551, 1, 1)
    )
  },
})
