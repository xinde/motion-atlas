import {
  model,
  range,
  bench,
  group,
  sector,
  iron,
  PI,
  dark,
  rodY,
  orange,
  steel,
  box,
  paint,
  rodX,
  coil,
  bright,
  water,
  mod,
  TAU,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { washerY, rig } from '../lib/assemblies/exhibit.js'
import { visual, flow } from '../lib/flow.js'

export default model({
  refs: [],
  project: 58,
  modern: true,
  cat: '车轮悬架',
  facets: {
    motion: ['直线 → 直线', '流体 → 流体'],
    purpose: ['减振与缓冲', '导向与支承'],
    scene: ['骑行与代步'],
    also: ['水力'],
  },
  title: '伸缩避震前叉',
  type: '直线 → 直线',
  desc: '双叉管同步压缩，油路区分压缩和回弹速度。',
  detail:
    '叉桥让两根内管同步下行。左侧显示弹簧压缩，右侧蓝色油路显示回流方向。回弹阻尼改变复位曲线，输入恒定时可比较压缩和回弹所需的时间。',
  english: {
    title: 'Telescopic suspension fork',
    summary: 'The crown keeps both stanchions in step over a bump.',
    detail:
      'The left cutaway shows spring travel and the right one displays return flow. Spring rate sets compression. Rebound damping changes the return curve for a common drive cycle.',
  },
  keywords: '弹簧刚度 回弹阻尼',
  angle: 71,
  controls: [range('弹簧刚度', 0.75, 1.95, 0.05, 1.15), range('回弹阻尼', 0.24, 0.86, 0.02, 0.62)],
  build(g, [stiffness, rebound]) {
    bench(g, -2.877, 4.977, 3.428)
    const bridge = group(g)
    for (const s of [-1, 1]) {
      const x = s * 1.193
      sector(g, iron, x, -1.256, 0, 0.557, 0.434, 0, PI, 2.821).rotation.x = -PI / 2
      washerY(g, dark, x, 0.282, 0, 0.595, 0.431, 0.211)
      rodY(g, orange, x, -2.643, 0, 0.565, 0.393)
      rodY(bridge, steel, x, 1.18, 0, 0.4, 2.358)
      rodY(bridge, dark, x, 0.061, 0, 0.416, 0.159)
    }
    box(bridge, paint, 0, 2.416, 0, 3.633, 0.273, 1.086)
    rodY(bridge, steel, 0, 2.782, 0, 0.333, 0.548)
    rodX(g, iron, 0, -2.58, 0, 0.156, 3.875)
    const spring = coil(g, bright, [-1.193, -2.39, 0], [-1.193, -0.316, 0], 0.311, 0.019, 8)
    const oil = visual(rodY(g, water, 1.193, -1.3, 0, 0.413, 1))
    const paths = flow(
      g,
      [
        [1.193, -2.237, 0.036],
        [1.989, -2.168, 0.076],
        [2.01, -0.594, 0.062],
        [1.193, -0.546, 0.05],
      ],
      { fill: 0.089 }
    )
    return rig(
      t => {
        const v = mod(t) / TAU,
          mid = 0.459 - 0.211 * rebound
        const on = smooth(phase(v, 0, mid)),
          back = smooth(phase(v, mid, 0.683 + 0.312 * rebound))
        const y = (bridge.position.y = -0.298 - (1.047 * (on - back)) / stiffness)
        spring.join([-1.193, -2.377, 0], [-1.193, y - 0.084, 0])
        oil.scale.y = y + 2.392
        oil.position.y = (y - 2.451) / 2
        paths((on - back) * TAU * 2, v < 0.683 + 0.312 * rebound)
      },
      tag('叉桥', bridge, 0.596, 2.447, 0.565),
      tag('弹簧侧', spring, 0, 0.411, 0.324, -1),
      tag('阻尼侧', g, 1.187, -1.529, 0.418, 1, 1)
    )
  },
})
