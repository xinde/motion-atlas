import {
  PI,
  sin,
  cos,
  hypot,
  atan2,
  mod,
  xy,
  face,
  place,
  model,
  range,
  bench,
  post,
  slotted,
  pin,
  tag,
  steel,
  orange,
  iron,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'

export default model({
  refs: [38],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速'], scene: ['工业传动', '自动化'], also: ['连杆'] },
  title: '齿段连杆变速轮',
  type: '分段传动 → 周期变速',
  desc: '有齿区按固定速比啮合，转到无齿区后，连杆接替齿轮，改变输出角速度。',
  detail:
    '为便于观察原图的分段约束，模型用带短槽的连杆表示接替关系。齿轮啮合时，销可在槽中移动，空缺区间由四杆的交叉支路约束，转速随曲柄角度变化。',
  english: {
    title: 'Geared linkage variator',
    summary:
      'The toothed sectors give a fixed speed ratio. Across the gaps, a link takes over and varies the output speed.',
    detail:
      'A short slot in the link illustrates how the two constraints alternate. The pin slides in the slot while the gears mesh. Across the gap, the crossed configuration of the four-bar linkage governs the motion, so speed varies with crank angle.',
  },
  controls: [range('连杆销半径', 0.35, 1.04, 0.01, 0.8), range('分度圆齿数', 20, 32, 2, 26, ' 齿')],
  angle: 205,
  build(g, [r, n]) {
    const D = 3.21,
      m = D / n,
      x = -D * 0.5
    bench(g, -2.096, 7.192)
    for (const X of [x, -x]) post(g, X, 0, -2.096, -0.784, 0.279)
    const wheels = [x, -x].map((X, k) =>
      gear(g, X, 0, 0, n, m, k ? iron : orange, {
        window: 0,
        cut: i => (k ? i > 0 && i < n / 2 - 1 : i > n / 2 + 1 && i < n - 1),
      })
    )
    const end = hypot(D, 2 * r)
    const rod = slotted(g, steel, end, 0.542, 0.188, 0.16, D, end, 0.106, [[0, 0, 0.11]])
    const joints = [x, -x].map(() => pin(g, 0, 0, 0.191, 0.692, 0.094))
    return {
      move(t) {
        const u = mod(t),
          q = -t - (u < PI ? 0 : 2 * atan2(r * sin(t), D - r * cos(t)))
        const a = xy(x, 0, r, t),
          b = xy(-x, 0, r, q)
        wheels[0].rotation.z = t
        wheels[1].rotation.z = PI / n + q
        place(joints[0], a, t)
        place(joints[1], b, q)
        face(rod, a, b)
      },
      labels: [tag('输入轮', wheels[0], 0, 0, 0.353, -1), tag('短槽', rod, D, 0, 0.12)],
      metric: '半周啮合 · 半周连杆传动',
    }
  },
})
