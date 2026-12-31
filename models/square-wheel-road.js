import {
  model,
  range,
  PI,
  cos,
  tan,
  ceil,
  bench,
  mod,
  polygon,
  paint,
  brass,
  group,
  xy,
  TAU,
  min,
  sin,
  teal,
  disc,
  steel,
  orange,
  strut,
  ball,
  floor,
  tag,
} from '../lib/solid.js'
import { ribbon } from '../lib/assemblies/flexible.js'
import { visual } from '../lib/flow.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 1,
  cat: '传动轮',
  facets: {
    motion: ['曲线轨迹', '旋转 → 直线'],
    purpose: ['导向与支承', '轨迹绘制'],
    scene: ['教学演示', '骑行与代步'],
  },
  title: '方轮悬链线路面',
  type: '曲线轨迹',
  desc: '方轮在一段段倒悬链线上滚动，轮轴却沿水平直线前进。',
  detail:
    '每个路拱恰好承接一条轮边。拱顶到轴心的距离是轮心到边的垂距，谷底则容纳较长的顶点半径。切线逐渐倾斜，轮子换边时恰好接上下一段拱。',
  tryIt: [
    '切到正面，慢慢拖过轮角着地的一刻。把边数从 4 改成 6，观察波峰之间的距离和轮轴高度。',
    'Use Front view and scrub past a corner touching the road. Switch from 4 sides to 6 and compare the crest spacing and axle height.',
  ],
  reading: [
    {
      label: 'Macalester College · Square wheel bike',
      url: 'https://www.macalester.edu/mscs/multimedia/squarewheeledbike/squarewheelbike/',
    },
    {
      label: 'Harvey Mudd College · Roads and wheels',
      url: 'https://math.hmc.edu/funfacts/bike-with-square-wheels/',
    },
  ],
  english: {
    title: 'Square wheel on a catenary',
    summary: 'A polygon rolls over inverted catenary arches while its axle follows a horizontal line.',
    detail:
      'One arch carries each flat edge. Its crest sits one apothem below the axle. The valley makes room for the longer vertex radius. At the cusp the next edge meets the tangent of the next arch.',
    keywords: 'polygon wheel|inverted catenary|Stan Wagon',
  },
  keywords: '方轮自行车 多边形 轮轴等高',
  angle: 33,
  controls: [range('轮边数', 4, 8, 1, 4), range('轮心到边距', 0.86, 1.16, 0.02, 1.02)],
  build(g, [n, a]) {
    const half = PI / n,
      R = a / cos(half),
      w = a * Math.asinh(tan(half)),
      count = 2 * ceil(1.47 / w) + 1
    const length = 2 * w * count,
      level = R + 0.357
    bench(g, -0.02, length + 0.674, 3.531)
    const road = []
    for (let j = 0; j <= count * 36; j++) {
      const x = -length / 2 + (j * w) / 18
      road.push([x, level - a * Math.cosh((mod(x + w, 2 * w) - w) / a)])
    }
    polygon(g, paint, [[-length / 2, 0], [length / 2, 0], ...road.reverse()], 0, 1.689, [], 0)
    const track = ribbon(g, brass, 0.861, 0.077, 0.035, count * 36)
    track.bend((v, i) => [road[i][0], road[i][1] - 0.082])
    const wheel = group(g, 0, level + 0.012, 0)
    const corners = Array.from({ length: n }, (_, i) => xy(0, 0, R, 2 * half * i + half - PI / 2))
    const holes = Array.from({ length: n }, (_, i) => [
      ...xy(0, 0, a * 0.604, (i * TAU) / n - PI / 2),
      min(0.21, 0.431 * a * sin(half)),
    ])
    polygon(wheel, teal, corners, 0, 0.641, holes, 0.003)
    for (const s of [-1, 1]) {
      disc(wheel, steel, 0, 0, s * 0.341, 0.298, 0.065)
      disc(wheel, brass, 0, 0, s * 0.439, 0.176, 0.167)
      disc(wheel, orange, corners[0][0] * 0.779, corners[0][1] * 0.779, s * 0.338, 0.095, 0.041)
    }
    const line = visual(
      strut(g, orange, [-length * 0.447, level + 0.012, 0.602], [length * 0.447, level + 0.012, 0.602], 0.011)
    )
    const contact = visual(ball(g, orange, 0, 0, 0.837, 0.052))
    return measured(
      t => {
        const x = (length / 2 - w * 0.87) * sin(t),
          j = floor((x + w) / (2 * w)),
          v = (x - j * 2 * w) / a
        wheel.position.x = x
        wheel.rotation.z = -Math.atan(Math.sinh(v)) - 2 * j * half
        contact.position.set(x, level - a * Math.cosh(v), 0.856)
      },
      '轮轴高度',
      () => wheel.position.y,
      '',
      tag('多边形轮', wheel, 0, 0, 0.519),
      tag('瞬时接点', contact, 0, 0, 0.047, -1, 1),
      tag('水平基准', line, 0, -0.356, 0, -1)
    )
  },
})
