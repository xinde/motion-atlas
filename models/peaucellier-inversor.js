import {
  model,
  range,
  arm,
  steel,
  orange,
  teal,
  iron,
  pin,
  disc,
  bright,
  deg,
  tan,
  strut,
  brass,
  xy,
  sin,
  dist,
  between,
  crossing,
  face,
  place,
  hypot,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 5,
  cat: '连杆',
  facets: {
    motion: ['旋转 → 摆动', '曲线轨迹'],
    purpose: ['导向与支承', '轨迹绘制'],
    scene: ['测绘制图', '教学演示'],
  },
  title: '波塞利耶反演连杆',
  type: '旋转 → 摆动',
  desc: '纯铰接杆组把一段圆弧变成直线，无需直线滑轨。',
  detail:
    '菱形的两个对角点与固定轴心始终共线。两个点到轴心的距离相乘，恰好等于主杆长度的平方减去菱形边长的平方。输入圆经过轴心，因此反演后的笔尖落在一条直线上。',
  tryIt: [
    '从正面看右侧笔尖，再调菱形边长。竖线会平移，距离乘积在同一次摆动中不变。',
    'Watch the drawing point from the front. Change the rhombus side and observe the vertical line shift while the distance product stays constant during a swing.',
  ],
  reading: [
    {
      label: 'Cornell University · Peaucellier model',
      url: 'https://digital.library.cornell.edu/catalog/ss%3A372718',
    },
    {
      label: 'TU Berlin · Circle inversion',
      url: 'https://www3.math.tu-berlin.de/geometrie/Lehre/SS22/GeometryII/geometry2_sheet01.pdf',
    },
  ],
  english: {
    title: 'Peaucellier–Lipkin inversor',
    summary: 'A closed chain turns a circular arc into an exact straight line without a slide.',
    detail:
      'The two opposite diamond vertices lie on a line through the base pivot. Their distances to that pivot multiply to the difference of the squared link lengths. A circle passing through the pivot inverts to a line.',
    keywords: 'Peaucellier|inversion|straight line linkage',
  },
  keywords: '皮奥塞利耶 波塞利耶利普金 精确直线 反演器',
  angle: 39,
  viewDirection: [2, 2, 12],
  controls: [
    range('等长主杆', 2.83, 3.06, 0.01, 3.02),
    range('菱形边长', 1.51, 1.77, 0.01, 1.63),
    range('摇动半角', 31, 56, 1, 51, '°'),
  ],
  build(g, [bar, side, angleMax]) {
    const O = [-1.843, 0],
      r = 0.967,
      C = [O[0] + r, 0],
      K = bar * bar - side * side
    panel(g, 5.05, 5.971, 3.045)
    const link = (m, L, z) =>
      arm(g, m, L, z, 0.153, 0.115, {
        flat: true,
        bush: false,
        holes: [
          [0, 0, 0.082],
          [L, 0, 0.082],
        ],
      })
    const members = [
      link(steel, bar, 0.277),
      link(steel, bar, 0.436),
      link(orange, r, 0.113),
      link(teal, side, 0.593),
      link(iron, side, 0.751),
      link(teal, side, 0.911),
      link(iron, side, 1.071),
    ]
    pin(g, ...O, 0.011, 0.516, 0.071)
    pin(g, ...C, 0.011, 0.185, 0.071, 0)
    disc(g, bright, ...C, 0.197, 0.104, 0.024)
    const pins = [
      [0.034, 0.837],
      [0.179, 0.988],
      [0.35, 1.142],
      [0.814, 1.166],
    ].map(([back, front]) => pin(g, 0, 0, back, front, 0.071))
    const x = O[0] + K / (2 * r)
    const swing = angleMax * deg,
      rangeY = (K / (2 * r)) * tan(swing / 2)
    const line = visual(strut(g, orange, [x, -rangeY, 0.079], [x, rangeY, 0.079], 0.025))
    const guide = visual(strut(g, brass, [0, 0, 0], [0, 1, 0], 0.013))
    const dot = disc(g, orange, x, 0, 1.298, 0.164, 0.066)
    return measured(
      t => {
        const P = xy(...C, r, swing * sin(t)),
          d = dist(O, P)
        const Q = between(O, P, K / (d * d))
        const A = crossing(O, P, bar, side, 1),
          B = crossing(O, P, bar, side, -1)
        const segments = [
          [O, A],
          [O, B],
          [C, P],
          [P, A],
          [P, B],
          [Q, A],
          [Q, B],
        ]
        segments.forEach(([a, b], i) => face(members[i], a, b))
        ;[P, A, B, Q].forEach((p, i) => place(pins[i], p))
        guide.join([...O, 1.344], [...Q, 1.344])
        place(dot, Q)
      },
      '距离乘积',
      () => hypot(pins[0].position.x - O[0], pins[0].position.y) * hypot(dot.position.x - O[0], dot.position.y),
      '',
      tag('反演输入点', pins[0], 0, 0, 0.924, -1),
      tag('直线笔尖', dot, 0, 0, 0.053),
      tag('精确直线', line, 0, 0.438, 0)
    )
  },
})
