import {
  TAU,
  cos,
  atan2,
  xy,
  face,
  crossing,
  place,
  bench,
  post,
  model,
  range,
  round,
  arm,
  pin,
  bore,
  box,
  disc,
  tag,
  steel,
  orange,
  iron,
  brass,
  dark,
  rope,
} from '../lib/solid.js'
import { crankDisk, connecting } from '../lib/linkage.js'
import { load, sheave } from '../lib/hoist.js'
import { routing, cord } from '../lib/bands.js'

export default model({
  refs: [261],
  cat: '滑轮',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['升降', '往复驱动'],
    scene: ['起重搬运'],
    also: ['起重', '连杆'],
  },
  title: '边摇边收绳机构',
  type: '往复提拉 → 逐次上升',
  desc: '卷筒一面收绳，一面通过曲柄让上方滑轮起落。重物每次落下的距离比提升距离短。',
  detail:
    '把卷筒半径调到零，收绳效果消失，只剩双倍的滑轮往复位移。恢复卷筒后，追踪前后两个低点的高度差。模型连续卷绕两圈后倒序放绳。',
  english: {
    title: 'Rocking windlass',
    summary:
      'A crank raises and lowers the upper pulley as the drum winds in rope. The load gains height with each stroke.',
    detail:
      'Set the drum radius to zero. The load now travels twice as far as the pulley and returns to its starting height. Restore the radius and compare two successive low points. The drum winds two turns, then unwinds in reverse.',
  },
  controls: [range('卷筒有效半径', 0, 0.16, 0.005, 0.115), range('曲柄半径', 0.279, 0.636, 0.003, 0.444)],

  build(g, [r, a]) {
    const A = [0.363, -0.644],
      B = [2.516, 1.836],
      l = 2.411,
      L = 2.364,
      h = -4.492
    bench(g, h, 7.075, 3.98)
    const crank = crankDisk(g, A, a, h, -0.561, 0.564, a + 0.317)
    post(g, ...B, h, -1.099, 0.776)
    const lever = arm(g, steel, 4.088, 0.607, 0.184, 0.138, {
      holes: [
        [0, 0, bore],
        [l, 0, bore],
        [4.088, 0, bore],
      ],
      bush: false,
      flat: true,
    })
    const rod = connecting(g, iron, L, -0.186)
    pin(lever, l, 0, -0.902, 0.12)
    pin(lever, 4.088, 0, -0.124, 1.173)
    box(g, dark, A[0], (h + A[1]) / 2, 1.793, 0.201, A[1] - h, 0.157)
    disc(g, iron, ...A, 1.688, 0.088, 0.048)
    const drum = disc(g, brass, ...A, 1.424, 0.217, 0.478)
    disc(drum, orange, 0.15, 0, 0.246, 0.049, 0.031)
    const wheel = sheave(g, 0, 0, 1.399, 0.41, iron)
    const cable = cord(g, rope, 0.034, 142)
    const mass = load(g, 0, 0, 1.388, 0.725, 0.573)
    function state(t) {
      const P = xy(...A, a, t),
        Q = crossing(B, P, l, L, -1)
      const U = xy(...B, 4.088, atan2(Q[1] - B[1], Q[0] - B[0]))
      const points = [
        [A[0] - 0.19, A[1] + 0.166, 0],
        [...U, 0.453],
        [U[0] - 0.453, -1.307, 0],
      ]
      return { P, Q, U, points, L: routing(points, false).L }
    }
    const s0 = state(0)
    return {
      move(t) {
        const u = TAU * (1 - cos(t)),
          s = state(u)
        crank.rotation.z = u
        drum.rotation.z = (u * r) / 0.217
        face(lever, B, s.Q)
        face(rod, s.P, s.Q)
        place(wheel, s.U, (s.L - s0.L + u * r) / 0.453)
        const H = -1.307 + s.L - s0.L + (u - TAU) * r
        const pts = s.points
        pts[2][1] = H + 0.008
        pts[1][2] = 0.41
        cable.wrap(pts, 1.399)
        place(mass, [s.U[0] - 0.453, H])
      },
      labels: [tag('收绳盘', drum, 0, 0, 0.291), tag('活动滑轮', wheel, 0, 0, 0.367, -1)],
      metric: '每圈净提升 ' + round(r * TAU, 3),
    }
  },
})
