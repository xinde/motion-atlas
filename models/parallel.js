import {
  PI,
  deg,
  cos,
  sin,
  xy,
  face,
  place,
  crossing,
  model,
  pick,
  range,
  group,
  post,
  pin,
  bench,
  arm,
  slotted,
  box,
  rodY,
  tag,
  orange,
  steel,
  brass,
  iron,
  dark,
  paint,
  bright,
  bore,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { cylinder, piston, mountCylinder } from '../lib/cylinder.js'

// The historical parallel motions are approximate. A short transverse
// slot accommodates their residual lateral error without bending a rod.
function follower(g, x, y, span, h, z = 1.213, L = 2 * span + 1.093) {
  const C = y - L,
    p = piston(g, x, C, z, 0.491, L - 0.192)
  cylinder(g, x, C, z, 0.491, span * 2)
  mountCylinder(g, x, C, z, h, span * 2)
  const slot = slotted(p, orange, 0.532, 0, 0.185, 0.132, 0, 0.532, 0.093, [])
  place(slot, [-0.266, L])
  const stem = pin(g, x, y, 0.623, z + 0.145, 0.082)
  return {
    p,
    slot,
    set(q) {
      p.position.y = q[1] - L
      place(stem, q)
    },
  }
}
const watt = model(
  [337, 343, 338, 335, 333],
  '连杆',
  '瓦特近似直线机构',
  '摇梁摆动 → 近似直线',
  '两根长杆各绕自己的固定轴摆动。它们之间的短连杆在中点附近描出接近直线的轨迹。',
  '两条圆弧的横向偏移在中点附近相互抵消。注意橙色短槽内的微小侧移，它保留了几何误差，避免强迫活塞杆横移。图 333、335 的结构采用一种可行的连杆布置，扩展形式用平行四边形放大位移。',
  [
    pick('杆组布置', ['基本形', '立式双杆', '上置半径杆', '平行四边形', '复合摇杆']),
    range('摇梁半摆角', 7, 19, 1, 15, '°'),
  ],
  (g, [k, a]) => {
    const extended = k >= 3,
      H = 0.926,
      R = 2.306,
      v = k === 2 ? -1 : 1
    const A = [-R, H * v],
      B = [R, -H * v],
      h = extended ? -7.479 : -4.611
    bench(g, h, 6.911, 4.127)
    for (const p of [A, B]) post(g, ...p, h, -0.926, 0.139)
    const l = connecting(g, orange, R * (extended ? 2 : 1), 0, 0.185, {
      holes: extended
        ? [
            [0, 0, bore],
            [R, 0, bore],
            [2 * R, 0, bore],
          ]
        : undefined,
      flat: true,
    })
    const r = connecting(g, steel, R, 0)
    const mid = connecting(g, iron, 2 * H, 0.297, 0.159, {
      holes: [
        [0, 0, bore],
        [H, 0, 0.091],
        [2 * H, 0, bore],
      ],
      flat: true,
    })
    pin(l, R, 0, -0.112, 0.425)
    pin(r, R, 0, -0.112, extended ? 0.802 : 0.425)
    const ratio = extended ? 2 : 1,
      rod = follower(
        g,
        extended ? R : 0,
        extended ? -H * v : 0,
        ratio * R * sin((a * PI) / 180) + 0.129,
        h,
        1.68
      )
    const extra = []
    if (extended) {
      extra.push(connecting(g, brass, 2 * H, 0.344), connecting(g, iron, R, 0.693))
      pin(l, 2 * R, 0, -0.096, 0.488)
    } else {
      pin(mid, H, 0, 0.077, 0.289, 0.081, 0)
    }
    if (k === 1 || k === 4) {
      const q = arm(g, dark, 1.487, -0.48, 0.164, 0.148, { bush: false })
      q.position.set(...A, -0.48)
      extra.push(q)
    }
    return {
      move(t) {
        const u = ((v * a * PI) / 180) * sin(t),
          P = xy(...A, R, u),
          Q = crossing(P, B, 2 * H, R, -v)
        face(l, A, P)
        face(r, B, Q)
        face(mid, P, Q)
        if (extended) {
          const D = xy(...A, 2 * R, u),
            K = xy(...Q, R, u)
          face(extra[0], D, K)
          face(extra[1], Q, K)
          rod.set(K)
        } else rod.set([(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2])
        if (k === 1 || k === 4) extra.at(-1).rotation.z = u + PI / 2
      },
      labels: [tag('半径杆', r, R * 0.529, 0, 0.086), tag('活塞', rod.p, 0, 0, 0.516, -1, 1)],
      metric: '位移倍率约 ' + ratio + '×',
    }
  },
  {
    aliases: {
      337: '短连杆中点导向',
      343: '立式双半径杆',
      338: '上置半径杆',
      335: '平行四边形导向',
      333: '复合摇杆导向',
    },
    presets: { 343: [1, 15], 338: [2, 12], 335: [3, 14], 333: [4, 16] },
    keywords: '瓦特连杆 发动机',
  }
)

const vertical = model(
  [332, 336],
  '连杆',
  '侧杠杆船机导向',
  '侧梁摆动 → 活塞杆升降',
  '下方长梁和上方等长的导向杆同步摆动。竖直连杆把上下一对铰点连在一起。',
  '船机用两侧低置杠杆降低主梁位置。模型将两侧机构展开，显示同向平移和附加导向。横头短槽吸收圆弧在水平方向的偏移。',
  [range('摆动半角', 6, 18, 1, 14, '°'), pick('导向形式', ['中间拉杆', '端部摇轴'])],
  (g, [a, k]) => {
    const x = -1.822,
      L = 3.529,
      H = 2.862,
      A = [x, -1.139],
      B = [x, A[1] + H],
      h = -6.048
    bench(g, h, 6.011, 3.875)
    const span = k ? L : L * 0.61
    const ends = [A, B].map((p, j) => {
      post(g, ...p, h, j ? -1.212 : -0.709, 0.138)
      const b = arm(g, j ? steel : orange, L, 0, 0.174, 0.134, {
        holes: k
          ? [
              [0, 0, bore],
              [L, 0, bore],
            ]
          : [
              [0, 0, bore],
              [span, 0, bore],
              [L, 0, bore],
            ],
        flat: true,
        bush: false,
      })
      pin(b, span, 0, -0.118, 0.472)
      if (!j && !k) pin(b, L, 0, -0.121, 0.615, 0.081, 0)
      return b
    })
    const link = connecting(g, iron, H, 0.321)
    if (k) pin(link, 0, 0, 0.235, 0.297, 0.079, 0)
    const out = follower(g, x + L - 0.059, A[1], L * sin((a * PI) / 180) + 0.03, h)
    return {
      move(t) {
        const v = ((a * PI) / 180) * sin(t)
        place(ends[0], A, v)
        place(ends[1], B, v)
        face(link, xy(...A, span, v), xy(...B, span, v))
        out.set(xy(...A, L, v))
      },
      labels: [tag('侧杠杆', ends[0], 1.277, 0, 0.103, -1), tag('导向杆', ends[1], 2.247, 0, 0.079)],
    }
  },
  { aliases: { 332: '中间拉杆侧梁', 336: '端部摇轴侧梁' }, presets: { 336: [15, 1] } }
)

const scott = model(
  339,
  '连杆',
  '斯科特直线机构',
  '横向滑动 → 竖直运动',
  '长杆的一端沿水平槽移动，中点由一根恰好半长的杆约束，另一端便沿竖直直线运动。',
  '固定铰点、水平滑销和垂直滑销落在同一个直角三角形上。短杆是斜边的中线，长度等于斜边的一半。这组约束使两条轨迹严格垂直。',
  [range('半杆长', 1.258, 1.962, 0.004, 1.61), range('角度范围', 14, 26, 1, 21, '°')],
  (g, [r, a]) => {
    const A = [1.547, 1.86],
      h = -3.441
    bench(g, h, 6.409, 3.626)
    post(g, ...A, h, -0.819, 0.13)
    const short = connecting(g, orange, r, 0)
    const long = connecting(g, steel, 2 * r, 0.379, 0.161, {
      holes: [
        [0, 0, bore],
        [r, 0, bore],
        [2 * r, 0, bore],
      ],
      flat: true,
    })
    pin(short, r, 0, -0.119, 0.497)
    const track = slotted(g, iron, 3.441, -0.364, 0.219, 0.183, 0.081, 3.388, 0.124, [])
    place(track, [-2.451, A[1]])
    box(g, paint, -2.459, (h + A[1]) / 2, -0.631, 0.326, A[1] - h, 0.465)
    const slider = pin(g, 0, 0, -0.511, 0.503)
    const post1 = group(g)
    pin(post1, 0, 0, 0.248, 0.795)
    box(post1, dark, 0, 0, 0.979, 0.271, 0.231, 0.327)
    rodY(post1, bright, 0, -0.751, 0.98, 0.104, 1.519)
    return {
      move(t) {
        const u = ((45 + a * sin(t)) * PI) / 180,
          p = [A[0] - 2 * r * cos(u), A[1]],
          q = [A[0], A[1] - 2 * r * sin(u)]
        face(long, p, q)
        place(short, A, PI + u)
        place(slider, p)
        place(post1, q)
      },
      labels: [tag('水平导槽', track, 1.237, 0, 0.128, -1), tag('输出杆', post1, 0, -0.821, 1.104)],
    }
  }
)

const beam = model(
  [340, 341],
  '连杆',
  '摆柱摇梁机构',
  '摆柱补偿 → 近似直线',
  '摆柱托着摇梁的一端。短杆约束梁上的铰点，另一端便沿接近竖直的方向运动。',
  '比较原书图 340 和 341。切换到近缸布置时，短杆的铰点靠近活塞一侧。图中没有尺寸，本演示在两种布置下分别取梁长的 50% 和 31%。观察横头短槽，可以看出铰点位置怎样影响侧移。',
  [
    range('摆柱长度', 3.41, 4.871, 0.003, 4.106),
    range('摆幅', 6, 15, 1, 12, '°'),
    pick('布置', ['活动柱', '近缸摇梁']),
  ],
  (g, [L, a, k]) => {
    const x = 1.836,
      Y = 1.611,
      h = -3.91,
      F = [x, Y - L],
      E = [-x, Y],
      reachLength = 2 * x * (k ? 0.31 : 0.5),
      toPillar = 2 * x - reachLength
    bench(g, h, 6.034, 4.063)
    post(g, ...F, h, -0.799, 0.629)
    post(g, ...E, h, -0.984, 0.225)
    const pillar = connecting(g, iron, L, 0.307),
      main = connecting(g, orange, x * 2, 0.665, 0.181, {
        holes: [
          [0, 0, 0.091],
          [reachLength, 0, bore],
          [x * 2, 0, bore],
        ],
        flat: true,
      })
    const reach = connecting(g, steel, reachLength, 0)
    pin(reach, reachLength, 0, -0.126, 0.798)
    pin(pillar, L, 0, -0.114, 0.477)
    const out = follower(g, -x, Y, 2 * x * sin(a * deg) + 0.041, h, 1.315, 3.229)
    if (k) box(pillar, dark, L * 0.524, 0, 0.144, L * 0.642, 0.106, 0.124)
    return {
      move(t) {
        const u = a * deg * sin(t),
          virtual = xy(...E, toPillar, u)
        const B = crossing(F, virtual, L, reachLength, -1)
        const M = xy(...B, -toPillar, u),
          P = xy(...B, -2 * x, u)
        face(main, P, B)
        face(pillar, F, B)
        face(reach, E, M)
        out.set(P)
      },
      labels: [tag('摆柱', pillar, L * 0.57, 0, 0.097), tag('摇梁', main, x * 0.532, 0, 0.117, -1)],
    }
  },
  { aliases: { 340: '摆柱补偿摇梁', 341: '蚱蜢式摇梁' }, presets: { 341: [3.623, 15, 1] } }
)
export default [watt, vertical, scott, beam]
