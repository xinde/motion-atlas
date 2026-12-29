import {
  TAU,
  sqrt,
  xy,
  place,
  face,
  round,
  group,
  model,
  range,
  arm,
  pin,
  bore,
  box,
  tag,
  orange,
  iron,
  dark,
  steel,
} from '../lib/solid.js'
import { board, trace, pencil, ink } from '../lib/drawing.js'

export default model({
  refs: [172],
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['测绘制图'], also: ['连杆'] },
  title: '连杆卵形轨迹',
  type: '曲柄旋转 → 非对称曲线',
  desc: '曲柄带着连杆摆动，连杆另一端在水平导轨内滑动。取连杆中间的一点，就会得到一条卵形曲线。',
  detail:
    '把笔尖移向右边的滑块，曲线会逐渐变扁。再向左移到曲柄销附近，它又接近圆形。这条线并非严格的椭圆，观察左右两端的曲率差别。',
  english: {
    title: 'Oval tracing linkage',
    summary:
      'A crank swings a rod whose far end slides horizontally. A pen between the ends traces an egg-shaped curve.',
    detail:
      'Move the pen toward the slider on the right to flatten the curve. Move it back toward the crankpin and the path approaches a circle. Compare the curvature at the two ends to see why the path is not a true ellipse.',
  },
  controls: [range('曲柄半径', 0.59, 1.39, 0.01, 1.12), range('笔尖位置', 21, 78, 1, 42, '%')],
  angle: 124,
  build(g, [r, p]) {
    board(g, 8.343, 4.602)
    const A = [-1.937, 0],
      L = 3.504,
      F = p * 0.01
    const crank = arm(g, orange, r, 0.294, 0.181, 0.138, { bush: false })
    pin(g, ...A, 0, 0.382)
    pin(crank, r, 0, -0.081, 0.536)
    const rod = arm(g, steel, L, 0.696, 0.176, 0.15, {
      flat: true,
      bush: false,
      holes: [
        [0, 0, bore],
        [L, 0, bore],
        [L * F, 0, 0.081],
      ],
    })
    for (const i of [-1, 1]) box(g, iron, 1.776, 0.312 * i, 0.173, 4.159, 0.183, 0.289)
    const slide = group(g)
    box(slide, dark, 0, 0, 0.177, 0.591, 0.412, 0.31)
    pin(slide, 0, 0, 0.317, 0.814)
    const tip = pencil(g, 0.696, 0.472)
    function pts(t) {
      const P = xy(...A, r, t),
        Q = [P[0] + sqrt(L * L - P[1] * P[1]), 0]
      return [P, Q, [P[0] + F * (Q[0] - P[0]), P[1] * (1 - F)]]
    }
    trace(g, u => pts(u * TAU)[2], 0.441, ink, 0.022, 164, true)
    return {
      move(t) {
        const [p, q, x] = pts(t)
        place(crank, A, t)
        place(slide, q)
        face(rod, p, q)
        place(tip, x)
      },
      labels: [tag('曲柄', crank, r / 2, 0, 0.09, -1), tag('描点', tip, 0, 0, 0.958)],
      metric: '纵向范围 ' + round(2 * r * (1 - F)),
    }
  },
})
