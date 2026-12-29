import {
  PI,
  sin,
  sqrt,
  xy,
  place,
  angle,
  dist,
  model,
  range,
  pick,
  pin,
  box,
  tag,
  iron,
  dark,
  steel,
  brass,
} from '../lib/solid.js'
import { board, trace, pencil } from '../lib/drawing.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [405, 406],
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['测绘制图'] },
  title: '绳规圆锥曲线',
  type: '约束距离 → 曲线轨迹',
  desc: '绷紧的绳和直尺共同限制笔尖。选择定焦点或准线，看它画出两类不同的曲线。',
  detail:
    '双曲线上的点到两个焦点的距离之差为常数。抛物线上的点到焦点和准线的距离相等。青色线为这些条件确定的轨迹，黄线表示绳段。',
  english: {
    title: 'String conic tracer',
    summary:
      'A taut string and a ruler guide the pen. Switch between two fixed foci and a focus with a directrix.',
    detail:
      'On a hyperbola, the absolute difference between the distances to the two foci stays constant. On a parabola, the pen is equally far from the focus and the directrix. Teal shows the resulting curve and yellow shows the string.',
    aliases: { 405: 'String hyperbola', 406: 'String parabola' },
  },
  controls: [pick('距离约束', ['两焦点', '焦点与准线']), range('焦点参数', 0.69, 1.21, 0.01, 0.91)],
  aliases: { 405: '双曲线绳规', 406: '抛物线绳规' },
  presets: { 406: [1, 0.92] },
  build(g, [k, c]) {
    board(g, 7.094, 6.155)
    const tip = pencil(g, 0.783, 0.579),
      a = sqrt(c * c * 0.32),
      F = [0, k ? 0.371 - c : -c]
    const A = [0, k ? 0.371 + c : c],
      d = sqrt(c * c - a * a)
    pin(g, ...F, 0, 0.568, 0.084)
    const f = u => (k ? [u, 0.371 - (u * u) / (4 * c)] : [u, -a * sqrt(1 + (u / d) ** 2)])
    trace(g, u => f(4.677 * (u - 0.5)), 0.134)
    if (!k)
      trace(
        g,
        u => {
          const [x, y] = f(4.677 * (u - 0.5))
          return [x, -y]
        },
        0.134,
        iron,
        0.011
      )
    const ruler = box(g, steel, 0, 0, 0.885, 0.196, k ? 4.092 : 3.65, 0.192)
    if (k) box(g, dark, 0, A[1] + 0.095, 0.179, 5.896, 0.185, 0.316)
    else pin(g, ...A, 0, 0.521, 0.091)
    const wire = cord(g, brass, 0.026, 168)
    box(ruler, dark, -0.132, (k ? 4.092 : 3.65) * 0.5, -0.088, 0.144, 0.216, 0.187)
    return {
      move(t) {
        const P = f(2.081 * sin(t)),
          Q = k ? [P[0], A[1]] : A
        const phi = angle(Q, P),
          tail = xy(...Q, k ? 4.092 : 3.65, phi)
        place(ruler, xy(...xy(...Q, k ? 2.046 : 1.825, phi), 0.244, phi + PI / 2), phi + PI / 2)
        place(tip, P)
        const w = [F, P, tail]
        wire.setPath(f => {
          const j = f < 0.5 ? 0 : 1,
            z = j ? Math.max(2 * f - j, 0.089 / dist(P, tail)) : Math.min(2 * f, 1 - 0.089 / dist(F, P))
          return [w[j][0] * (1 - z) + w[j + 1][0] * z, w[j][1] * (1 - z) + w[j + 1][1] * z, 0.713]
        })
      },
      labels: [tag('焦点', g, ...F, 0.655, -1), tag('笔尖', tip, 0, 0, 1)],
    }
  },
})
