import {
  TAU,
  cos,
  round,
  model,
  range,
  pick,
  group,
  bench,
  box,
  rodY,
  rodX,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  water,
} from '../lib/solid.js'
import { flow, visual, pipe } from '../lib/flow.js'
import { barrel } from '../lib/pumps.js'

export default model({
  refs: [466, 467],
  cat: '水力',
  facets: {
    motion: ['直线 → 直线', '流体 → 流体'],
    purpose: ['增力', '升降'],
    scene: ['金属加工', '起重搬运', '汽车'],
    also: ['活塞'],
  },
  title: '液压增力装置',
  type: '小活塞长行程 → 大活塞短行程',
  desc: '小活塞压下，等体积的液体推动面积更大的活塞。输出力变大，输出端走过的距离相应缩短。',
  detail:
    '两端压强相等时，理想增力倍数等于面积比，也就是直径比的平方。切换到千斤顶，固定的是柱塞，带托爪的外套向上移动。动画展示一次压送和回流，忽略液体压缩与摩擦。',
  english: {
    title: 'Hydraulic press and jack',
    summary:
      'The small piston pushes fluid under a larger piston, which delivers greater force over a shorter stroke.',
    detail:
      'At equal pressure the ideal force ratio equals the area ratio, or the square of the diameter ratio. In jack mode the plunger stays fixed and the outer sleeve lifts the claw. The cycle shows delivery and return, ignoring fluid compression and friction.',
    aliases: { 466: 'Hydraulic press', 467: 'Hydraulic jack' },
    keywords: 'hydraulic jack|Pascal’s law|hydraulic press',
  },
  controls: [
    pick('装配', ['液压机', '移动套筒千斤顶']),
    range('活塞直径比', 1.5, 3.5, 0.1, 2.2, '×'),
    range('压入行程', 0.876, 1.656, 0.003, 1.467),
  ],
  aliases: { 466: '液压机', 467: '液压千斤顶' },
  presets: { 467: [1, 1.7, 1.488] },
  keywords: '千斤顶 帕斯卡 液压压机',
  build(g, [jack, k, d]) {
    const h = -2.419,
      x = -1.643,
      X = 1.117,
      r = 0.219,
      R = k * r,
      B = h + 0.297,
      Y = B + 0.386
    bench(g, h, 6.641, 3.604)
    barrel(g, x, Y + d / 2, 0, r, d + 0.563)
    rodY(g, dark, x, h + 0.204, 0, r + 0.182, 0.408)
    const plunger = group(g, x)
    rodY(plunger, orange, 0, 0, 0, r - 0.014, 0.209)
    rodY(plunger, steel, 0, 1.147, 0, 0.09, 2.289)
    rodX(plunger, dark, 0, 2.263, 0, 0.111, 0.923)
    const channel = [
      [x, B + 0.201, 0],
      [x + 0.561, B + 0.201, 0],
      [X - 0.237, B + 0.201, 0],
      [X, B + 0.201, 0],
    ]
    pipe(g, channel, 0.115)
    const stream = flow(g, channel, { fill: 0.075, count: 11, r: 0.043 })
    const q = group(g, X)
    rodY(g, dark, X, h + 0.158, 0, R + 0.228, 0.316)
    if (jack) {
      rodY(g, steel, X, B + 0.891, 0, R, 1.743)
      barrel(q, 0, B + 1.144, 0, R + 0.023, 1.59)
      rodY(q, orange, 0, B + 2.097, 0, R + 0.186, 0.319)
      box(q, brass, R + 0.344, B + 0.498, 0, 0.618, 0.217, 0.664)
      box(q, brass, R + 0.627, B + 0.572, 0, 0.148, 0.311, 0.701)
    } else {
      barrel(g, X, B + 0.817, 0, R, 1.628)
      rodY(q, brass, 0, Y + 0.021, 0, R - 0.011, 0.223)
      rodY(q, steel, 0, Y + 0.922, 0, R * 0.739, 1.701)
      rodY(q, orange, 0, Y + 1.822, 0, R + 0.209, 0.189)
      for (const i of [-1, 1]) rodY(g, iron, X + i * 1.24, -0.388, 0, 0.104, 4.035)
      box(g, dark, X, 1.673, 0, 2.786, 0.293, 1.456)
    }
    const yellow = visual(rodY(g, water, x, Y, 0, r - 0.017, 1))
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t)
        plunger.position.y = Y + d * (1 - u)
        q.position.y = (d * u) / (k * k)
        yellow.position.y = B + 0.202 + (d * (1 - u)) / 2
        yellow.scale.y = 0.165 + d * (1 - u)
        stream(4 * TAU * u)
      },
      labels: [
        tag('小柱塞', plunger, 0, 0.27, 0.139, -1),
        tag(jack ? '移动外套' : '压台', q, 0, jack ? B + 2.09 : Y + 1.876, R + 0.179),
      ],
      metric: '理想增力 ' + round(k * k) + ' 倍 · 输出行程 ' + round(d / (k * k), 3),
    }
  },
})
