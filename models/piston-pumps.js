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
  bench,
  box,
  rodY,
  rodX,
  pin,
  bore,
  disc,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  paint,
  glass,
  water,
} from '../lib/solid.js'
import { barrel, checkValve, bandY, bellows, diaphragm } from '../lib/pumps.js'
import { flow, pipe, socket, visual } from '../lib/flow.js'
import { connecting } from '../lib/linkage.js'

function foundation(g, h, width = 5.011) {
  bench(g, h, width, 3.274)
  box(g, paint, 0, h + 0.073, 0, width - 0.419, 0.149, 1.697)
}
function intake(g, x, y, h) {
  rodY(g, glass, x, (y + h) / 2, 0, 0.191, y - h)
  socket(g, x, h + 0.217, 0, 0.199)
  return flow(
    g,
    [
      [x, h + 0.159, 0],
      [x, y - 0.14, 0],
      [x, y + 0.334, 0],
    ],
    { count: 8, r: 0.051 }
  )
}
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
const lift = model(
  [448, 449],
  '水泵',
  '提水活塞泵',
  '活塞升降 → 逐次提水',
  '上行时底阀打开、活塞阀合上，活塞托着上方的水升起。下行时两阀交换状态，水穿过活塞进入上腔。',
  '从剖面观察两只金色阀片，它们随活塞方向交替启闭。封闭型的杆从缸盖穿过，出水管另加一只止回阀。蓝色流点用来标记水的去向。',
  [
    pick('出水结构', ['开口出水', '封闭止回']),
    range('总行程', 0.766, 1.732, 0.003, 1.468),
    range('活塞半径', 0.493, 0.706, 0.003, 0.607),
  ],
  (g, [covered, L, r]) => {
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
  { aliases: { 448: '开口提水泵', 449: '封闭提水泵' }, presets: { 449: [1, 1.468, 0.607] }, angle: 208 }
)

const force = model(
  [450, 451],
  '水泵',
  '单作用压水泵',
  '活塞下行 → 压水',
  '实心活塞抬起时从底部吸水，下降时把水压进侧面的管路。出水阀阻止水倒流。',
  '在出水端装上空气室，下降行程会把一部分水暂存在里面，上行时压缩空气继续推动水流。可以在同一个相位切换配置，比较出口的流点。',
  [
    pick('出口缓冲', ['直接排水', '接空气室']),
    range('活塞行程', 0.944, 1.91, 0.003, 1.568),
    range('缸径', 0.792, 1.311, 0.003, 1.14),
  ],
  (g, [c, L, D]) => {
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
  { aliases: { 450: '双阀压水泵', 451: '空气室压水泵' }, presets: { 451: [1, 1.568, 1.14] }, angle: 140 }
)

const double = model(
  452,
  '水泵',
  '双作用活塞泵',
  '双向行程 → 交替排水',
  '活塞把缸体分成上下两腔。一侧吸入的同时，另一侧排出。活塞换向，四个止回阀一起交换开闭状态。',
  '看左右两列阀片。左边两只都允许水进入气缸，右边两只都让水流向出口。活塞杆占据上腔的一部分面积，两个半程排量略有差别。',
  [range('活塞行程', 1.103, 1.949, 0.003, 1.673), range('缸体半径', 0.457, 0.763, 0.003, 0.625)],
  (g, [L, r]) => {
    const h = -2.834,
      D = L / 2 + 0.702
    foundation(g, h, 5.731)
    barrel(g, 0, 0, 0, r, 2 * D)
    bandY(g, iron, 0, D + 0.061, 0, r + 0.132, 0.117, 0.131)
    rodY(g, iron, 0, -D - 0.063, 0, r + 0.132, 0.123)
    box(g, dark, 0, (-D + h) / 2, 0, 0.721, -D - h, 0.747)
    const p = group(g)
    rodY(p, orange, 0, 0, 0, r - 0.017, 0.313)
    rodY(p, bright, 0, 1.544, 0, 0.091, 3.079)
    rodX(p, dark, 0, 3.019, 0, 0.101, 0.659)
    const valves = []
    for (const s of [-1, 1]) {
      const x = 1.774 * s
      for (const i of [-1, 1]) {
        const y = (D - 0.268) * i
        const path = [
          [s * r, y, 0],
          [s * 1.076, y, 0],
          [s * 1.244, y + s * 0.324, 0],
          [s * 1.36, y + s * 0.512, 0],
          [x, y + s * 0.513, 0],
        ]
        pipe(g, path, 0.153)
        const v = checkValve(g, s * 1.224, y + s * 0.247, 0, 0.119, 0.243, 0.125)
        valves.push({ v, dir: -i * s, flow: flow(g, s > 0 ? path : path.reverse(), { r: 0.041 }) })
      }
      const y0 = s < 0 ? h + 0.093 : -D + 0.777,
        y1 = s > 0 ? D + 0.927 : D - 0.764
      rodY(g, glass, x, (y1 + y0) / 2, 0, 0.166, y1 - y0)
      socket(g, x, s < 0 ? y0 + 0.116 : y1, 0, 0.177)
    }
    return {
      move(t) {
        const v = Math.tanh(5 * cos(t))
        p.position.y = (L / 2) * sin(t)
        for (const a of valves) {
          a.v.lift(max(0, -a.dir * v))
          a.flow(t * 3, a.dir * v < -0.08)
        }
      },
      labels: [tag('进水侧', g, -1.773, 0.167, 0.163, -1), tag('出水侧', g, 1.774, 0.115, 0.163)],
      metric: '一周期两次排水',
    }
  }
)

const pair = model(
  [453, 465],
  '水泵',
  '摇梁双泵',
  '摇摆 → 交替吸排',
  '摇梁两端分别拉动一个泵腔。左侧扩张吸入时，右侧压缩排水。半个周期后两者互换。',
  '切换风箱和活塞两种泵腔，观察同一个摇梁怎样分配行程。两根短连杆允许摇梁端点沿圆弧移动，同时让泵腔上盖沿竖直方向运动。',
  [
    pick('泵腔形式', ['折叠风箱', '双活塞']),
    range('摇梁半长', 1.214, 1.823, 0.003, 1.574),
    range('摆角', 8, 16, 1, 13, '°'),
  ],
  (g, [kind, D, v]) => {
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
  { aliases: { 453: '双风箱泵', 465: '平衡双泵' }, presets: { 465: [1, 1.754, 15] } }
)

const membrane = model(
  454,
  '水泵',
  '隔膜压水泵',
  '柔性变形 → 吸水排水',
  '圆形隔膜的边缘固定，中心随推杆上下起伏。膜片把驱动件隔在水腔外，腔内体积改变时两只阀门交替打开。',
  '观察橙色膜片。中间被推杆带动，外圈始终留在夹紧环处。这里用光滑曲面近似弹性挠曲，展示泵腔变化，不计算膜片的应力。',
  [range('中心挠度', 0.165, 0.507, 0.003, 0.384), range('夹环半径', 0.915, 1.452, 0.003, 1.212)],
  (g, [a, r]) => {
    const h = -2.456
    foundation(g, h, 5.965)
    barrel(g, 0, -0.631, 0, r, 1.239)
    const skin = diaphragm(g, 0, 0, 0, r, orange, 0.17)
    bandY(g, steel, 0, 0, 0, r + 0.148, r + 0.001, 0.136)
    const p = group(g)
    disc(p, brass, 0, 0, 0, 0.169, 0.145, 56).rotation.x = -PI / 2
    rodY(p, bright, 0, 0.994, 0, 0.086, 2.037)
    rodX(p, dark, 0, 1.999, 0, 0.139, 0.821)
    bandY(g, dark, 0, 1.028, 0, 0.262, 0.098, 0.261)
    box(g, paint, 0, 0.501, -r - 0.206, 0.254, 1.308, 0.249)
    box(g, iron, 0, 1.046, -r * 0.5 - 0.202, 0.195, 0.157, r + 0.081)
    const inlet = checkValve(g, 0, -1.246, 0, 0.167, r + 0.125)
    const stream = intake(g, 0, -1.246, h)
    const pipepath = [
      [r, -0.895, 0],
      [1.842, -0.896, 0],
      [2.124, -0.774, 0],
      [2.13, -0.443, 0],
      [2.13, 0.947, 0],
    ]
    pipe(g, pipepath, 0.189)
    const jet = flow(g, pipepath, { count: 12 })
    const out = checkValve(g, 2.132, -0.253, 0, 0.142, 0.263)
    return {
      move(t) {
        const v = a * sin(t),
          w = Math.tanh(5 * cos(t))
        p.position.y = v
        skin.lift(v)
        inlet.lift(max(w, 0))
        out.lift(max(-w, 0))
        stream(3 * t, w > 0.019)
        jet(3 * t, w < -0.019)
      },
      labels: [tag('柔性膜片', skin, -r * 0.873, 0.041, 0.448, -1), tag('排出阀', out, 0, 0.071, 0.149)],
    }
  }
)
export default [lift, force, double, pair, membrane]
