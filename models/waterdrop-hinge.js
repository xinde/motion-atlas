import {
  model,
  range,
  bench,
  group,
  box,
  iron,
  teal,
  disc,
  brass,
  dark,
  orange,
  steel,
  deg,
  sin,
  PI,
  xy,
  abs,
  place,
  cos,
  tag,
} from '../lib/solid.js'
import { ribbon } from '../lib/assemblies/flexible.js'
import { blue, span, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 50,
  modern: true,
  cat: '折展结构',
  facets: { motion: ['摆动 → 摆动', '柔性变形'], purpose: ['折叠与展开', '导向与支承'], scene: ['音响与电子'] },
  title: '折叠屏水滴铰链',
  type: '摆动 → 摆动',
  desc: '联动转轴和支撑板在内折时为柔性屏让出弧形空间。',
  detail:
    '屏幕中段按等弧长分成短段，逐段累加切线方向。内折时中间鼓出，两端切线与刚性屏托连续。下方对称滑座收拢，给弯折区留出水滴形空间。这是等长曲线示意。',
  english: {
    title: 'Waterdrop hinge',
    summary: 'Paired carriers leave room for a teardrop bend in a folding display.',
    detail:
      'The flexible section is integrated in equal arc-length increments. Its tangents meet the straight panels at both ends. Sliding carriers move inward to preserve clearance for the loop.',
  },
  keywords: '开合角 折弯半径',
  angle: 141,
  controls: [range('单侧折角', 46, 86, 1, 79, '°'), range('折弯尺度', 0.38, 0.65, 0.01, 0.52)],
  build(g, [fold, radius]) {
    bench(g, -1.693, 7.054, 4.076)
    const bend = ribbon(g, blue, 0, 0.055, 2.793, 80)
    const legs = []
    for (const s of [-1, 1]) {
      const support = group(g)
      box(support, iron, s * 1.196, -0.174, 0, 2.337, 0.248, 2.911, 0.071)
      box(support, teal, s * 1.196, 0, 0, 2.354, 0.053, 2.793, 0.012)
      disc(support, brass, 0, -0.253, 1.523, 0.109, 0.113)
      box(g, dark, s * 0.663, -1.459, 1.575, 1.313, 0.434, 0.409)
      const link = span(g, orange, 1.662, 0.163, 0.14)
      const shoe = box(g, steel, 0, -1.088, 1.477, 0.229, 0.287, 0.18)
      legs.push([s, support, link, shoe])
    }
    return rig(
      (t, u) => {
        const a = fold * deg * u,
          pts = [[0, 0]],
          ds = (radius * 1.821) / 40
        for (let i = 0; i < 40; i++) {
          const v = (i + 0.5) / 40,
            phi = a * (v + 0.467 * sin(PI * v))
          pts.push(xy(...pts[i], ds, phi))
        }
        const [x, y] = pts[40]
        bend.bend((v, i) => {
          const [p, q] = pts[abs(i - 40)]
          return [i < 40 ? -p : p, q - y]
        })
        for (const [s, o, bar, shoe] of legs) {
          place(o, [s * x, 0], s * a)
          const h = s * (x + 0.253 * sin(a))
          shoe.position.x = h
          bar.between(h, -1.074, h, -0.253 * cos(a))
        }
      },
      tag('水滴弯折区', bend, 0, -0.493, 1.363, -1, 1),
      tag('滑动铰座', legs[1][3], 0, 0.048, 0.172),
      tag('屏托', legs[1][1], 1.733, 0, 1.287)
    )
  },
})
