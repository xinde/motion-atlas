import {
  PI,
  sin,
  cos,
  round,
  deg,
  model,
  range,
  group,
  bench,
  box,
  strut,
  rodY,
  ring,
  polygon,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
} from '../lib/solid.js'
import { pool, flow } from '../lib/flow.js'

export default model({
  refs: [447],
  cat: '船舶',
  facets: { motion: ['流体 → 机械运动'], purpose: ['推进与操舵'], scene: ['船舶'] },
  title: '系缆横渡船',
  type: '水流 → 圆弧横渡',
  desc: '缆绳把船系在上游。改变船和水流之间的夹角，水流会把船推向另一岸，船始终沿以锚点为圆心的弧线移动。',
  detail:
    '从俯视角看，锚点与船首之间的距离恒定。舵角在接近岸边时反转。船体姿态和行进速度按周期给定，用来说明缆绳约束下的横渡路线。',
  english: {
    title: 'Reaction ferry',
    summary:
      'An upstream cable holds the ferry. Angling the hull to the current carries it across an arc around the anchor.',
    detail:
      'From above, watch the distance between anchor and bow stay constant. The rudder reverses near each bank. The model sets the heading and speed over a cycle to illustrate how the cable constrains the crossing.',
    keywords: 'ferryboat|ferry crossing',
  },
  controls: [range('缆绳长度', 2.333, 3.539, 0.003, 3.014), range('横渡半角', 18, 39, 1, 32, '°')],
  keywords: '轮渡 摆渡',
  build(g, [L, v]) {
    const h = -0.682,
      x = -2.78
    bench(g, h, 7.862, 7.189)
    pool(g, 0, -0.141, 0, 7.51, 6.868, 0.448)
    rodY(g, iron, x, -0.207, 0, 0.13, 0.932)
    ring(g, brass, x, 0.239, 0, 0.194, 0.125, 0.163).rotation.x = -PI / 2
    const p = group(g)
    const body = group(p)
    body.rotation.x = -PI / 2
    polygon(
      body,
      orange,
      [
        [0, 0],
        [0.466, 0.437],
        [1.869, 0.398],
        [2.269, 0.174],
        [2.269, -0.174],
        [1.869, -0.398],
        [0.466, -0.437],
      ],
      -0.082,
      0.337
    )
    polygon(
      body,
      iron,
      [
        [0.179, 0],
        [0.557, 0.354],
        [1.837, 0.322],
        [2.185, 0.098],
        [2.185, -0.098],
        [1.837, -0.322],
        [0.557, -0.354],
      ],
      0.092,
      0.036
    )
    for (const i of [0.655, 1.311]) box(p, brass, i, 0.179, 0, 0.301, 0.141, 0.689)
    rodY(p, bright, 0, 0.111, 0, 0.061, 0.313)
    const cable = strut(g, dark, [x, 0.244, 0], [0, 0.244, 0], 0.041)
    const rudder = group(p, 2.339, 0, 0)
    box(rudder, dark, 0.259, -0.174, 0, 0.493, 0.399, 0.069)
    rodY(rudder, bright, 0, 0, 0, 0.052, 0.488)
    box(p, steel, 2.223, 0.124, 0, 0.105, 0.084, 0.163)
    ring(p, brass, 2.339, 0.124, 0, 0.087, 0.06, 0.108, 0.006).rotation.x = -PI / 2
    const streams = Array.from({ length: 9 }, (_, i) =>
      flow(
        g,
        [
          [-3.735, -0.118, (i - 4) * 0.732],
          [3.736, -0.118, (i - 4) * 0.732],
        ],
        { count: 9, r: 0.042 }
      )
    )
    return {
      move(t) {
        const a = v * deg * sin(t),
          u = 0.302 * cos(t)
        p.position.set(x + L * cos(a), 0, L * sin(a))
        p.rotation.y = u
        rudder.rotation.y = -1.984 * u
        cable.join(
          [x + 0.207 * cos(a), 0.244, 0.207 * sin(a)],
          [p.position.x - 0.066 * cos(a), 0.244, p.position.z - 0.066 * sin(a)]
        )
        for (const s of streams) s(2 * t)
      },
      labels: [tag('锚点', g, x, 0.257, 0, -1), tag('船舵', rudder, 0.271, 0, 0.021)],
      metric: '船首横渡距离 ' + round(2 * L * sin(v * deg)),
    }
  },
})
