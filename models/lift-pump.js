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
  box,
  rodY,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
} from '../lib/solid.js'
import { barrel, checkValve, bandY } from '../lib/pumps.js'
import { flow, pipe, socket } from '../lib/flow.js'
import { foundation, intake } from '../lib/assemblies/pump-inlet.js'

export default model({
  refs: [448, 449],
  cat: '水泵',
  facets: {
    motion: ['机械运动 → 流体'],
    purpose: ['泵送', '升降'],
    scene: ['供水与灌溉', '泵与压缩机'],
    also: ['活塞'],
  },
  title: '提水活塞泵',
  type: '活塞升降 → 逐次提水',
  desc: '上行时底阀打开、活塞阀合上，活塞托着上方的水升起。下行时两阀交换状态，水穿过活塞进入上腔。',
  detail:
    '从剖面观察两只金色阀片，它们随活塞方向交替启闭。封闭型的杆从缸盖穿过，出水管另加一只止回阀。蓝色流点用来标记水的去向。',
  english: {
    title: 'Lift pump',
    summary:
      'The rising piston lifts the water above it and draws in more below. On the downstroke water passes through it.',
    detail:
      'Watch the gold valves in the cutaway. As the piston rises the foot valve opens and the piston valve closes. On descent they swap roles. In the sealed version the rod passes through the cylinder head and a third check valve protects the outlet. Blue dots trace the flow.',
    aliases: { 448: 'Open lift pump', 449: 'Sealed lift pump' },
  },
  controls: [
    pick('出水结构', ['开口出水', '封闭止回']),
    range('总行程', 0.766, 1.732, 0.003, 1.468),
    range('活塞半径', 0.493, 0.706, 0.003, 0.607),
  ],
  aliases: { 448: '开口提水泵', 449: '封闭提水泵' },
  presets: { 449: [1, 1.468, 0.607] },
  angle: 208,
  build(g, [covered, L, r]) {
    const h = -2.719,
      Y = -0.287,
      a = L / 2,
      B = Y - a - 0.632,
      U = Y + a + 0.731
    foundation(g, h)
    barrel(g, 0, (U + B) / 2, 0, r, U - B)
    const foot = checkValve(g, 0, B, 0, 0.184, r + 0.112)
    const inlet = intake(g, 0, B, h)
    const p = group(g)
    const shuttle = checkValve(p, 0, 0, 0, 0.139, r - 0.018, 0.145)
    bandY(p, orange, 0, -0.114, 0, r - 0.021, 0.184, 0.132)
    for (const i of [-1, 1]) rodY(p, steel, i * 0.281, 0.176, 0, 0.049, 0.419)
    box(p, brass, 0, 0.397, 0, 0.679, 0.109, 0.128, 0.023)
    rodY(p, bright, 0, 1.815, 0, 0.076, 2.833)
    rodY(p, dark, 0, 3.209, 0, 0.162, 0.152)
    if (covered) bandY(g, dark, 0, U + 0.047, 0, r + 0.128, 0.099, 0.138)
    const x = 1.746,
      y = U - 0.216
    const spout = [
      [r, y, 0],
      [x - 0.267, y, 0],
      [x, y + 0.074, 0],
      [x, y + 0.264, 0],
      [x, y + 0.734, 0],
      [x, y + 1.179, 0],
    ]
    const path = covered
      ? spout
      : [
          [r, y, 0],
          [1.53, y, 0],
          [1.944, y - 0.164, 0],
        ]
    pipe(g, path, 0.194)
    socket(g, ...path.at(-1), 0.201, covered ? 'y' : 'x')
    const outlet = covered ? checkValve(g, x, y + 0.663, 0) : null
    const stream = flow(g, path, { count: 9 })
    const passing = flow(
      p,
      [
        [0.089, -0.456, 0],
        [0.074, 0.031, 0],
        [0.103, 0.319, 0],
      ],
      { count: 5, r: 0.046 }
    )
    return {
      move(t) {
        const v = Math.tanh(5 * cos(t)),
          up = max(0, v),
          down = max(-v, 0)
        p.position.y = Y + a * sin(t)
        foot.lift(up)
        shuttle.lift(down)
        outlet?.lift(up)
        inlet(3 * t, up > 0.024)
        stream(3 * t, up > 0.024)
        passing(3 * t, down > 0.024)
      },
      labels: [tag('活塞阀', shuttle, 0.061, 0.066, 0.141, -1), tag('底阀', foot, 0.134, 0.041, 0.146, 1, 1)],
      metric: '每次几何排量 ' + round(PI * r * r * L),
    }
  },
})
