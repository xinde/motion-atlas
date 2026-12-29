import {
  PI,
  cos,
  sin,
  sqrt,
  round,
  range,
  model,
  bench,
  post,
  group,
  pin,
  box,
  tag,
  bore,
  face,
  orange,
  iron,
  dark,
  steel,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'
import { screw } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [143],
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '进给'], scene: ['机床'], also: ['齿轮', '连杆'] },
  title: '蜗轮往复小车',
  type: '连续转动 → 整架平移',
  desc: '蜗杆带动蜗轮，连杆另一端却固定在机架上。转动的偏心销只好推着整辆小车往复移动。',
  detail:
    '观察蜗轮、上方的蜗杆和下面的支架。它们作为一个整体沿长轴一起滑动。手动进度条对应蜗轮的一圈，蜗杆要转过与蜗轮齿数相同的圈数。',
  english: {
    title: 'Worm-driven carriage',
    summary:
      'A worm turns a wheel linked to a fixed point on the frame. The crankpin drives the entire carriage back and forth.',
    detail:
      'Watch the wheel, worm above it and bracket below. All three slide together along the long shaft. The phase slider spans one wheel revolution. During that time the worm makes as many turns as the wheel has teeth.',
  },
  controls: [range('偏心距', 0.347, 0.784, 0.001, 0.62), range('蜗轮齿数', 16, 26, 2, 20, ' 齿')],

  build(g, [r, n]) {
    const R = 1.041,
      b = 0.411,
      m = (2 * R) / n,
      L = 3.375,
      h = -1.976,
      X = 2.471
    bench(g, h, 8.585, 3.38)
    const axis = lateral(g)
    pin(axis, 0, R + b, -4.05, 4.089)
    for (const x of [-3.787, 3.76]) bearing(g, x, R + b, h)
    post(g, X, 0, h, -0.631, 0.88)
    const frame = group(g),
      a = lateral(frame)
    const w = gear(frame, 0, 0, 0, n, m, iron, {
      d: 0.368,
      helix: (0.368 * m) / (2 * R * b),
      width: 0.191,
      add: 0.716,
      window: 0,
    })
    pin(w, r, 0, 0.171, 0.853)
    const worm = screw(a, orange, 0, R + b, 0, b - 1.187 * m, b + 0.712 * m, m * PI, 2.638, {
      h: bore,
      phase: -PI / 2,
      width: 0.208,
      top: 0.073,
    })
    const rod = connecting(g, steel, L, 0.683)
    post(frame, 0, 0, -1.422, -0.786, 0.329)
    box(frame, dark, 0, -1.493, -0.478, 2.165, 0.239, 1.257)
    box(g, steel, 0, -1.799, -0.478, 6.526, 0.347, 1.487)
    return {
      move(t) {
        const y = r * sin(t),
          x = X - sqrt(L * L - y * y)
        frame.position.x = x - r * cos(t)
        w.rotation.z = t
        worm.rotation.z = (t - PI / 2 - PI / n) * n
        face(rod, [x, y], [X, 0])
      },
      labels: [tag('滑动蜗杆', worm, 0, 0.489, 0, -1), tag('固定铰点', g, X, 0, 0.951)],
      metric: '小车行程 ' + round(2 * r, 3),
    }
  },
})
