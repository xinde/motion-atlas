import {
  PI,
  cos,
  acos,
  clamp,
  smooth,
  xy,
  dist,
  angle,
  deg,
  model,
  range,
  group,
  post,
  bench,
  box,
  ring,
  bore,
  disc,
  tag,
  brass,
  orange,
  dark,
  iron,
  water,
} from '../lib/solid.js'
import { flow, visual } from '../lib/flow.js'

export default model({
  refs: [463],
  cat: '水力',
  facets: {
    motion: ['流体 → 机械运动', '触发 → 启停'],
    purpose: ['配气与控流', '锁定与释放'],
    scene: ['供水与灌溉'],
  },
  title: '双扇自动冲沙闸',
  type: '水位升高 → 闸门联动',
  desc: '水位升高，上扇闸门向下游倾倒，底端同时把下扇闸门推向上游。靠近河床的开口由此增大。',
  detail:
    '上下门轴错开少许。为看清接触处，用上扇底端的圆头沿下扇平面滑动，反求下扇转角。水位只是动作信号，未模拟水压与阻力的平衡。',
  english: {
    title: 'Self-flushing sluice',
    summary:
      'Rising water tips the upper gate downstream. Its foot pushes the lower gate upstream to open a gap at the bed.',
    detail:
      'The gate axes are slightly offset. The rounded end of the upper gate slides along the lower face, and this contact determines the lower gate angle. Water level triggers the sequence. The model omits the balance of hydraulic and resisting forces.',
  },
  controls: [range('最大倾角', 19, 49, 1, 41, '°'), range('下门臂长', 0.671, 1.073, 0.003, 0.857)],
  angle: 144,
  build(g, [v, L]) {
    const y = 0.956,
      A = [0, y],
      B = [-0.28, y - 0.924 - L],
      h = B[1] - 0.774
    bench(g, h, 6.479, 4.469)
    for (const P of [A, B]) post(g, ...P, h, ...(P === A ? [-1.846, 1.241] : [-1.413, 1.244]))
    const upper = group(g, ...A),
      lower = group(g, ...B)
    for (const [item, m, above, below] of [
      [upper, orange, 1.544, 0.924],
      [lower, iron, L + 0.395, 0.731],
    ]) {
      ring(item, dark, 0, 0, 0, 0.181, bore, 2.275)
      for (const [s, l] of [
        [1, above],
        [-1, below],
      ])
        box(item, m, 0, ((l + 0.126) / 2) * s, 0, 0.212, l - 0.118, 2.126, 0.017)
    }
    disc(upper, brass, 0, -0.924, 0, 0.167, 2.234)
    const high = visual(box(g, water, -1.841, 0, 0, 2.412, 1, 2.239, 0.013))
    const lowerStream = flow(
      g,
      [
        [-2.927, h + 0.117, 0.276],
        [-0.941, h + 0.117, 0.276],
        [0.971, h + 0.109, 0.276],
        [2.876, h + 0.107, 0.276],
      ],
      { count: 18, fill: 0.067 }
    )
    const curve = flow(
      g,
      u => [
        -2.872 + 5.818 * u,
        h + high.scale.y - 0.084 - 1.848 * smooth(clamp((u - 0.563) / 0.433, 0, 1)),
        0.043,
      ],
      { count: 19 }
    )
    return {
      move(t) {
        const f = 0.5 - 0.5 * cos(t)
        const a = v * deg * smooth(clamp((f - 0.268) / 0.724, 0, 1))
        upper.rotation.z = -a
        const end = xy(...A, 0.924, -PI / 2 - a)
        lower.rotation.z = angle(B, end) - acos(0.28 / dist(B, end))
        high.scale.y = 2.183 + f * 1.826
        high.position.y = h + high.scale.y / 2
        curve(t * 2, f > 0.644)
        lowerStream(t * 3, a > 0.443)
      },
      labels: [tag('上扇闸门', upper, 0, 0.92, 1.114), tag('接触圆头', upper, 0, -0.924, 1.148, -1)],
    }
  },
})
