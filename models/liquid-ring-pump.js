import {
  model,
  range,
  bench,
  disc,
  iron,
  ring,
  paint,
  water,
  group,
  dark,
  PI,
  box,
  steel,
  orange,
  xy,
  TAU,
  sqrt,
  sin,
  cos,
  mix,
  tag,
} from '../lib/solid.js'
import { pillar, stud, rig } from '../lib/assemblies/exhibit.js'
import { visual, vapor, flow } from '../lib/flow.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 129,
  modern: true,
  cat: '容积机械',
  facets: {
    motion: ['机械运动 → 流体', '流体 → 流体'],
    purpose: ['泵送', '压缩'],
    scene: ['泵与压缩机', '家用电器'],
  },
  title: '液环真空泵',
  type: '机械运动 → 流体',
  desc: '偏心叶轮相对液环形成容积变化的气腔，比较吸排阶段。',
  detail:
    '蓝色水环以壳体为中心，叶轮轴线偏向一侧。相邻叶片与液面围成的空间随转角改变。跟踪标色气腔，看它先扩张再缩小，分别对应吸入和压缩阶段。',
  english: {
    title: 'Liquid-ring pump',
    summary: 'An off-center impeller creates changing pockets inside a liquid ring.',
    detail:
      'The liquid surface is centered on the casing. As the impeller turns, the highlighted volume between two blades and that surface grows and shrinks, illustrating intake and compression.',
  },
  keywords: '偏心量 环内径',
  angle: 92,
  controls: [range('叶轮偏距', 0.12, 0.44, 0.01, 0.34), range('液环内径', 2.36, 2.88, 0.02, 2.62)],
  build(g, [ecc, diameter]) {
    bench(g, -2.643, 5.953, 3.254)
    pillar(g, 0, -2.643, 0, -0.866, 0.733, 0.616)
    const R = diameter / 2
    disc(g, iron, 0, 0, -0.386, 2.163, 0.292)
    ring(g, paint, 0, 0, 0.047, 2.199, 2.014, 0.523)
    const liquid = visual(ring(g, water, 0, 0, 0.053, 2.006, R, 0.513, 0.003))
    const wheel = group(g, ecc, 0, 0)
    disc(wheel, dark, 0, 0, 0.027, 0.524, 0.476)
    stud(wheel, 0, 0, 0.296, 0.154)
    const L = 1.917 - ecc
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5
      box(
        wheel,
        i ? steel : orange,
        ...xy(0, 0, (L + 0.486) / 2, a),
        0,
        L - 0.47,
        0.066,
        0.399,
        0.009
      ).rotation.z = a
    }
    const pocket = visual(gridSurface(g, vapor, 32, 1))
    const stream = flow(g, v => [...xy(0, 0, 1.823, v * TAU), 0.351], { count: 15, r: 0.046 })
    return rig(
      t => {
        wheel.rotation.z = t
        pocket.reshape((v, w) => {
          const a = t + 0.052 + (PI / 5 - 0.104) * v
          const r = sqrt(R * R - (ecc * sin(a)) ** 2) - ecc * cos(a)
          return [...xy(ecc, 0, mix(0.53, r, w), a), 0.286]
        })
        stream(0.639 * t)
      },
      tag('偏心叶轮', wheel, 0, 0, 0.414),
      tag('工作液环', liquid, -1.643, 0.437, 0.308, -1),
      tag('变容气腔', pocket, 1.156, 0, 0.312)
    )
  },
})
