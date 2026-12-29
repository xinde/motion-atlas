import {
  PI,
  sin,
  xy,
  face,
  place,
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
  iron,
  bore,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { follower } from '../lib/assemblies/piston-follower.js'

export default model({
  refs: [332, 336],
  cat: '连杆',
  facets: {
    motion: ['摆动 → 直线'],
    purpose: ['导向与支承', '往复驱动'],
    scene: ['船舶', '发动机'],
    also: ['活塞'],
  },
  title: '侧杠杆船机导向',
  type: '侧梁摆动 → 活塞杆升降',
  desc: '下方长梁和上方等长的导向杆同步摆动。竖直连杆把上下一对铰点连在一起。',
  detail:
    '船机用两侧低置杠杆降低主梁位置。模型将两侧机构展开，显示同向平移和附加导向。横头短槽吸收圆弧在水平方向的偏移。',
  english: {
    title: 'Marine side-lever guide',
    summary:
      'A lower beam and an equal guide link above it swing together. A vertical rod joins their moving pivots.',
    detail:
      'Marine engines used a pair of low side levers to keep the main beam down. This model spreads the two sides apart to show the parallel motion and the extra guide. A short slot in the crosshead accommodates the sideways component of the arc.',
    aliases: { 332: 'Center link side beam', 336: 'End pivot side beam' },
  },
  controls: [range('摆动半角', 6, 18, 1, 14, '°'), pick('导向形式', ['中间拉杆', '端部摇轴'])],
  aliases: { 332: '中间拉杆侧梁', 336: '端部摇轴侧梁' },
  presets: { 336: [15, 1] },
  build(g, [a, k]) {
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
})
