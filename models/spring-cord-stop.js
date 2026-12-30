import {
  model,
  range,
  group,
  box,
  orange,
  iron,
  paint,
  disc,
  steel,
  brass,
  teal,
  coil,
  bright,
  smooth,
  phase,
  abs,
  tag,
} from '../lib/solid.js'
import { panel, copper, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 19,
  modern: true,
  cat: '夹持',
  facets: { motion: ['直线 → 直线'], purpose: ['夹紧', '锁定与释放'], scene: ['日用器具'] },
  title: '绳扣双孔夹绳',
  type: '直线 → 直线',
  desc: '按下按钮让内外孔重合，松开时错孔夹住绳索。',
  detail: '按下柱塞后，两层导孔逐渐对齐，绳子由弯曲变直。松开时弹簧恢复错位，用弯折代替实际挤压变形。',
  english: {
    title: 'Spring cord stop',
    summary: 'The sliding plunger brings two pairs of holes into line.',
    detail:
      'Spring return offsets the guides again. The cords bend around the moving eyes. The illustrated curvature stands in for compression of the fibers.',
  },
  keywords: '孔距 按钮行程',
  angle: 71,
  controls: [range('孔位偏差', 0.21, 0.56, 0.01, 0.4), range('绳孔间距', 0.83, 1.41, 0.02, 1.07)],
  build(g, [offset, gap]) {
    panel(g, 5.731, 3.826)
    const slide = group(g)
    box(slide, orange, 0, 0, 0.163, 1.666, 1.852, 0.263)
    box(slide, iron, 0, 1.074, 0.167, 1.022, 0.196, 0.277)
    for (const x of [-1.239, 1.239]) box(g, paint, x, 0.095, 0.144, 0.655, 2.682, 0.249)
    const cords = []
    for (const s of [-1, 1]) {
      const y = (s * gap) / 2
      for (const x of [-1.23, 1.23]) disc(g, steel, x, y, 0.301, 0.209, 0.068)
      disc(slide, brass, 0, y, 0.316, 0.206, 0.062)
      cords.push(ribbon(g, s > 0 ? teal : copper, 0.409, 0.161, 0.103, 48))
    }
    const spring = coil(g, bright, [0, -1.837, 0.173], [0, -1, 0.173], 0.132, 0.017, 7)
    box(g, iron, 0, -1.851, 0.134, 2.989, 0.107, 0.24)
    return rig(
      (t, u) => {
        const h = (slide.position.y = offset * (1 - u))
        spring.join([0, -1.753, 0.173], [0, h - 0.988, 0.173])
        cords.forEach((o, i) =>
          o.bend(v => {
            const x = 5.148 * (v - 0.5)
            return [x, (i - 0.5) * gap + h * (1 - smooth(phase(abs(x), 0.066, 1.195)))]
          })
        )
      },
      tag('压钮', slide, 0, 1.08, 0.341),
      tag('夹绳孔', slide, 0, -gap / 2, 0.389, -1, 1)
    )
  },
})
