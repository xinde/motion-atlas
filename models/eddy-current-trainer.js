import {
  model,
  range,
  bench,
  disc,
  iron,
  steel,
  dark,
  xy,
  TAU,
  group,
  sector,
  paint,
  teal,
  orange,
  box,
  mod,
  floorTurn,
  sin,
  PI,
  tag,
} from '../lib/solid.js'
import { pillar, drum, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 132,
  modern: true,
  cat: '电磁',
  facets: {
    motion: ['旋转 → 旋转', '旋转 → 摆动'],
    purpose: ['制动与止逆', '调速与稳速'],
    scene: ['运动器材'],
  },
  title: '磁阻健身车',
  type: '旋转 → 旋转',
  desc: '磁极架靠近转动导体，比较不同间距下的滑行衰减。',
  detail:
    '弧形磁极架逐步靠近金属飞轮。气隙越小，设定的速度衰减越快。每轮开始时恢复同样的初速，飞轮角度由衰减速度积分得到，不代表真实功率测量。',
  english: {
    title: 'Eddy-current trainer',
    summary: 'An adjustable magnet carrier slows a conducting flywheel.',
    detail:
      'A smaller air gap produces faster speed decay. Each demonstration begins at the selected speed and integrates a simplified drag law into a continuous flywheel angle.',
  },
  keywords: '气隙 初始转速',
  angle: 113,
  controls: [range('磁极气隙', 0.07, 0.46, 0.01, 0.24), range('初始转速', 1.2, 3.6, 0.1, 2.7)],
  build(g, [gap, speed]) {
    bench(g, -2.393, 6.957, 3.245)
    pillar(g, -0.67, -2.393, 0, -0.747, 0.683, 0.493)
    disc(g, iron, -0.67, 0, -0.377, 0.414, 0.233)
    const flywheel = drum(g, steel, -0.67, 0, 0, 1.798, 0.498)
    for (let i = 0; i < 7; i++) disc(flywheel, dark, ...xy(0, 0, 0.979, (i * TAU) / 7), 0.255, 0.153, 0.026)
    const rack = group(g, -0.67, 0, 0)
    sector(rack, paint, 0, 0, 0, 2.489, 2.192, -0.858, 0.858, 0.456)
    for (let i = 0; i < 8; i++) {
      const a = (i - 3.5) * 0.205
      sector(rack, i % 2 ? teal : orange, 0, 0, 0, 2.206, 1.811, a - 0.083, a + 0.083, 0.471)
    }
    pillar(g, 2.234, -2.393, -0.213, -0.773, 0.419, 0.543)
    box(g, iron, 1.872, -0.243, -0.384, 2.024, 0.312, 0.236)
    box(rack, dark, 2.427, -0.298, -0.123, 0.261, 0.233, 0.213)
    const k = 0.86 / (gap + 0.127)
    const angle = v => (TAU * speed * (1 - Math.exp(-k * v))) / k
    return rig(
      t => {
        const v = mod(t) / TAU
        flywheel.rotation.z = floorTurn(t) * angle(1) + angle(v)
        rack.position.x = -0.67 + gap + 0.221 * (1 - sin(PI * v) ** 2)
      },
      tag('磁极架', rack, 2.243, 0.093, 0.316),
      tag('导体轮', flywheel, -1.055, 0, 0.293, -1)
    )
  },
})
