import {
  model,
  range,
  bench,
  deg,
  group,
  disc,
  iron,
  sin,
  orange,
  TAU,
  mod,
  mix,
  cos,
  PI,
  tag,
} from '../lib/solid.js'
import { pillar, rubber, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 134,
  modern: true,
  cat: '带传动',
  facets: { motion: ['旋转 → 旋转', '空间复合运动'], purpose: ['张紧', '导向与支承'], scene: ['运动器材'] },
  title: '跑步机滚筒调偏',
  type: '旋转 → 旋转',
  desc: '改变尾滚筒的微小偏角，观察跑带沿滚筒轴向逐渐移动。',
  detail:
    '尾辊相对前辊轻微偏斜，两条直边分别连接对应的切点。横移量用有界函数表示，比较偏角和张力差同向或反向时的跑带位置。标线沿带面行走。',
  english: {
    title: 'Treadmill belt tracking',
    summary: 'A skewed tail roller and unequal edge tension shift a treadmill belt.',
    detail:
      'Each straight run joins corresponding tangent points on the two rollers. A bounded drift curve illustrates reinforcing and opposing tracking effects. A stripe travels around the loop.',
  },
  keywords: '尾辊偏角 两侧张力差',
  angle: 73,
  controls: [range('尾辊偏角', -4, 4, 0.25, 2.25), range('张力差', -0.32, 0.32, 0.02, 0.08)],
  build(g, [skew, bias]) {
    bench(g, -1.366, 8.533, 5.415)
    const a = skew * deg,
      R = 0.609,
      L = 5.986
    const rollers = [-1, 1].map(s => {
      const o = group(g, (L * s) / 2, 0, 0)
      o.rotation.y = s < 0 ? a : 0
      disc(o, iron, 0, 0, 0, R - 0.037, 4.136)
      for (const k of [-1, 1]) {
        const z = k * 2.214
        pillar(g, (L * s) / 2 + (s < 0 ? z * sin(a) : 0), -1.366, 0.156, z, 0.415, 0.267)
        disc(o, orange, 0, 0, k * 1.994, 0.617, 0.137)
      }
      return o
    })
    const belt = gridSurface(g, rubber, 128, 8)
    const line = gridSurface(g, orange, 3, 8)
    const path = 2 * L + TAU * R
    function point(u, z, r) {
      const d = mod(u, path)
      if (d < L) return [mix(-L / 2 + z * sin(a), L / 2, d / L), r, z * mix(cos(a), 1, d / L)]
      if (d < L + PI * R) {
        const b = (d - L) / R
        return [L / 2 + r * sin(b), r * cos(b), z]
      }
      if (d < 2 * L + PI * R) {
        const q = (d - L - PI * R) / L
        return [mix(L / 2, -L / 2 + z * sin(a), q), -r, z * mix(1, cos(a), q)]
      }
      const b = (d - 2 * L - PI * R) / R
      return [-L / 2 - r * sin(b) * cos(a) + z * sin(a), -r * cos(b), z * cos(a) + r * sin(b) * sin(a)]
    }
    return rig(
      t => {
        const drift = 0.425 * Math.tanh((0.337 * skew + 2.4 * bias) * sin(t * 0.5))
        belt.reshape((u, v) => point(u * path, (v - 0.5) * 2.886 + drift, R))
        line.reshape((u, v) => point(t * 2.678 + 0.172 * u, (v - 0.5) * 2.887 + drift, R + 0.023))
        rollers.forEach((o, i) => o.rotation.set(0, i ? 0 : a, (-t * 2.678) / R, 'YXZ'))
      },
      tag('尾滚筒', rollers[0], 0, 0, 2.076, -1),
      tag('跑带', belt, 0.675, 0.601, 0.634),
      tag('跟踪标线', line, 0, 0, 0)
    )
  },
})
