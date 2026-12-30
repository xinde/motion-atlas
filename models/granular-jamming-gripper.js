import {
  model,
  range,
  bench,
  ball,
  teal,
  box,
  iron,
  group,
  rodY,
  paint,
  orange,
  strut,
  steel,
  PI,
  TAU,
  brass,
  bright,
  cos,
  sin,
  smooth,
  phase,
  max,
  sqrt,
  mix,
  tag,
} from '../lib/solid.js'
import { pillar, copper, rig } from '../lib/assemblies/exhibit.js'
import { membrane } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 89,
  modern: true,
  cat: '夹持',
  facets: {
    motion: ['柔性变形', '触发 → 启停'],
    purpose: ['夹紧', '锁定与释放'],
    scene: ['机器人'],
    also: ['气动'],
  },
  title: '颗粒阻塞式软夹具',
  type: '柔性变形',
  desc: '柔性囊先包覆物体，再切换颗粒约束，让形状暂时锁定。',
  detail:
    '柔性囊先贴合球面，随后颗粒相对位移变小，形状暂时保持。下压深度决定包覆范围，刚化比例控制颗粒活动量。剖面采用几何包络，没有推算实际夹持力。',
  english: {
    title: 'Granular jamming gripper',
    summary: 'A flexible bag conforms to an object before its grains jam.',
    detail:
      'Indentation sets how far the membrane envelops the sphere. Jamming limits relative grain motion. The section uses a prescribed envelope and does not predict holding force.',
  },
  keywords: '压入量 刚化比例',
  angle: 107,
  controls: [range('下压深度', 0.46, 1.07, 0.01, 0.85), range('刚化比例', 0.1, 1, 0.05, 0.8)],
  build(g, [press, jam]) {
    bench(g, -2.238, 5.882, 4.675)
    ball(g, teal, 0, -1.372, 0, 0.852)
    pillar(g, 0, -2.238, 2.08, -1.979, 0.617, 0.422)
    box(g, iron, 0, 2.192, -0.922, 0.652, 0.221, 2.522)
    const head = group(g)
    rodY(head, paint, 0, 0.122, 0, 1.221, 0.217)
    rodY(head, orange, 0, 0.336, 0, 0.401, 0.272)
    const actuator = strut(g, steel, [0, 2.055, 0], [0, 1.677, 0], 0.254)
    const skin = membrane(g, copper, 64, 40, 1.687 * PI)
    skin.rotation.y = -1.966
    const grains = []
    for (const [r, n] of [
      [0, 1],
      [0.321, 6],
      [0.613, 12],
      [1.087, 18],
    ]) {
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n
        if (a > 0.92 && a < 2.05) continue
        const o = ball(g, i % 2 ? brass : bright, r * cos(a), 0, r * sin(a), 0.108)
        grains.push([r, o, a])
      }
    }
    return rig(
      (t, u) => {
        const h = smooth(phase(u, 0, 0.665)),
          freeze = jam * smooth(phase(u, 0.59, 0.824))
        const y = (head.position.y = 1.109 - 0.632 * press * h)
        actuator.join([0, 2.041, 0], [0, y + 0.504, 0])
        function bottom(r) {
          const level = 0.084 - (press + 0.443) * h
          return max(level, -1.368 + sqrt(max(0, 0.89 ** 2 - r * r)))
        }
        skin.form(v => {
          if (v <= 0.75) {
            const r = 0.001 + v * 1.841
            return [r, bottom(r)]
          }
          const f = (v - 0.75) * 4
          return [1.382 - 0.239 * f + 0.143 * sin(PI * f), mix(bottom(1.382), y + 0.009, f)]
        })
        for (const [r, o, a] of grains)
          o.position.y =
            max(-1.228, 0.224 - (press + 0.443) * h, -1.368 + sqrt(max(0, 1.028 ** 2 - r * r))) +
            0.011 * (1 - freeze) * sin(14 * t + a * 11)
      },
      tag('颗粒囊', skin, 1.384, 0.11, 0.103),
      tag('真空接口', head, 0, 0.366, 0.311),
      tag('被夹球体', g, -0.561, -1.714, 0.594, -1, 1)
    )
  },
})
