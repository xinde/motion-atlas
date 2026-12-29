import {
  deg,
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
  box,
  tag,
  orange,
  steel,
  iron,
  dark,
  bore,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { follower } from '../lib/assemblies/piston-follower.js'

export default model({
  refs: [340, 341],
  cat: '连杆',
  facets: { motion: ['摆动 → 直线'], purpose: ['导向与支承', '往复驱动'], scene: ['发动机'] },
  title: '摆柱摇梁机构',
  type: '摆柱补偿 → 近似直线',
  desc: '摆柱托着摇梁的一端。短杆约束梁上的铰点，另一端便沿接近竖直的方向运动。',
  detail:
    '比较原书图 340 和 341。切换到近缸布置时，短杆的铰点靠近活塞一侧。图中没有尺寸，本演示在两种布置下分别取梁长的 50% 和 31%。观察横头短槽，可以看出铰点位置怎样影响侧移。',
  english: {
    title: 'Rocking-pillar beam',
    summary:
      'One end of the beam rests on a rocking pillar. A radius rod guides the other end along a near-vertical path.',
    detail:
      'Compare figures 340 and 341. The second layout brings the radius rod joint nearer the piston. The drawings give no dimensions, so the model places it at 50% and 31% of the beam length respectively. Watch the short crosshead slot to see how this affects lateral drift.',
    aliases: { 340: 'Compensated beam', 341: 'Grasshopper beam' },
  },
  controls: [
    range('摆柱长度', 3.41, 4.871, 0.003, 4.106),
    range('摆幅', 6, 15, 1, 12, '°'),
    pick('布置', ['活动柱', '近缸摇梁']),
  ],
  aliases: { 340: '摆柱补偿摇梁', 341: '蚱蜢式摇梁' },
  presets: { 341: [3.623, 15, 1] },
  build(g, [L, a, k]) {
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
})
