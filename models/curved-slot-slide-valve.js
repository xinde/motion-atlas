import {
  PI,
  sin,
  sqrt,
  face,
  place,
  round,
  model,
  range,
  bench,
  box,
  slotted,
  pin,
  bore,
  path,
  plate,
  slotPath,
  tag,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [418],
  cat: '配气',
  facets: { motion: ['直线 → 直线'], purpose: ['配气与控流', '导向与支承'], scene: ['发动机'] },
  title: '弧槽减压滑阀',
  type: '双向导向 → 水平滑移',
  desc: '连杆上端沿竖槽滑动，中间滚销沿弧形轨道走，底端的阀体保持水平。',
  detail:
    '两个导向面共同限制阀杆姿态。按滑阀底端的水平轨迹反算滚销路径，做成贯通的弯槽。原设计还可调节悬挂位置来改变承载，模型只演示运动关系。',
  english: {
    title: 'Curved-slot slide valve',
    summary:
      'A vertical slot guides the top of the rod and a curved track guides its roller. The valve below stays level.',
    detail:
      'Together the two guides constrain the valve rod. The horizontal path required at its lower end determines the shape of the through-slot for the roller. The original also allows adjustment of the suspension point to vary the load. This model shows only the motion.',
  },
  controls: [range('阀体半程', 0.691, 1.477, 0.003, 1.186), range('滚销位置', 27, 61, 1, 38, '%')],

  build(g, [a, k]) {
    const Y = -1.532,
      L = 3.531,
      h = Y - 0.456,
      f = k / 100
    bench(g, h, 5.151, 3.747)
    const top = slotted(g, dark, 1.516, -0.477, 0.239, 0.187, 0.141, 1.283, 0.117, [])
    place(top, [0, 1.147], PI / 2)
    const curve = x => [(1 - f) * x, Y + f * sqrt(L * L - x * x)]
    const pts = Array.from({ length: 90 }, (_, i) => curve((a + 0.216) * (i / 44.5 - 1)))
    const s = path([
      ...pts.map(([x, y]) => [x * (1 + 0.254 / pts.at(-1)[0]), y + 0.367]),
      ...pts
        .slice()
        .reverse()
        .map(([x, y]) => [x * (1 + 0.254 / pts.at(-1)[0]), y - 0.367]),
    ])
    s.holes.push(slotPath(pts.slice(1, -1), 0.142))
    plate(g, iron, s, 0, 0, 0.544, 0.172, 0.011)
    for (const i of [-1, 1]) {
      box(g, paint, i * 1.934, 0.257, -0.896, 0.237, 4.467, 0.316)
      box(g, steel, i * 1.934, pts[0][1] - 0.179, -0.073, 0.221, 0.217, 1.366)
      box(
        g,
        iron,
        (i * (1.974 + pts.at(-1)[0])) / 2,
        pts[0][1] - 0.18,
        0.539,
        2.046 - pts.at(-1)[0],
        0.15,
        0.176
      )
    }
    box(g, dark, 0, 2.396, -0.694, 4.038, 0.268, 0.526)
    const bar = connecting(g, steel, L, 0.021, 0.164, {
      holes: [
        [0, 0, bore],
        [L, 0, 0.106],
        [f * L, 0, bore],
      ],
      flat: true,
    })
    pin(bar, L, 0, -0.654, 0.162, 0.094)
    pin(bar, f * L, 0, -0.096, 0.713, 0.09)
    pin(bar, 0, 0, -0.106, 0.483, 0.103, 0)
    const slider = box(g, orange, 0, Y, 0.743, 0.791, 0.369, 0.456)
    box(g, iron, 0, Y - 0.314, 0.743, 4.565, 0.243, 0.733)
    return {
      move(t) {
        const x = a * sin(t)
        face(bar, [x, Y], [0, Y + sqrt(L * L - x * x)])
        slider.position.x = x
      },
      labels: [tag('弧槽', g, 0, curve(0)[1], 0.668), tag('阀体', slider, 0, 0, 0.231, -1, 1)],
      metric: '阀门总行程 ' + round(2 * a),
    }
  },
})
