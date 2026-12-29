import {
  PI,
  sin,
  cos,
  face,
  place,
  group,
  pin,
  box,
  tag,
  model,
  range,
  orange,
  iron,
  steel,
  brass,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { board, tickMarks } from '../lib/drawing.js'

export default model({
  refs: [349],
  cat: '绘图',
  facets: { motion: ['直线 → 直线'], purpose: ['导向与支承', '轨迹绘制'], scene: ['测绘制图'], also: ['连杆'] },
  title: '折臂平行尺',
  type: '中杆平移 → 平行开合',
  desc: '上下两条尺分别连到中间杆。推动中杆，两侧折臂一起开合，尺边保持平行。',
  detail:
    '每侧的上、下连杆等长。两条尺的横向偏移大小相同，方向相反，因而尺的两端也能对齐。试着改变短杆长度，观察最大开度。',
  english: {
    title: 'Folding parallel ruler',
    summary:
      'Push the middle bar to fold or extend the arms on both sides. The upper and lower rulers stay parallel.',
    detail:
      'Each pair of upper and lower links has the same length. Equal and opposite lateral offsets cancel, keeping the ends aligned. Change the short link length and compare the widest opening.',
  },
  controls: [range('短杆长度', 1.058, 1.628, 0.005, 1.318), range('折臂角度', 27, 62, 1, 49, '°')],

  build(g, [L, a]) {
    board(g, 7.891, 4.971)
    const y = -1.568
    const rulers = [0, 1].map(() => {
      const p = group(g, 0, y, 0.14)
      box(p, iron, 0.373, 0, 0, 5.754, 0.461, 0.211)
      tickMarks(p, -2.224, 0.188, 0.113, 54, 0.092)
      for (const s of [-1, 1]) pin(p, 1.465 * s, 0, 0.088, 0.729)
      return p
    })
    const rocker = connecting(g, brass, 2.93, 0.821)
    for (const x of [0, 2.93]) pin(rocker, x, 0, -0.561, 0.116)
    const l = Array.from({ length: 4 }, (_, j) =>
      connecting(g, j < 2 ? orange : steel, L, 0.359 + 0.24 * (j >> 1))
    )
    return {
      move(t) {
        const u = ((a * PI) / 180) * (0.853 + 0.147 * sin(t)),
          dx = L * cos(u),
          dy = L * sin(u)
        rulers[1].position.y = y + 2 * dy
        place(rocker, [-1.465 + dx, y + dy])
        for (const [i, o] of l.entries()) {
          const x = (i % 2 ? 1 : -1) * 1.465
          face(o, [x, i < 2 ? y : y + 2 * dy], [x + dx, y + dy])
        }
      },
      labels: [tag('中间杆', rocker, 1.44, 0, 0.116), tag('活动尺', rulers[1], -0.917, 0, 0.122, -1)],
    }
  },
})
