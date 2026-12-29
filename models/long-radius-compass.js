import { sin, sqrt, place, face, round, model, range, slotted, pin, tag, orange, steel } from '../lib/solid.js'
import { board, trace, pencil } from '../lib/drawing.js'

export default model({
  refs: [403],
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['测绘制图'] },
  title: '远心圆弧规',
  type: '定角滑动 → 圆弧轨迹',
  desc: '两把直尺组成固定夹角，分别沿着两个定位销滑动。笔尖在两尺交点，不用找到圆心也能画圆弧。',
  detail:
    '同一条弦所对的圆周角不变。两尺的夹角固定，交点便始终留在通过两枚定位销的同一条圆弧上。弓高越小，圆弧半径越大。',
  english: {
    title: 'Long-radius compass',
    summary:
      'Two rulers meet at a fixed angle and slide against two pins. A pen at the joint draws an arc without a center mark.',
    detail:
      'The fixed angle between the rulers subtends the chord between the pins. The pen therefore stays on a circular arc through both pins. Decrease the rise of the arc to increase its radius.',
  },
  controls: [range('半弦长', 1.434, 2.379, 0.005, 2.104), range('弓高', 0.316, 1.381, 0.005, 0.931)],

  build(g, [c, h]) {
    board(g, 8.653, 6.477)
    const R = (c * c + h * h) / (2 * h),
      y = 0.241
    const pins = [
      [-c, y],
      [c, y],
    ]
    const arms = pins.map(([x, y], i) => {
      pin(g, x, y, 0, 0.731, 0.083)
      return slotted(
        g,
        i ? orange : steel,
        1.846 * c,
        0.288 + i * 0.253,
        0.184,
        0.147,
        0.396,
        1.697 * c,
        0.098,
        [[0, 0, 0.086]]
      )
    })
    const tip = pencil(g)
    const f = u => [u, y + h - R + sqrt(R * R - u * u)]
    trace(g, u => f(c * (u * 2 - 1)))
    return {
      move(t) {
        const pos = f(c * 0.333 * sin(t))
        arms.forEach((o, i) => face(o, pos, pins[i]))
        place(tip, pos)
      },
      labels: [tag('定位销', g, -c, y, 0.796, -1), tag('描点', tip, 0, 0, 1)],
      metric: '圆弧半径 ' + round(R),
    }
  },
})
