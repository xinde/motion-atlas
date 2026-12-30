import {
  model,
  range,
  bench,
  group,
  rodX,
  iron,
  orange,
  PI,
  TAU,
  cos,
  sin,
  box,
  steel,
  rodY,
  glass,
  teal,
  bright,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { sweep } from '../lib/helix.js'

export default model({
  refs: [],
  project: 116,
  modern: true,
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给', '分离与分拣'], scene: ['包装设备', '输送设备'] },
  title: '瓶列等距螺杆',
  type: '旋转 → 直线',
  desc: '变导程槽把紧靠的瓶子逐步拉开，再对准下一工位。',
  detail:
    '螺杆每转一圈，瓶中心沿相邻槽之间的中线前进。导程向右线性增大，使瓶间距逐渐拉开。透明瓶列便于观察推送面，回程倒放同一段进给。',
  english: {
    title: 'Timing screw conveyor',
    summary: 'A variable-lead screw spaces a row of bottles.',
    detail:
      'Bottle centers follow the middle of successive grooves. Lead increases toward the exit, separating the bottles progressively. The return portion retraces the feed to keep the example finite.',
  },
  keywords: '初末导程 瓶径',
  angle: 115,
  controls: [
    range('初始导程', 0.81, 0.99, 0.01, 0.85),
    range('末端导程', 1.24, 1.75, 0.01, 1.52),
    range('瓶径', 0.5, 0.64, 0.01, 0.6),
  ],
  build(g, [pitchIn, pitchOut, dia]) {
    const turns = 6,
      L = ((pitchIn + pitchOut) * turns) / 2
    bench(g, -1.182, L + 1.957, 3.665)
    const x = q => pitchIn * q + ((pitchOut - pitchIn) * q * q) / (2 * turns) - L / 2
    for (const s of [-1, 1]) pillar(g, s * (L / 2 + 0.418), -1.182, -0.531, -0.415, 0.368, 0.72)
    const auger = group(g, 0, -0.126, -0.415)
    rodX(auger, iron, 0, 0, 0, 0.376, L + 1.077)
    sweep(
      auger,
      orange,
      u => {
        const v = u * turns,
          theta = PI / 2 + v * TAU
        return [
          [-0.054, 0.367],
          [0.054, 0.367],
          [0.041, 0.638],
          [-0.041, 0.638],
        ].map(([d, r]) => [x(v) + d, r * cos(theta), r * sin(theta)])
      },
      turns * 55
    )
    box(g, steel, 0, -0.949, 0.486, L + 0.876, 0.404, 1.149)
    const bottles = Array.from({ length: 5 }, () => {
      const bottle = group(g, 0, 0, 0.014 + dia / 2)
      rodY(bottle, glass, 0, -0.041, 0, dia / 2, 1.366)
      rodY(bottle, teal, 0, -0.216, 0, dia / 2 + 0.003, 0.424)
      rodY(bottle, bright, 0, 0.716, 0, 0.138, 0.178)
      rodY(bottle, orange, 0, 0.848, 0, 0.158, 0.092)
      return bottle
    })
    return rig(
      (t, u) => {
        auger.rotation.x = -TAU * u
        bottles.forEach((b, i) => (b.position.x = x(i + 0.5 + u)))
      },
      tag('变导程螺杆', auger, 0.07, 0.391, 0.233),
      tag('进瓶端', bottles[0], 0, 0.271, 0.279, -1),
      tag('出瓶端', bottles[4], 0, 0.586, 0.173)
    )
  },
})
