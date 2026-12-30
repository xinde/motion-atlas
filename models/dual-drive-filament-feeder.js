import {
  model,
  range,
  bench,
  group,
  disc,
  iron,
  turned,
  teal,
  steel,
  orange,
  ring,
  brass,
  PI,
  rodX,
  tag,
} from '../lib/solid.js'
import { pillar, blue, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 111,
  modern: true,
  cat: '摩擦',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给', '夹紧'], scene: ['增材制造'] },
  title: '双轮送丝挤出头',
  type: '旋转 → 直线',
  desc: '两只相向滚动的凹槽轮夹持圆丝，比较送丝量与打滑。',
  detail:
    '上下凹槽轮反向旋转，夹持同一根圆丝。橙色套标跟随耗材，轮面标记表示理论进给。增加滑移率可比较相同轮转角下的实际送丝距离。',
  english: {
    title: 'Dual-drive filament feeder',
    summary: 'Two grooved wheels grip the same filament from opposite sides.',
    detail:
      'A colored band follows the filament. Wheel markers show ideal travel. Increase slip to compare the actual feed at a fixed wheel angle. The groove section is enlarged.',
  },
  keywords: '丝径 压入量 滑移率',
  angle: 77,
  controls: [
    range('耗材直径', 0.23, 0.47, 0.01, 0.35),
    range('送丝轮压入量', 0.05, 0.11, 0.005, 0.09),
    range('滑移率', 0, 0.5, 0.02, 0.14),
  ],
  build(g, [dia, pinch, slip]) {
    bench(g, -2.532, 7.714, 3.737)
    pillar(g, 0, -2.532, 1.642, -0.902, 0.852, 0.418)
    const rollers = []
    for (const s of [-1, 1]) {
      const y = s * (0.988 + dia / 2 - pinch)
      const o = group(g, 0, y, 0)
      disc(g, iron, 0, y, -0.141, 0.213, 1.031)
      turned(
        o,
        s > 0 ? teal : steel,
        0,
        0,
        0,
        [
          [-0.492, 0.966],
          [-0.328, 0.988],
          [-0.26, 0.863],
          [0.26, 0.863],
          [0.328, 0.988],
          [0.492, 0.966],
        ],
        0.233
      )
      disc(o, orange, 0, 0.684, 0.512, 0.126, 0.078)
      rollers.push([o, s])
    }
    for (const x of [-2.334, 2.334]) {
      pillar(g, x, -2.532, -0.343, 0, 0.41, 0.521)
      ring(g, brass, x, 0, 0, 0.371, dia / 2 + 0.043, 0.519).rotation.y = PI / 2
    }
    const wire = rodX(g, blue, 0, 0, 0, dia / 2, 6.324)
    const marker = ring(g, orange, 0, 0, 0, dia / 2 + 0.009, dia / 2 + 0.001, 0.118, 0.003)
    marker.rotation.y = PI / 2
    return rig(
      (t, u) => {
        const travel = (u - 0.5) * 3.496
        marker.position.x = travel * (1 - slip)
        wire.position.x = 0.267 * marker.position.x
        rollers.forEach(([o, s]) => (o.rotation.z = (s * travel) / (0.988 - pinch)))
      },
      tag('压紧轮', rollers[0][0], 0, 0, 0.528, -1, 1),
      tag('耗材标记', marker, 0, 0.196, 0),
      tag('出丝口', g, 2.506, 0, 0.342, 1, 1)
    )
  },
})
