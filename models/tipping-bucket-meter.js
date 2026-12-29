import {
  sin,
  cos,
  tan,
  abs,
  min,
  max,
  deg,
  model,
  range,
  group,
  post,
  bench,
  box,
  ring,
  bore,
  tube,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  glass,
  water,
} from '../lib/solid.js'
import { flow, visual, pool } from '../lib/flow.js'

export default model({
  refs: [440],
  cat: '水泵',
  facets: {
    motion: ['流体 → 机械运动', '摆动 → 摆动'],
    purpose: ['计数与测量'],
    scene: ['供水与灌溉', '仪器仪表'],
    also: ['量具'],
  },
  title: '双斗翻转水表',
  type: '定量积水 → 交替倾倒',
  desc: '水先落进较高一侧的斗格。装到一定程度，重心移过支点，槽体翻向另一边，空斗随即移到进水口下。',
  detail:
    '中央隔板高于两侧边缘。它随槽倾斜，把连续水流分到左右两个斗格。数一数每次倾倒，就能按单斗容积累计流量。这里只演示翻转节拍。',
  english: {
    title: 'Tipping bucket meter',
    summary:
      'Water fills the high side until the center of gravity crosses the pivot. The empty side tips under the inlet.',
    detail:
      'The center partition stands above the outer rims. As the trough tips, it diverts the steady stream from one compartment to the other. Multiply the number of tips by the capacity of one compartment to find total volume. The model shows the tipping rhythm.',
  },
  controls: [range('倾角', 13, 26, 1, 19, '°'), range('半槽长', 1.609, 2.626, 0.003, 2.17)],

  build(g, [v, L]) {
    const h = -1.949
    bench(g, h, 6.57, 3.767)
    pool(g, 0, h + 0.443, 0, 6.261, 2.272, 0.351)
    post(g, 0, 0, h, -1.393, 1.121)
    post(g, 0, 0, h, 0.948, 1.22)
    const p = group(g)
    ring(p, dark, 0, 0, 0, 0.214, bore, 1.447)
    box(p, iron, 0, 0.223, 0, L * 2, 0.109, 1.373)
    box(p, orange, 0, 0.646, 0, 0.107, 0.849, 1.39)
    const fills = []
    for (const i of [-1, 1]) {
      box(p, i === 1 ? glass : steel, 0, 0.501, i * 0.65, L * 2, 0.481, 0.085)
      box(p, brass, i * (L - 0.037), 0.463, 0, 0.084, 0.42, 1.361)
      // Clip the free surface to the lower rim while the trough is tilting.
      const o = visual(box(p, water, 0, 0, 0, 1, 1, 1.165, 0))
      const attr = o.geometry.attributes.position,
        initial = attr.clone()
      fills.push((a, w) => {
        const slope = -tan(a),
          lo = i < 0 ? -L + 0.086 : 0.061,
          hi = i < 0 ? -0.061 : L - 0.086
        const span = min(hi - lo, w / max(0.0001, abs(slope)))
        const first = slope > 0 ? hi - span : lo
        for (let j = 0; j < attr.count; j++) {
          const x = first + span * (initial.getX(j) + 0.5)
          const rise = max(0.001, w + slope * (x - (slope > 0 ? hi : lo)))
          attr.setXY(j, x, 0.281 + (initial.getY(j) + 0.5) * rise)
        }
        attr.needsUpdate = true
        o.geometry.computeVertexNormals()
        o.geometry.computeBoundingBox()
        o.geometry.computeBoundingSphere()
      })
    }
    const supply = flow(
      g,
      [
        [1.444, 2.103, 0],
        [0.168, 1.812, 0],
        [0, 1.421, 0],
        [0, 0.476, 0],
      ],
      { count: 14, fill: 0.066 }
    )
    tube(
      g,
      steel,
      [
        [2.925, h, 0],
        [2.925, 0.428, 0],
        [2.903, 1.889, 0],
        [2.549, 2.196, 0],
        [1.417, 2.103, 0],
      ],
      0.119
    )
    const spills = [-1, 1].map(i =>
      flow(
        g,
        u => {
          const a = p.rotation.z,
            X = i * L * cos(a) - 0.639 * sin(a),
            Y = i * L * sin(a) + 0.639 * cos(a)
          return [X + i * 0.487 * u, Y + (h + 0.446 - Y) * u * u, 0]
        },
        { count: 8, r: 0.054 }
      )
    )
    return {
      move(t) {
        const f = Math.tanh(4 * cos(t))
        p.rotation.z = v * deg * f
        fills.forEach((o, j) => {
          const i = 2 * j - 1,
            w = 0.021 + 0.312 * (1 + i * sin(t)) * 0.5
          o(p.rotation.z, w)
          spills[j](t * 5, i * f < -0.48 && i * sin(t) > 0.612)
        })
        supply(t * 4)
      },
      labels: [tag('隔板', p, 0, 1.046, 0.667, -1), tag('翻斗', p, L - 0.203, 0.408, 0.704)],
    }
  },
})
