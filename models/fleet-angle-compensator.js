import {
  model,
  range,
  bench,
  group,
  rodX,
  steel,
  dark,
  iron,
  min,
  floor,
  smooth,
  phase,
  brass,
  orange,
  TAU,
  mix,
  cos,
  sin,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 147,
  modern: true,
  cat: '起重',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 旋转'],
    purpose: ['导向与支承', '张紧'],
    scene: ['起重搬运'],
    also: ['索传动'],
  },
  title: '起重卷筒偏角补偿架',
  type: '旋转 → 直线',
  desc: '导绳架随卷层半径补偿斜拉角，观察换层时的绳路。',
  detail:
    '钢索沿卷筒排布，到达端部后反向排入下一层。换层时卷绕半径逐渐增加，导轮架同时横移和升高。侧视可比较绳段的偏斜。已放大的绳距便于观察。',
  english: {
    title: 'Fleet-angle compensator',
    summary: 'A traveling guide compensates for increasing drum radius.',
    detail:
      'At each flange the winding reverses direction and climbs to the next layer. The guide rises and shifts to follow the lead point. Pitch is enlarged for visibility.',
  },
  keywords: '卷层 导轮位置',
  angle: 77,
  controls: [range('卷层数', 2, 4, 1, 3), range('导轮距离', 1.76, 2.51, 0.01, 2.11)],
  build(g, [n, guide]) {
    bench(g, -1.674, 7.791, 4.427)
    for (const x of [-3.169, 3.169]) pillar(g, x, -1.674, -0.282, 0, 0.444, 0.754)
    const drum = group(g)
    rodX(drum, steel, 0, 0, 0, 0.253, 7.115)
    rodX(drum, dark, 0, 0, 0, 0.684, 4.797)
    for (const x of [-2.511, 2.511]) rodX(drum, iron, x, 0, 0, 1.333, 0.18)
    const turns = 14,
      R = 0.754
    function pose(q) {
      const k = min(n - 1, floor(q)),
        v = q - k
      const r = R + 0.133 * (k + (k < n - 1 ? smooth(phase(v, 0.865, 1)) : 0))
      return [4.311 * (k % 2 ? 0.5 - v : v - 0.5), r]
    }
    const cable = cord(g, brass, 0.046, n * turns * 26, 7)
    const guideWheel = group(g)
    rodX(guideWheel, orange, 0, 0, 0, 0.284, 0.432)
    for (const x of [-0.264, 0.264]) rodX(guideWheel, steel, x, 0, 0, 0.412, 0.067)
    return rig(
      (t, u) => {
        const q = 0.212 + (n - 0.212) * u
        drum.rotation.x = -q * turns * TAU
        const [x, r] = pose(q),
          X = x * 0.789
        cable.setPath(v => {
          if (v > 0.91) {
            const h = phase(v, 0.91, 1)
            return [mix(x, X, h), r, h * (guide + 0.136)]
          }
          v /= 0.91
          return wound(v)
        })
        function wound(v) {
          const [x, r] = pose(q * v)
          const a = turns * TAU * q * (v - 1)
          return [x, r * cos(a), r * sin(a)]
        }
        guideWheel.position.set(X, r - 0.361, guide)
        guideWheel.rotation.x = (-q * turns * TAU * R) / 0.284
      },
      tag('卷层', cable, 0, 1.186, 0.241),
      tag('导绳轮', guideWheel, 0, 0.226, 0.109),
      tag('卷筒', drum, -2.527, 0.813, 0, -1)
    )
  },
})
