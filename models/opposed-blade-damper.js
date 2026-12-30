import {
  model,
  range,
  bench,
  box,
  iron,
  polygon,
  PI,
  group,
  teal,
  orange,
  rodX,
  steel,
  bright,
  ball,
  deg,
  mod,
  TAU,
  max,
  sin,
  cos,
  tag,
} from '../lib/solid.js'
import { visual, bubbles } from '../lib/flow.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 127,
  modern: true,
  cat: '气动',
  facets: {
    motion: ['摆动 → 摆动', '流体 → 流体'],
    purpose: ['配气与控流', '导向与支承'],
    scene: ['建筑与家具', '家用电器'],
  },
  title: '暖通风量调节阀',
  type: '摆动 → 摆动',
  desc: '相邻叶片反向转动，观察有效截面与平均气流方向。',
  detail:
    '相邻风阀叶片向相反方向转动。流道逐渐由狭缝变为近似直通，出口处相反的偏转趋势彼此抵消。示踪点按开口大小改变尺寸，只表示气流趋势。',
  english: {
    title: 'Opposed-blade damper',
    summary: 'Neighboring damper blades turn in opposite directions.',
    detail:
      'Paired blades divide the flow and deflect it in opposite directions. Tracers illustrate the changing opening, without calculating a pressure drop or velocity field.',
  },
  keywords: '叶片宽度 开度',
  angle: 94,
  controls: [range('叶片弦长', 0.61, 0.84, 0.01, 0.82), range('最大开度', 31, 87, 1, 79, '°')],
  build(g, [width, open]) {
    bench(g, -2.166, 7.395, 4.543)
    for (const s of [-1, 1]) box(g, iron, 0, 0.012 + s * 2, 0, 5.937, 0.317, 0.713)
    box(g, iron, -2.81, 0.012, 0, 0.317, 3.684, 0.713)
    const bearing = polygon(
      g,
      iron,
      [
        [-0.356, -1.83],
        [0.356, -1.83],
        [0.356, 1.854],
        [-0.356, 1.854],
      ],
      0,
      0.317,
      Array.from({ length: 4 }, (_, i) => [0, (i - 1.5) * 0.897, 0.103])
    )
    bearing.rotation.y = PI / 2
    bearing.position.x = 2.81
    const vanes = [],
      air = []
    for (let i = 0; i < 4; i++) {
      const y = (i - 1.5) * 0.897
      const o = group(g, 0, y, 0)
      box(o, i % 2 ? teal : orange, 0, 0, 0, 5.247, width, 0.093, 0.023)
      rodX(o, steel, 0.213, 0, 0, 0.083, 5.687)
      box(o, bright, 3.053, 0.19, 0, 0.117, 0.394, 0.104)
      vanes.push(o)
      for (let k = 0; k < 4; k++)
        air.push({ i, x: k * 1.282 - 1.929, y: y + 0.411, o: visual(ball(g, bubbles, 0, 0, 0, 0.06)) })
    }
    return rig(
      (t, u) => {
        const a = open * deg * u
        vanes.forEach((o, i) => (o.rotation.x = i % 2 ? -a : a))
        air.forEach(({ i, x, y, o }, k) => {
          const z = 3.364 * (mod(k * 0.283 + t / TAU, 1) - 0.5)
          o.position.set(x, y + max(0, z) * 0.217 * sin(2 * a) * (i % 2 ? 1 : -1), z)
          o.scale.setScalar(0.36 + 0.89 * (1 - (width * cos(a)) / 0.897))
        })
      },
      tag('正向叶片', vanes[2], 1.938, 0, 0.11),
      tag('反向叶片', vanes[1], -1.468, 0, 0.11, -1),
      tag('风道框', g, -2.801, -1.282, 0.337, -1, 1)
    )
  },
})
