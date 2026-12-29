import {
  PI,
  sin,
  cos,
  max,
  round,
  model,
  range,
  pick,
  group,
  rodY,
  rodX,
  tag,
  orange,
  dark,
  bright,
  steel,
  glass,
  water,
} from '../lib/solid.js'
import { barrel, checkValve, bandY } from '../lib/pumps.js'
import { flow, pipe, socket, visual } from '../lib/flow.js'
import { foundation, intake } from '../lib/assemblies/pump-inlet.js'

function tank(g, x, y, r) {
  const p = group(g, x, y, 0)
  bandY(p, glass, 0, 0, 0, r, r - 0.051, 1.447)
  for (const i of [-1, 1]) bandY(p, steel, 0, i * 0.719, 0, r + 0.044, 0.192, 0.134)
  const fluid = visual(rodY(p, water, 0, 0, 0, r - 0.062, 1))
  fluid.lift = a => {
    fluid.scale.y = a
    fluid.position.y = -0.646 + a * 0.5
  }
  return fluid
}

export default model({
  refs: [450, 451],
  cat: '水泵',
  facets: {
    motion: ['机械运动 → 流体'],
    purpose: ['泵送'],
    scene: ['供水与灌溉', '泵与压缩机'],
    also: ['活塞'],
  },
  title: '单作用压水泵',
  type: '活塞下行 → 压水',
  desc: '实心活塞抬起时从底部吸水，下降时把水压进侧面的管路。出水阀阻止水倒流。',
  detail:
    '在出水端装上空气室，下降行程会把一部分水暂存在里面，上行时压缩空气继续推动水流。可以在同一个相位切换配置，比较出口的流点。',
  english: {
    title: 'Single-acting force pump',
    summary:
      'A solid piston draws in water from below as it rises, then forces it into the side pipe on the downstroke.',
    detail:
      'The outlet valve prevents backflow. Add an air chamber to store some water during the downstroke. Compressed air then sustains discharge as the piston rises. Switch configurations at the same phase and compare the flow markers at the outlet.',
    aliases: { 450: 'Two-valve force pump', 451: 'Air vessel pump' },
  },
  controls: [
    pick('出口缓冲', ['直接排水', '接空气室']),
    range('活塞行程', 0.944, 1.91, 0.003, 1.568),
    range('缸径', 0.792, 1.311, 0.003, 1.14),
  ],
  aliases: { 450: '双阀压水泵', 451: '空气室压水泵' },
  presets: { 451: [1, 1.568, 1.14] },
  angle: 140,
  build(g, [c, L, D]) {
    const x = -0.957,
      r = D / 2,
      h = -2.877,
      Y = -0.475,
      B = Y - L / 2 - 0.654,
      U = Y + L / 2 + 0.327
    foundation(g, h, 5.567)
    barrel(g, x, (B + U) / 2, 0, r, U - B)
    const lower = checkValve(g, x, B, 0, 0.181, r + 0.091)
    const inlet = intake(g, x, B, h)
    bandY(g, steel, x, U + 0.047, 0, r + 0.085, 0.1, 0.115)
    const p = group(g, x)
    rodY(p, orange, 0, 0, 0, r - 0.025, 0.274)
    rodY(p, steel, 0, 0, 0, r - 0.012, 0.119)
    rodY(p, bright, 0, 1.255, 0, 0.084, 2.509)
    rodX(p, dark, 0, 2.49, 0, 0.104, 0.82)
    const X = 1.018,
      y = B + 0.271
    const start = [
      [x + r, y, 0],
      [X - 0.346, y, 0],
      [X, y + 0.11, 0],
      [X, y + 0.852, 0],
      [X, -0.471, 0],
    ]
    const end = [
      [X, 1.072, 0],
      [X, 1.689, 0],
      [X + 0.775, 1.692, 0],
    ]
    pipe(g, start, 0.166)
    const valve = checkValve(g, X, y + 0.561, 0, 0.122, 0.235)
    let chamber
    if (c) chamber = tank(g, X, 0.321, 0.489)
    else rodY(g, glass, X, 0.315, 0, 0.172, 1.636)
    pipe(g, end, 0.171)
    socket(g, ...end.at(-1), 0.183, 'x')
    const out = flow(g, start),
      spout = flow(g, c ? end : [start.at(-1), [X, 0.321, 0], ...end])
    return {
      move(t) {
        const v = Math.tanh(5 * cos(t))
        p.position.y = Y + (L / 2) * sin(t)
        lower.lift(max(v, 0))
        valve.lift(max(-v, 0))
        inlet(3 * t, v > 0.054)
        out(3 * t, v < -0.054)
        spout(3 * t, c || v < -0.054)
        chamber?.lift(0.648 - 0.225 * sin(t))
      },
      labels: [tag('压水活塞', p, 0, 0.044, r, -1), tag('出水阀', valve, 0, 0.065, 0.181)],
      metric: '每次几何排量 ' + round((PI * D * D * L) / 4),
    }
  },
})
