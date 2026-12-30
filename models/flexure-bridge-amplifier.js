import {
  model,
  range,
  deg,
  box,
  orange,
  teal,
  bright,
  steel,
  cos,
  sqrt,
  between,
  mix,
  sin,
  PI,
  tag,
} from '../lib/solid.js'
import { panel, span, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 108,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['直线 → 直线', '柔性变形'],
    purpose: ['行程调节', '导向与支承'],
    scene: ['微机电', '机床'],
  },
  title: '柔性桥式位移放大器',
  type: '直线 → 直线',
  desc: '成对倾斜的薄铰链弹性弯曲，将短水平行程放大为竖向输出。',
  detail:
    '左右输入端相向靠近，四条斜臂把很小的水平行程放大为竖向位移。端部细颈承担弯曲。按近似定长梁和相对柔度表示位移放大，未计算应力。',
  english: {
    title: 'Flexure bridge amplifier',
    summary: 'A compliant bridge amplifies a small horizontal displacement.',
    detail:
      'Four inclined links move the output in the vertical direction. Narrow necks bend near the ends. An approximately rigid midspan and relative compliance illustrate motion gain.',
  },
  keywords: '梁厚 桥臂倾角',
  angle: 115,
  controls: [range('柔铰厚度', 0.04, 0.1, 0.005, 0.06), range('桥臂倾角', 9, 23, 1, 14, '°')],
  build(g, [thickness, incline]) {
    panel(g, 7.589, 4.324)
    const L = 2.472,
      a = incline * deg
    const bars = [],
      ends = []
    for (const s of [-1, 1]) {
      const input = box(g, orange, 0, 0, 0.168, 0.651, 0.863, 0.309)
      const output = box(g, teal, 0, 0, 0.168, 0.754, 0.468, 0.315)
      ends.push({ s, input, output })
      for (const k of [-1, 1]) {
        const webs = [0, 1].map(() => ribbon(g, bright, 0.165, thickness, 0.298, 14))
        const center = span(g, steel, 0.165, 0.272, 0.315)
        bars.push({ s, k, webs, center })
      }
    }
    return rig(
      (t, u) => {
        const x = L * cos(a) - 0.157 * u * (0.058 / thickness) ** 0.667
        const y = sqrt(L * L - x * x)
        for (const { s, input, output } of ends) {
          input.position.x = s * (x + 0.806)
          output.position.y = s * (0.189 + y)
        }
        for (const { s, k, webs, center } of bars) {
          const p = [s * (x + 0.443), k * 0.189],
            q = [s * 0.443, k * (y + 0.189)]
          center.between(...between(p, q, 0.144), ...between(p, q, 0.856))
          webs.forEach((o, i) =>
            o.bend(v => {
              const f = (i ? 0.865 : 0) + v * 0.135
              return [mix(p[0], q[0], f), mix(p[1], q[1], f) + k * (y - L * sin(a)) * 0.032 * sin(PI * v)]
            })
          )
        }
      },
      tag('压电输入端', ends[0].input, 0, 0.044, 0.158, -1),
      tag('放大输出', ends[1].output, 0, 0, 0.194),
      tag('柔性桥臂', bars[0].center, 0, 0, 0.171, -1, 1)
    )
  },
})
