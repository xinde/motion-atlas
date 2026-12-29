import {
  sin,
  cos,
  sqrt,
  asin,
  xy,
  place,
  face,
  range,
  model,
  round,
  arm,
  pin,
  bore,
  slotted,
  tag,
  orange,
  iron,
  steel,
  teal,
} from '../lib/solid.js'
import { board, trace, tickMarks } from '../lib/drawing.js'

export default model({
  refs: [408],
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制', '导向与支承'], scene: ['测绘制图'] },
  title: '透视会聚尺',
  type: '双销导向 → 远点会聚',
  desc: '两个支脚分别沿固定销滑动。拖动相位，观察长尺的延长线怎样始终指向同一个远处的点。',
  detail:
    '顶点与两枚销组成一个定角三角形。顶点沿圆弧移动，两条边的角平分线始终通过同一段弧的中点。青色的辅助线标出不同位置的尺边方向。',
  english: {
    title: 'Perspective ruler',
    summary:
      'Two guide legs slide against fixed pins. Extend the ruler’s edge and it always points to the same distant point.',
    detail:
      'The pins and the apex form a triangle with a fixed angle at the apex. As the apex moves along a circle, its angle bisector always meets the midpoint of the same arc. Teal lines show the ruler’s direction at different settings.',
    keywords: 'vanishing point|perspective drawing',
  },
  controls: [range('销距', 1.803, 3.067, 0.004, 2.399), range('圆半径', 3.122, 6.218, 0.004, 4.222)],
  keywords: '远心仪 透视图 消失点',
  build(g, [d, R]) {
    const x = -2.182,
      h = d / 2,
      X = x + sqrt(R * R - h * h) - R
    board(g, 7.927, 5.965)
    const pins = [
      [x, -h],
      [x, h],
    ]
    const legs = pins.map(([X, Y], i) => {
      pin(g, X, Y, 0, 0.775, 0.086)
      return slotted(g, i ? steel : iron, 2.33, 0.237 + i * 0.27, 0.168, 0.122, 0.34, 2.224, 0.099, [
        [0, 0, bore],
      ])
    })
    const ruler = arm(g, orange, 5.421, 0.794, 0.169, 0.134, { holes: [[0, 0, bore]], flat: true, bush: false })
    const center = pin(g, 0, 0, 0.129, 0.898)
    tickMarks(ruler, 0.292, 0.121, 0.072, 48, 0.099)
    function state(u) {
      const theta = 0.342 * u * asin(h / R)
      return [[X + R * (1 - cos(theta)), R * sin(theta)], -theta / 2]
    }
    for (const a of [-1, -0.5, 0, 0.5, 1]) {
      const [p, q] = state(a)
      trace(g, u => xy(...p, 5.803 * u, q), 0.021, teal, 0.011, 2)
    }
    return {
      move(t) {
        const [p, a] = state(sin(t))
        place(center, p)
        place(ruler, p, a)
        legs.forEach((o, i) => face(o, p, pins[i]))
      },
      labels: [tag('定位销', g, x, h, 0.863, -1), tag('透视尺', ruler, 4.32, 0, 0.077)],
      metric: '会聚距离 ' + round(R * 2),
    }
  },
})
