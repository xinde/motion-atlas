import {
  PI,
  deg,
  sin,
  cos,
  place,
  face,
  pin,
  group,
  rodX,
  disc,
  bench,
  tag,
  model,
  range,
  round,
  orange,
  steel,
  bright,
  dark,
} from '../lib/solid.js'
import { Xguide, connecting } from '../lib/linkage.js'

export default model({
  refs: [273],
  cat: '连杆',
  facets: { motion: ['直线 → 直线'], purpose: ['换向', '行程调节'], scene: ['起重搬运', '自动化'] },
  title: '菱形换向机构',
  type: '水平合拢 → 竖直分离',
  desc: '左右两根杆同时向内推，四边形的上下顶点便向外分开。',
  detail:
    '四根杆一样长，对角线互相垂直平分。把横向半跨度当作直角三角形的一条边，就能由杆长求另一个方向的位置。',
  english: {
    title: 'Rhombus linkage',
    summary: 'Push the left and right joints together and the top and bottom joints of the diamond move apart.',
    detail:
      'Four equal links form a rhombus. The diagonals bisect each other at right angles. Half the horizontal span and half the vertical span form the legs of a right triangle with one link as its hypotenuse.',
  },
  controls: [range('四边杆长', 1.342, 2.317, 0.005, 1.822), range('最小倾角', 22, 42, 1, 33, '°')],

  build(g, [L, v]) {
    const h = -4.392
    bench(g, h, 7.632)
    const bars = [0, 1, 2, 3].map(i => {
      const p = group(g)
      const arm = connecting(g, i % 2 ? orange : steel, L, i % 2 ? 0.321 : 0.026)
      pin(p, 0, 0, -0.366, 0.472)
      const rail = group(p)
      rail.rotation.z = (i * PI) / 2
      disc(rail, dark, 0, 0, -0.24, 0.203, 0.272)
      rodX(rail, bright, 1.051, 0, -0.244, 0.087, 1.872)
      if (i % 2 === 0) Xguide(g, (i === 0 ? 1 : -1) * (L + 0.493), 0, h, -0.244)
      return { p, arm }
    })
    return {
      move(t) {
        const a = (v + ((68 - v) * (1 + sin(t))) / 2) * deg,
          X = L * cos(a),
          Y = L * sin(a)
        const pts = [
          [X, 0],
          [0, Y],
          [-X, 0],
          [0, -Y],
        ]
        bars.forEach(({ p, arm }, i) => {
          place(p, pts[i])
          face(arm, pts[i], pts[(i + 1) % 4])
        })
      },
      labels: [tag('输入杆', bars[2].p, -0.654, 0, -0.174, -1), tag('输出杆', bars[1].p, 0, 0.528, -0.166)],
      metric: '四边等长 ' + round(L, 3),
    }
  },
})
