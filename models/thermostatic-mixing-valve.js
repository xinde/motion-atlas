import {
  model,
  range,
  box,
  iron,
  red,
  group,
  rodX,
  steel,
  teal,
  orange,
  coil,
  bright,
  brass,
  mod,
  TAU,
  sin,
  tag,
} from '../lib/solid.js'
import { panel, blue, span, rig } from '../lib/assemblies/exhibit.js'
import { flow, vapor, bubbles } from '../lib/flow.js'

export default model({
  refs: [],
  project: 122,
  modern: true,
  cat: '阀门',
  facets: {
    motion: ['状态变化 → 位移', '直线 → 直线'],
    purpose: ['配气与控流', '调速与稳速'],
    scene: ['供水与灌溉', '日用器具'],
  },
  title: '恒温淋浴阀',
  type: '状态变化 → 位移',
  desc: '感温蜡芯伸缩，阀芯同时改变冷、热水口面积。',
  detail:
    '感温蜡芯随混合水温变化而伸长，推动阀芯收窄热水口、放大冷水口。右侧弹簧提供回位力。冷热两路的流动点只用于示意相反的调节方向。',
  english: {
    title: 'Thermostatic mixing valve',
    summary: 'A wax element moves opposing metering edges in a mixing valve.',
    detail:
      'As the wax element expands, the spool narrows the hot port and opens the cold one. A return spring acts in the other direction. Colored tracers indicate relative changes only.',
  },
  keywords: '设定位置 蜡芯行程',
  angle: 115,
  controls: [range('设定位置', -0.18, 0.18, 0.01, 0.04), range('蜡芯行程', 0.19, 0.64, 0.01, 0.49)],
  build(g, [set, stroke]) {
    panel(g, 7.423, 3.961)
    for (const s of [-1, 1]) {
      const left = s < 0
      box(g, iron, s * 1.429, -0.772, 0.191, 1.973, 0.317, 0.324)
      box(g, iron, s * 0.731, 0.791, 0.172, 0.951, 0.321, 0.312)
      box(g, iron, s * 2.326, 0.791, 0.172, 0.946, 0.321, 0.312)
      box(g, left ? blue : red, s * 1.543, 1.241, 0.159, 0.565, 0.533, 0.272)
    }
    const head = group(g)
    rodX(head, steel, 0, 0, 0.209, 0.133, 3.027)
    for (const s of [-1, 1]) box(head, teal, 1.181 * s, 0, 0.228, 0.298, 1.117, 0.407)
    const wax = span(g, orange, 0.211, 0.589, 0.37)
    const spring = coil(g, bright, [1.621, 0, 0.226], [2.876, 0, 0.226], 0.158, 0.02, 8)
    for (const x of [-2.991, 2.991]) box(g, brass, x, 0, 0.219, 0.198, 1.348, 0.383)
    const channels = [-1, 1].map(s =>
      flow(
        g,
        [
          [s * 1.546, 1.542, 0.499],
          [s * 1.525, 0.089, 0.492],
          [s * 0.279, -0.375, 0.472],
          [0, -1.563, 0.449],
        ],
        { m: s > 0 ? vapor : bubbles }
      )
    )
    return rig(
      (t, u) => {
        const x = (head.position.x = set + stroke * (u - 0.5))
        wax.between(-2.864, 0, x - 1.554, 0)
        spring.join([x + 1.572, 0, 0.226], [2.846, 0, 0.226])
        channels.forEach((f, i) =>
          f(4.463 * mod(t, TAU) + (i ? -1 : 1) * 2 * stroke * sin(t), i ? x < 0.406 : x > -0.406)
        )
      },
      tag('热敏蜡芯', wax, 0, 0.147, 0.212, -1),
      tag('调温阀芯', head, 1.167, 0.323, 0.426),
      tag('复位弹簧', spring, 0, 0.513, 0.177)
    )
  },
})
