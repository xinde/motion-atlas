import {
  PI,
  sin,
  xy,
  face,
  crossing,
  model,
  pick,
  range,
  post,
  pin,
  bench,
  arm,
  tag,
  orange,
  steel,
  brass,
  iron,
  dark,
  bore,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { follower } from '../lib/assemblies/piston-follower.js'

export default model({
  refs: [337, 343, 338, 335, 333],
  cat: '连杆',
  facets: { motion: ['摆动 → 直线'], purpose: ['导向与支承', '往复驱动'], scene: ['发动机', '汽车'] },
  title: '瓦特近似直线机构',
  type: '摇梁摆动 → 近似直线',
  desc: '两根长杆各绕自己的固定轴摆动。它们之间的短连杆在中点附近描出接近直线的轨迹。',
  detail:
    '两条圆弧的横向偏移在中点附近相互抵消。注意橙色短槽内的微小侧移，它保留了几何误差，避免强迫活塞杆横移。图 333、335 的结构采用一种可行的连杆布置，扩展形式用平行四边形放大位移。',
  english: {
    title: 'Watt’s linkage',
    summary:
      'Two arms swing about fixed pivots. The midpoint of the link between them follows a nearly straight path.',
    detail:
      'Near midstroke the sideways deviations of the two arcs nearly cancel. Watch the slight motion in the orange slot, which keeps this residual error from pushing the piston rod sideways. Figures 333 and 335 show possible link arrangements. The extended version uses a parallelogram to magnify travel.',
    aliases: {
      333: 'Compound rocker guide',
      335: 'Parallelogram guide',
      337: 'Coupler midpoint guide',
      338: 'Overhead radius rod',
      343: 'Vertical twin radius rods',
    },
    keywords: 'Watt linkage|steam engine',
  },
  controls: [
    pick('杆组布置', ['基本形', '立式双杆', '上置半径杆', '平行四边形', '复合摇杆']),
    range('摇梁半摆角', 7, 19, 1, 15, '°'),
  ],
  aliases: {
    337: '短连杆中点导向',
    343: '立式双半径杆',
    338: '上置半径杆',
    335: '平行四边形导向',
    333: '复合摇杆导向',
  },
  presets: { 343: [1, 15], 338: [2, 12], 335: [3, 14], 333: [4, 16] },
  keywords: '瓦特连杆 发动机',
  build(g, [k, a]) {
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
})
