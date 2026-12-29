import {
  deg,
  cos,
  xy,
  group,
  model,
  range,
  round,
  place,
  bench,
  pin,
  box,
  arm,
  orange,
  dark,
  brass,
  iron,
  tag,
} from '../lib/solid.js'

export default model({
  refs: [386],
  cat: '连杆',
  facets: { motion: ['摆动 → 摆动'], purpose: ['导向与支承'], scene: ['建筑与家具', '日用器具'] },
  title: '折叠藏书梯',
  type: '横档转动 → 梯架收拢',
  desc: '横档两端用销铰接在梯梁上。提起一边，所有横档一起转动，两根梁就逐渐靠近。',
  detail:
    '原图将横档收入两侧空腔。示例把横档布置在交替的两个工作面，展示接近折叠时两根相邻横档怎样错开。横档两端的轴距始终不变。',
  english: {
    title: 'Folding library steps',
    summary:
      'Each rung pivots at both ends. Lift one rail and the rungs swing together, bringing the rails closer.',
    detail:
      'In the original the rungs fold into cavities in the rails. Here adjacent rungs occupy alternating planes so you can see them pass each other as the ladder closes. The span between the pins of each rung stays fixed.',
  },
  controls: [range('横档数量', 3, 6, 1, 5, ' 级'), range('最大折角', 41, 77, 1, 71, '°')],
  angle: 81,
  build(g, [n, a]) {
    const H = 5.197,
      x = -1.098,
      y = -2.419,
      L = 2.043
    bench(g, y - 0.347, 4.349, 2.684)
    const beam = [-1, 1].map(() => {
      const p = group(g)
      box(p, iron, 0, H / 2, 0, 0.237, H, 0.28)
      for (const j of [0, H]) box(p, dark, 0, j, 0, 0.271, 0.234, 0.308)
      return p
    })
    const links = Array.from({ length: n }, (_, i) => {
      const v = 0.519 + ((H - 1.022) * i) / (n - 1),
        s = i % 2 ? -1 : 1
      for (const b of beam) pin(b, 0, v, s > 0 ? 0.14 : -0.554, s > 0 ? 0.554 : -0.14, 0.087, s)
      return {
        v,
        o: arm(g, s < 0 ? brass : orange, L, s * 0.36, 0.138, 0.127, {
          bush: false,
          holes: [
            [0, 0, 0.098],
            [L, 0, 0.098],
          ],
        }),
      }
    })
    box(g, dark, x - 0.236, y - 0.179, 0, 0.594, 0.321, 0.416)
    return {
      move(t) {
        const u = a * deg * (0.5 - 0.5 * cos(t))
        place(beam[0], [x, y])
        place(beam[1], xy(x, y, L, u))
        links.forEach(({ v, o }) => place(o, [x, y + v], u))
      },
      labels: [tag('活动梯梁', beam[1], 0, 3.732, 0.149), tag('横档', links[0].o, L * 0.5, 0, 0.083, -1)],
      metric: '收拢后轴距 ' + round(L * cos(a * deg)),
    }
  },
})
