import {
  PI,
  atan2,
  deg,
  cos,
  sin,
  sqrt,
  group,
  model,
  range,
  round,
  bench,
  ball,
  box,
  ring,
  disc,
  rodY,
  strut,
  orange,
  dark,
  brass,
  iron,
  paint,
  steel,
  mat,
  tag,
} from '../lib/solid.js'

const wood = mat(0xb77c4c, 0.14, 0.527)

export default model({
  refs: [385],
  cat: '连杆',
  facets: {
    motion: ['摆动 → 直线', '直线 → 摆动'],
    purpose: ['平衡与补偿', '往复驱动'],
    scene: ['建筑与家具', '日用器具'],
    also: ['滑轮'],
  },
  title: '重锤闭门机构',
  type: '开门转动 → 配重升降',
  desc: '开门时，两端的铰点靠近，中间关节连着配重上升。关门时，配重落下，推动两端分开。',
  detail:
    '从上方观察固定点和门扇端点的间距，再从侧面看关节高度。两根杆保持等长，重锤走过的高度由这段距离决定。这里按相位展示开闭，不计算阻尼。',
  english: {
    title: 'Weighted door closer',
    summary:
      'Opening the door draws the two pivots together and lifts the weight. As it falls, it pushes the pivots apart.',
    detail:
      'From above, compare the distance between the fixed pivot and the pivot on the door. Then look from the side at the center joint. The two links are equal, so their end spacing sets the rise of the weight. Phase controls the door motion. Damping is omitted.',
  },
  controls: [range('开门角度', 31, 64, 1, 61, '°'), range('连杆长度', 1.946, 2.247, 0.001, 1.956)],

  build(g, [a, L]) {
    const x = -1.23,
      z = -1.202,
      h = -2.681,
      y = 0.93,
      P = [x, y, z + 2.847]
    bench(g, h, 5.775, 5.64)
    box(g, paint, x - 0.272, -0.947, z, 0.218, 3.477, 0.311)
    rodY(g, dark, x, -0.939, z, 0.087, 3.459)
    box(g, iron, P[0], (h + y - 0.116) / 2, P[2], 0.269, y - h - 0.116, 0.26)
    ball(g, brass, ...P, 0.108)
    const panel = group(g, x, 0, z)
    box(panel, wood, 1.411, -0.934, 0, 2.478, 3.143, 0.129)
    box(panel, orange, 1.411, 0.519, 0, 2.469, 0.128, 0.142)
    ball(panel, brass, 2.357, -0.829, 0.16, 0.106)
    for (const j of [-1, 1]) {
      const y = -0.936 + j * 1.204
      ring(panel, iron, 0, y, 0, 0.135, 0.096, 0.313, 0.009).rotation.x = PI / 2
      box(panel, iron, 0.153, y, 0, 0.088, 0.267, 0.118)
    }
    rodY(panel, steel, 2.471, 0.701, 0, 0.086, 0.309)
    ball(panel, brass, 2.471, y, 0, 0.108)
    const weight = group(g)
    ball(weight, orange, 0, -0.631, 0.457, 0.253)
    rodY(weight, dark, 0, -0.288, 0.457, 0.05, 0.552)
    disc(weight, brass, 0, 0, 0.332, 0.053, 0.258)
    ball(weight, brass, 0, 0, 0, 0.234)
    const rods = [0, 1].map(() => strut(g, steel, [0, 0, 0], [0, 1, 0], 0.05))
    function lift(u) {
      return sqrt(L * L - (2.847 ** 2 + 2.471 ** 2 - 2 * 2.847 * 2.471 * sin(u)) / 4)
    }
    return {
      move(t) {
        const u = a * deg * (0.5 - 0.5 * cos(t))
        panel.rotation.y = -u
        const q = [x + 2.471 * cos(u), y, z + 2.471 * sin(u)],
          v = [(P[0] + q[0]) / 2, y + lift(u), (P[2] + q[2]) / 2]
        weight.position.set(...v)
        weight.rotation.y = -atan2(q[2] - P[2], q[0] - P[0])
        rods.forEach((o, i) => {
          const start = i ? q : P
          o.join(
            start.map((s, j) => s + (v[j] - s) * 0.06),
            v.map((s, j) => s + (start[j] - s) * (0.243 / L))
          )
        })
      },
      labels: [tag('关节配重', weight, 0, -0.621, 0.649, -1), tag('门扇', panel, 2.139, -0.933, 0.111, 1, 1)],
      metric: '提升高度 ' + round(lift(a * deg) - lift(0)),
    }
  },
})
