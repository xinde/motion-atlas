import {
  TAU,
  cos,
  sin,
  xy,
  place,
  face,
  angle,
  crossing,
  model,
  range,
  pick,
  arm,
  pin,
  bore,
  tag,
  orange,
  iron,
  steel,
  brass,
} from '../lib/solid.js'
import { board, trace, pencil, ink } from '../lib/drawing.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [246],
  cat: '绘图',
  facets: {
    motion: ['曲线轨迹', '直线 → 直线'],
    purpose: ['轨迹绘制', '行程调节'],
    scene: ['测绘制图', '机床'],
    also: ['连杆'],
  },
  title: '缩放描图仪',
  type: '描点移动 → 等比复制',
  desc: '沿小图形移动描针，另一支笔就按比例画出放大的图形。两支笔始终与固定支点共线。',
  detail:
    '长短杆构成平行四边形。在两根长杆上移动中间铰点，改变相似三角形的边长比。切换曲线，观察比例变化时对应点到支点的距离。',
  english: {
    title: 'Pantograph',
    summary:
      'Trace a small shape to draw a larger copy. The tracing point, drawing pen and fixed pivot stay in a straight line.',
    detail:
      'Long and short links form a parallelogram. Moving the intermediate pivots along the long bars changes the side ratio of two similar triangles. Switch curves and compare how far corresponding points lie from the fixed pivot as the scale changes.',
    keywords: 'copying|scale drawing|parallelogram',
  },
  controls: [range('放大倍数', 1.48, 2.78, 0.01, 2), pick('描绘轮廓', ['圆', '三瓣线', '椭圆'])],
  angle: 74,
  keywords: '仿形尺 比例尺 平行四边形',
  build(g, [k, shape]) {
    board(g, 8.71, 6.813)
    const A = [-1.872, -2.417],
      L = 3.217,
      l = L / k
    pin(g, ...A, 0, 0.389)
    const bars = [0.273, 0.642].map(z =>
      arm(g, z < 0.5 ? iron : steel, L, z, 0.163, 0.112, {
        holes: [
          [0, 0, bore],
          [l, 0, bore],
          [L, 0, bore],
        ],
        flat: true,
        bush: false,
      })
    )
    const u = connecting(g, orange, l, 0.94),
      v = connecting(g, brass, L - l, 1.211)
    pin(bars[0], L, 0, -0.109, 0.477)
    pin(bars[0], l, 0, -0.091, 0.782)
    pin(bars[1], l, 0, -0.092, 0.725)
    const stylus = pencil(g, 0.688),
      smallTip = pencil(g, 1.287)
    function state(t) {
      const r = shape === 1 ? 0.767 + 0.257 * cos(3 * t) : 0.938
      const p = [-0.39 + r * cos(t), 1.484 + r * sin(t) * (shape === 2 ? 0.65 : 1)]
      const d = crossing(A, p, L, L, -1)
      const q = xy(...A, l, angle(A, d)),
        U = xy(...d, l, angle(d, p)),
        tip = xy(...q, l, angle(d, p))
      return { p, d, q, U, tip }
    }
    trace(g, t => state(TAU * t).tip, 0.02, iron, 0.018, 162, true)
    trace(g, t => state(TAU * t).p, 0.02, ink, 0.022, 162, true)
    return {
      move(t) {
        const { p, d, q, U, tip } = state(t)
        face(bars[0], A, d)
        face(bars[1], d, p)
        face(u, q, tip)
        face(v, tip, U)
        place(stylus, p)
        place(smallTip, tip)
      },
      labels: [tag('描针', smallTip, 0, 0, 1.661, -1), tag('绘图笔', stylus, 0, 0, 1.064)],
      metric: '线性缩放 ' + k + '×',
    }
  },
})
