import {
  model,
  range,
  group,
  box,
  steel,
  teal,
  bright,
  orange,
  sin,
  atan2,
  place,
  xy,
  PI,
  tag,
} from '../lib/solid.js'
import { panel, copper, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 176,
  modern: true,
  cat: '振动',
  facets: {
    motion: ['柔性变形', '摆动 → 摆动'],
    purpose: ['计时', '平衡与补偿'],
    scene: ['微机电', '钟表'],
    also: ['电子器件'],
  },
  title: '石英音叉谐振器',
  type: '柔性变形',
  desc: '两根叉臂反相弯曲，比较对称与质量失配时的基座振动。',
  detail:
    '左右叉臂朝相反方向弯曲，振幅和附加质量有关。质量相同时两侧反力近似抵消，失配后基座出现微小振动。几何变形和基座反作用均已放大。',
  english: {
    title: 'Quartz tuning fork',
    summary: 'A resonant fork bends its two tines in opposite directions.',
    detail:
      'Equal masses nearly cancel the support reaction. Imbalance produces a small base motion. The tine displacement and support reaction are enlarged for inspection.',
  },
  keywords: '叉臂长度 质量差',
  angle: 64,
  controls: [range('叉臂长度', 2.34, 3.5, 0.02, 3.06), range('端部质量差', -0.24, 0.24, 0.01, 0.09)],
  build(g, [length, diff]) {
    panel(g, 4.613, 5.822)
    const fork = group(g, 0, -1.514, 0)
    box(fork, steel, 0, 0, 0.196, 2.273, 0.489, 0.354)
    box(fork, teal, 0, -0.647, 0.147, 0.707, 0.857, 0.257)
    const tines = [-1, 1].map(s => {
      const beam = ribbon(fork, bright, 0.192, 0.359, 0.335, 42)
      const trace = ribbon(fork, copper, 0.389, 0.059, 0.037, 41)
      const mass = box(fork, orange, 0, 0, 0.214, 0.527 + s * diff, 0.434, 0.389)
      return { s, beam, trace, mass }
    })
    return rig(
      t => {
        const amplitude = 0.371 * sin(t * 3.19 * (3 / length) ** 2)
        fork.position.x = diff * amplitude * 0.527
        for (const { s, beam, trace, mass } of tines) {
          const h = s * amplitude * (1 - 0.741 * s * diff)
          const point = v => [s * 0.811 + h * v * v * (1.5 - 0.5 * v), 0.261 + length * v]
          beam.bend(point)
          trace.bend(point)
          const p = point(1),
            a = atan2(length, 1.5 * h)
          place(mass, xy(...p, 0.241, a), a - PI / 2)
        }
      },
      tag('叉臂', tines[1].beam, 0.841, 2.022, 0.208),
      tag('配重端', tines[0].mass, 0, 0, 0.199, -1),
      tag('音叉基座', fork, 0, -0.433, 0.302, 1, 1)
    )
  },
})
