import {
  PI,
  sin,
  cos,
  asin,
  dist,
  disc,
  ball,
  strut,
  tube,
  tag,
  range,
  model,
  round,
  steel,
  dark,
  orange,
  brass,
} from '../lib/solid.js'
import { trace, ink } from '../lib/drawing.js'
import { cord } from '../lib/bands.js'
import { gantry } from '../lib/hoist.js'

export default model({
  refs: [369],
  cat: '钟表',
  facets: { motion: ['曲线轨迹', '摆动 → 摆动'], purpose: ['计时', '导向与支承'], scene: ['钟表', '教学演示'] },
  title: '摆线等时摆',
  type: '往复摆动 → 摆线轨迹',
  desc: '摆绳贴着两侧曲面卷起又展开，改变自由绳长，让摆锤沿摆线运动。',
  detail:
    '摆角越大，贴在曲面上的绳越长。用理想摆线参数演示时，弧长随时间作简谐变化。切换不同摆幅，比较完整往复的时长。青色曲线标示摆锤中心经过的位置。',
  english: {
    title: 'Cycloidal pendulum',
    summary:
      'The cord wraps around curved cheeks and unwinds again. The changing free length guides the bob along a cycloid.',
    detail:
      'At larger angles, more of the cord rests against a cheek. In the ideal model the distance along the arc varies sinusoidally with time. Compare the period at different amplitudes. The teal curve traces the center of the bob.',
  },
  controls: [range('摆幅比例', 25, 93, 1, 78, '%'), range('摆线母圆半径', 0.692, 1.012, 0.005, 0.872)],

  build(g, [v, r]) {
    const y = -2 * r,
      h = y - 0.716
    gantry(g, 6.429, 2 * r + 0.355, h, 3.05, -0.924)
    const evolute = u => [r * (u - sin(u)), y + r * (3 + cos(u))]
    const cycloid = u => [r * (u + sin(u)), y + r * (1 - cos(u))]
    for (const i of [-1, 1]) {
      const pts = Array.from({ length: 57 }, (_, j) => [...evolute((i * PI * j) / 56), 0])
      tube(g, steel, pts, 0.068)
      tube(
        g,
        dark,
        pts.map(([x, y]) => [x, y, -0.246]),
        0.173
      )
      strut(g, dark, [0, 2 * r, -0.267], [0, 2 * r + 0.342, -0.895], 0.101)
    }
    const weight = ball(g, orange, 0, 0, 0.359, 0.265)
    const string = cord(g, brass, 0.043, 91)
    trace(g, t => cycloid((2 * t - 1) * PI), -0.066, ink, 0.016)
    disc(g, dark, 0, y + 4 * r, 0.046, 0.141, 0.53)
    return {
      move(t) {
        const a = 2 * asin((v / 100) * sin(t)),
          P = cycloid(a),
          A = evolute(a)
        weight.position.set(...P, 0.359)
        const frac = 1 - 0.272 / dist(A, P)
        string.setPath(f =>
          f < 0.331
            ? [...evolute((a * f) / 0.331), 0.359]
            : [
                A[0] + (frac * (P[0] - A[0]) * (f - 0.331)) / 0.669,
                A[1] + (frac * (P[1] - A[1]) * (f - 0.331)) / 0.669,
                0.359,
              ]
        )
      },
      labels: [tag('摆锤', weight, 0, 0, 0.24, 1, 1), tag('摆线导面', g, ...evolute(-2.437), 0.053, -1)],
      metric: '绳长 ' + round(4 * r, 3),
    }
  },
})
