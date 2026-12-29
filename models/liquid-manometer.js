import {
  PI,
  sin,
  xy,
  model,
  range,
  pick,
  bench,
  box,
  rodY,
  tag,
  brass,
  dark,
  steel,
  iron,
  glass,
  water,
} from '../lib/solid.js'
import { socket, pipe, visual } from '../lib/flow.js'
import { bandY } from '../lib/pumps.js'

export default model({
  refs: [498, 501],
  cat: '量具',
  facets: {
    motion: ['状态变化 → 位移', '流体 → 流体'],
    purpose: ['计数与测量'],
    scene: ['仪器仪表', '管道系统'],
    also: ['水力'],
  },
  title: '液柱压力计',
  type: '压力差 → 液面高差',
  desc: '两臂相通，左侧液面下降多少，等截面的右侧就上升多少。两侧上方的压力差可以从液面高差读出。',
  detail:
    '普通压力计的一臂连待测介质，另一臂接大气。气压计的长管上端封闭，短管口受大气压力。模型用蓝色液体表示液柱，刻线表示相对高度，未给出绝对压强。',
  english: {
    title: 'Liquid manometer',
    summary:
      'The liquid falls in one leg and rises equally in the other. The height difference shows the pressure difference.',
    detail:
      'The two legs have equal cross sections. In the manometer, one leg connects to the measured fluid and the other to the atmosphere. In the barometer, the long leg is sealed and the short one is open to air. Blue represents liquid. The scale shows relative height only.',
    aliases: { 498: 'U-tube manometer', 501: 'Liquid barometer' },
    keywords: 'mercury|barometer|pressure difference',
  },
  controls: [
    pick('参照端', ['大气侧开口', '封闭长管']),
    range('波动幅度', 0.279, 0.957, 0.003, 0.681),
    range('两管间距', 0.811, 1.546, 0.003, 1.192),
  ],
  aliases: { 498: 'U 形管压力计', 501: '液柱气压计' },
  presets: { 501: [1, 0.483, 0.889] },
  keywords: '水银 气压表 压差计',
  build(g, [vacuum, A, D]) {
    const h = -3.068,
      R = D / 2,
      Y = -1.786
    bench(g, h, 4.667)
    box(g, dark, 0, -0.102, -0.475, 2.928, 5.932, 0.223)
    for (const i of [-1, 1]) box(g, steel, i * 1.408, -0.131, -0.331, 0.094, 5.842, 0.158)
    for (let i = -6; i <= 12; i++) {
      const k = i % 5 === 0
      box(
        g,
        k ? brass : steel,
        R + 0.348,
        i * 0.191,
        -0.353,
        k ? 0.334 : 0.147,
        k ? 0.034 : 0.021,
        0.091,
        0.004
      )
    }
    const path = Array.from({ length: 49 }, (_, i) => [...xy(0, Y, R, PI + (PI * i) / 48), 0])
    pipe(g, path, 0.138)
    visual(pipe(g, path, 0.093, water))
    const columns = []
    for (const i of [-1, 1]) {
      const t = i < 0 && vacuum ? 0.601 : 2.503
      bandY(g, glass, i * R, (Y + t) / 2, 0, 0.138, 0.11, t - Y)
      socket(g, i * R, t, 0, 0.148)
      for (const y of [Y + 0.246, t - 0.289]) {
        box(g, steel, i * R, y, -0.229, 0.099, 0.092, 0.258)
        bandY(g, iron, i * R, y, 0, 0.177, 0.139, 0.089)
      }
      columns.push(visual(rodY(g, water, i * R, 0, 0, 0.102, 1)))
    }
    if (vacuum) rodY(g, iron, R, 2.581, 0, 0.154, 0.103)
    else
      pipe(
        g,
        [
          [-R, 2.513, 0],
          [-R - 0.096, 2.724, 0],
          [-R - 0.991, 2.729, 0],
        ],
        0.117,
        steel
      )
    return {
      move(t) {
        const d = vacuum ? 0.986 + A * 0.412 * sin(t) : A * sin(t)
        for (const [j, o] of columns.entries()) {
          const a = (2 * j - 1) * d + (vacuum ? 0.174 : 0.392)
          o.position.y = (Y + a) / 2
          o.scale.y = a - Y
        }
      },
      labels: [
        tag(vacuum ? '开口端' : '测压端', g, -R, vacuum ? 0.609 : 2.55, 0.141, -1),
        tag(vacuum ? '封闭端' : '开口端', g, R, 2.526, 0.152),
      ],
      metric: '两臂等截面',
    }
  },
})
