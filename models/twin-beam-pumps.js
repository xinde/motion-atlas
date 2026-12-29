import {
  PI,
  sin,
  cos,
  sqrt,
  max,
  xy,
  face,
  place,
  round,
  deg,
  model,
  range,
  pick,
  group,
  arm,
  post,
  box,
  rodY,
  pin,
  bore,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
  glass,
} from '../lib/solid.js'
import { barrel, checkValve, bellows } from '../lib/pumps.js'
import { connecting } from '../lib/linkage.js'
import { foundation } from '../lib/assemblies/pump-inlet.js'

export default model({
  refs: [453, 465],
  cat: '水泵',
  facets: {
    motion: ['摆动 → 直线', '机械运动 → 流体'],
    purpose: ['泵送', '往复驱动'],
    scene: ['供水与灌溉', '泵与压缩机'],
    also: ['连杆', '活塞'],
  },
  title: '摇梁双泵',
  type: '摇摆 → 交替吸排',
  desc: '摇梁两端分别拉动一个泵腔。左侧扩张吸入时，右侧压缩排水。半个周期后两者互换。',
  detail:
    '切换风箱和活塞两种泵腔，观察同一个摇梁怎样分配行程。两根短连杆允许摇梁端点沿圆弧移动，同时让泵腔上盖沿竖直方向运动。',
  english: {
    title: 'Twin beam pumps',
    summary:
      'As the beam rocks, one pump expands and draws water in while the other contracts and sends water out.',
    detail:
      'Switch between bellows and pistons to see how the beam divides the motion. Short links allow the beam ends to trace arcs while the pump heads move vertically. The two sides exchange roles every half-cycle.',
    aliases: { 453: 'Twin bellows pump', 465: 'Balance pumps' },
  },
  controls: [
    pick('泵腔形式', ['折叠风箱', '双活塞']),
    range('摇梁半长', 1.214, 1.823, 0.003, 1.574),
    range('摆角', 8, 16, 1, 13, '°'),
  ],
  aliases: { 453: '双风箱泵', 465: '平衡双泵' },
  presets: { 465: [1, 1.754, 15] },
  build(g, [kind, D, v]) {
    const h = -2.327,
      Y = 1.576,
      B = -1.198,
      L = 1.464
    foundation(g, h, 6.117)
    post(g, 0, Y, h, -0.981, 0.344)
    const rocker = arm(g, orange, 2 * D, 0.214, 0.186, 0.191, {
      holes: [
        [0, 0, bore],
        [D, 0, bore],
        [2 * D, 0, bore],
      ],
      flat: true,
    })
    const units = [-1, 1].map((i, j) => {
      const x = i * D,
        q = group(g, x)
      rodY(q, steel, 0, 0, 0, 0.556, 0.139)
      for (const side of [-1, 1]) box(q, dark, 0, 0.227, side * 0.245, 0.293, 0.375, 0.174)
      pin(q, 0, 0.348, -0.346, 0.346)
      pin(rocker, 2 * D * j, 0, -0.371, -0.089, 0.104, -1)
      const link = connecting(g, brass, L, -0.015)
      let bag
      if (kind) barrel(g, x, B + 0.839, 0, 0.579, 1.688)
      else bag = bellows(g, x, B, 0, 0.515, 6, iron)
      rodY(g, paint, x, B - 0.089, 0, 0.621, 0.177)
      const valves = []
      for (const s of [-1, 1]) {
        const X = x + s * 0.288
        rodY(g, glass, X, B - 0.594, 0, 0.167, 0.963)
        const valve = checkValve(g, X, B - 0.526, 0, 0.127, 0.216)
        if (s > 0) valve.parent.rotation.z = PI
        valves.push({ valve, s })
      }
      return { x, i, q, link, bag, valves }
    })
    return {
      move(t) {
        const a = v * deg * sin(t)
        place(rocker, xy(0, Y, -D, a), a)
        for (const { x, i, q, link, bag, valves } of units) {
          const P = xy(0, Y, x, a),
            y = P[1] - sqrt(L * L - (P[0] - x) ** 2)
          face(link, [x, y], P)
          q.position.y = y - 0.348
          if (bag) bag.scale.z = q.position.y - B - 0.0695
          for (const { s, valve } of valves) valve.lift(max(0, -i * s * Math.tanh(6 * cos(t))))
        }
      },
      labels: [
        tag('摇梁', rocker, D + 0.511, 0, 0.106),
        tag(kind ? '活塞' : '风箱盖', units[0].q, 0, 0, 0.551, -1),
      ],
      metric: '单腔行程 ' + round(2 * D * sin(v * deg)),
    }
  },
})
