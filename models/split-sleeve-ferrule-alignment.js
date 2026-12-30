import {
  model,
  range,
  bench,
  iron,
  box,
  dark,
  teal,
  group,
  ring,
  PI,
  rodX,
  orange,
  steel,
  smooth,
  phase,
  TAU,
  sin,
  cos,
  tag,
} from '../lib/solid.js'
import { pillar, washerY, ceramic, copper, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 178,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['直线 → 直线', '柔性变形'],
    purpose: ['导向与支承', '连接与紧固'],
    scene: ['微机电', '摄影与影像'],
    also: ['光学'],
  },
  title: '自动对准光纤接头',
  type: '直线 → 直线',
  desc: '两支陶瓷插芯从开口套筒两端滑入，套筒弹性张开后对中。',
  detail:
    '两侧插芯在入口处先对中，套筒开缝略微张开。继续推进时端面相互接近，内部光纤轴线逐渐重合。开缝和过盈已放大，未做光损耗计算。',
  english: {
    title: 'Split-sleeve ferrule alignment',
    summary: 'A split sleeve expands to center two opposing ferrules.',
    detail:
      'The ends approach along the same axis after the guiding action. Expansion and alignment error are enlarged so the split stays visible. Optical loss is not modeled.',
  },
  keywords: '初始偏心 径向过盈',
  angle: 98,
  controls: [range('插芯偏心', 0.08, 0.29, 0.01, 0.16), range('径向过盈', 0.03, 0.11, 0.005, 0.075)],
  build(g, [offset, fit]) {
    bench(g, -1.624, 9.316, 3.479)
    for (const x of [-2.527, 2.527]) pillar(g, x, -1.624, -0.921, 0, 0.728, 2.511)
    washerY(g, iron, 0, -1.369, 0, 0.811, 0.336, 0.469)
    box(g, dark, 0, -0.962, 0, 1.843, 0.382, 1.167)
    const body = gridSurface(g, teal, 62, 4)
    const tips = []
    for (const s of [-1, 1]) {
      const ferrule = group(g)
      ring(ferrule, ceramic, 1.063 * s, 0, 0, 0.497, 0.093, 2.134).rotation.y = PI / 2
      rodX(ferrule, copper, 1.079 * s, 0, 0, 0.071, 2.158)
      rodX(ferrule, orange, 2.181 * s, 0, 0, 0.614, 0.284)
      box(g, iron, 2.939 * s, -0.319, -1.249, 3.201, 1.213, 0.231)
      const slide = box(g, steel, 2.245 * s, 0, -0.867, 0.361, 0.346, 0.443)
      tips.push({ ferrule, s, slide })
    }
    return rig(
      (t, u) => {
        const on = smooth(phase(u, 0.057, 0.428)),
          r = 0.524 - fit * (1 - on)
        const gap = 0.253 + fit * 3.021 * on
        body.reshape((v, w, i, j) => {
          const a = gap + v * (TAU - 2 * gap),
            R = j === 1 || j === 2 ? 0.745 : r
          return [j === 2 || j === 3 ? 1.191 : -1.191, R * sin(a), R * cos(a)]
        })
        for (const { ferrule, s, slide } of tips) {
          const x = (ferrule.position.x = s * (1.923 - 1.899 * u))
          ferrule.position.y = s * offset * (1 - on)
          slide.position.y = ferrule.position.y
          slide.position.x = x + s * 2.181
        }
      },
      tag('开缝套筒', body, -0.388, 0.353, 0.587),
      tag('陶瓷插芯', tips[0].ferrule, -0.97, 0.279, 0.449, -1),
      tag('纤芯轴线', tips[1].ferrule, 0.168, 0, 0.087)
    )
  },
})
