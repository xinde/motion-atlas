import {
  PI,
  TAU,
  cos,
  sin,
  tan,
  sqrt,
  xy,
  max,
  min,
  face,
  group,
  model,
  pick,
  range,
  round,
  bench,
  post,
  pin,
  pulley,
  slotted,
  box,
  disc,
  tag,
  bore,
  orange,
  steel,
  iron,
  brass,
  bright,
} from '../lib/solid.js'
import { connecting, Xguide } from '../lib/linkage.js'

export default model({
  refs: [185, 171],
  cat: '配气',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['配气与控流', '换向', '行程调节'],
    scene: ['发动机'],
    also: ['连杆'],
  },
  title: '双偏心换向滑环',
  type: '两路偏心运动 → 可调阀程',
  desc: '两根偏心杆牵引同一条槽的两端。移动滑环，改变滑块在槽内的位置，输出方向和行程也随之改变。',
  detail:
    '把换向位置从一端慢慢调到另一端，观察阀杆的相位怎样改变。中间位置两股运动大致抵消，仍能看到有限杆长引起的小幅残余行程。原书中的弯槽在这里用直槽近似，船用预设另加摆动导向。',
  english: {
    title: 'Double eccentric reverser',
    summary:
      'Two eccentric rods drive opposite ends of a slot. Shift the block along the slot to vary stroke and direction.',
    detail:
      'Move the reversing control from end to end and watch the valve stem change phase. At midposition the two motions nearly cancel. The finite rod lengths leave a small residual stroke. A straight slot approximates the curved one in the drawing, and the marine preset adds a rocking guide.',
    aliases: { 171: 'Marine eccentric gear', 185: 'Locomotive valve gear' },
    keywords: 'steam engine|slider-crank',
  },
  controls: [
    range('换向位置', -100, 100, 1, 76, '%'),
    range('偏心半径', 0.284, 0.554, 0.005, 0.454),
    pick('导向', ['机车滑环', '船用摆杆']),
  ],
  aliases: { 171: '船用双偏心配气', 185: '机车滑环配气' },
  presets: { 171: [-67, 0.414, 1] },
  keywords: '蒸汽机 连杆滑块',
  build(g, [v, r, k]) {
    const A = [-2.574, 0],
      L = 3.588,
      H = 1.57,
      Y = v * 0.00633,
      h = -2.71
    bench(g, h, 8.256, 4.61)
    post(g, ...A, h, -1.924, -1.231)
    post(g, ...A, h, 0.637, 0.945)
    pin(g, ...A, -0.166, 0.455, 0.103, 0)
    const rods = [-1, 1].map(i => {
      const z = i * 0.68 - 0.713
      const eccentric = pulley(g, ...A, z, r + 0.329, i > 0 ? orange : iron, 0.223, 0)
      pin(eccentric, r, 0, i < 0 ? 0.107 : -0.422, i < 0 ? 0.422 : -0.107, 0.092, i < 0 ? 1 : -1)
      const rod = connecting(g, steel, L, z - i * 0.321, 0.177)
      pin(rod, L, 0, -0.112, 0.594 - (z - i * 0.321))
      return { i, rod, eccentric }
    })
    const bar = slotted(g, brass, H * 2, 0.449, 0.224, 0.171, 0.343, 2 * H - 0.343, 0.118, [
      [0, 0, bore],
      [2 * H, 0, bore],
    ])
    const valve = group(g)
    pin(valve, 0, 0, 0.312, 1.093, 0.092)
    box(valve, steel, 1.435, 0, 0.927, 3.326, 0.202, 0.207)
    box(valve, orange, 3.05, 0, 0.927, 0.182, 0.513, 0.296)
    Xguide(g, 2.761, 0, h, 0.927)
    let rocker
    if (k) {
      rocker = slotted(g, iron, 2.367, 1.436, 0.212, 0.124, 1.267, 2.253, 0.136)
      post(g, 0.964, -1.483, h, 1.18, 1.713, 0.104, 0.198, 0.21)
      disc(valve, bright, 0, 0, 1.341, 0.116, 0.481)
    }
    function solve(t) {
      const a = xy(...A, r, t + PI / 2),
        b = xy(...A, r, t - PI / 2)
      function X(P, u, i) {
        return P[0] + sqrt(L * L - (Y + i * H * cos(u) - P[1]) ** 2) + i * H * sin(u)
      }
      let l = -1.04,
        r1 = 1.04
      for (let j = 0; j < 24; j++) {
        const u = (l + r1) * 0.5
        if (X(a, u, -1) - X(b, u, 1) > 0) l = u
        else r1 = u
      }
      const u = (l + r1) / 2,
        x = X(a, u, -1)
      const p = [x + H * sin(u), Y - H * cos(u)],
        q = [x - H * sin(u), Y + H * cos(u)]
      return { p, q, a, b, v: x + Y * tan(u) }
    }
    const span = Array.from({ length: 72 }, (_, i) => solve((i * TAU) / 72).v)
    return {
      move(t) {
        const { p, q, a, b, v } = solve(t)
        for (const { i, rod, eccentric } of rods) {
          eccentric.rotation.z = t - (i * PI) / 2
          face(rod, i === -1 ? a : b, i === -1 ? p : q)
        }
        face(bar, p, q)
        valve.position.x = v
        if (k) face(rocker, [0.964, -1.483], [v, 0])
      },
      labels: [tag('偏心盘', rods[1].eccentric, 0, 0, 0.284, -1), tag('滑环', bar, 0.396, 0, 0.141, 1, 1)],
      metric: '阀杆行程 ' + round(max(...span) - min(...span), 3),
    }
  },
})
