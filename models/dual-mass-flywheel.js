import {
  model,
  range,
  bench,
  disc,
  iron,
  group,
  dark,
  ring,
  orange,
  teal,
  TAU,
  box,
  xy,
  bright,
  brass,
  sin,
  cos,
  atan2,
  mix,
  tag,
} from '../lib/solid.js'
import { pillar, stud, rig } from '../lib/assemblies/exhibit.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 74,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['旋转 → 旋转', '柔性变形'],
    purpose: ['减振与缓冲', '平衡与补偿'],
    scene: ['汽车', '发动机'],
  },
  title: '双质量飞轮',
  type: '旋转 → 旋转',
  desc: '两圈惯量由弧形弹簧连接，比较输入脉动与输出滞后。',
  detail:
    '橙色一级盘带有转速脉动，二级盘通过弧簧受力。弹簧两端的夹角随相对转动而改变。采用稳态谐波近似比较输入波动与二级盘滞后。',
  english: {
    title: 'Dual-mass flywheel',
    summary: 'Arc springs connect two flywheel masses and soften speed pulsations.',
    detail:
      'The orange primary has a fluctuating speed. The span of each curved spring follows relative rotation. A steady harmonic response illustrates attenuation and phase lag.',
  },
  keywords: '刚度 惯量比',
  angle: 41,
  controls: [range('弧簧刚度', 0.6, 1.85, 0.05, 1.15), range('惯量比', 0.5, 1.5, 0.05, 1.05)],
  build(g, [rate, inertia]) {
    bench(g, -2.427, 5.717, 3.849)
    pillar(g, 0, -2.427, 0, -1.133, 0.641, 0.588)
    disc(g, iron, 0, 0, -0.563, 0.381, 0.518)
    const one = group(g),
      two = group(g)
    disc(one, dark, 0, 0, -0.156, 2.09, 0.278)
    ring(one, orange, 0, 0, 0.167, 2.081, 1.912, 0.366)
    disc(two, teal, 0, 0, 0.182, 1.319, 0.348)
    stud(two, 0, 0, 0.366, 0.213)
    const arcs = []
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3
      box(one, orange, ...xy(0, 0, 1.697, a), 0.173, 0.483, 0.197, 0.367).rotation.z = a
      box(two, bright, ...xy(0, 0, 1.508, a + 1.506), 0.202, 0.634, 0.169, 0.373).rotation.z = a + 1.506
      arcs.push([a, cord(g, brass, 0.033, 180, 7)])
    }
    return rig(
      t => {
        const k = inertia / rate
        const A = (one.rotation.z = t + 0.229 * sin(4 * t))
        const B = (two.rotation.z = t + 0.229 * cos(atan2(k, 1)) * sin(4 * t - atan2(k, 1)))
        for (const [a, o] of arcs)
          o.setPath(v => {
            const phi = a + mix(A + 0.094, B + 1.422, v),
              q = v * 12 * TAU
            return [...xy(0, 0, 1.617 + 0.143 * cos(q), phi), 0.196 + 0.143 * sin(q)]
          })
      },
      tag('一级飞轮', one, -1.974, 0, 0.341, -1),
      tag('二级飞轮', two, 0.611, 0.311, 0.367),
      tag('弧形弹簧', arcs[0][1], 1.23, 0.966, 0.236)
    )
  },
})
