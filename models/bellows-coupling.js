import {
  model,
  range,
  bench,
  group,
  rodX,
  iron,
  teal,
  orange,
  brass,
  bright,
  deg,
  sin,
  cos,
  TAU,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 105,
  modern: true,
  cat: '联轴器',
  facets: {
    motion: ['旋转 → 旋转', '柔性变形'],
    purpose: ['动力传递', '平衡与补偿'],
    scene: ['机床', '工业传动'],
    also: ['弹性结构'],
  },
  title: '金属波纹管联轴器',
  type: '旋转 → 旋转',
  desc: '褶皱弹性体传递扭矩并容纳角偏差和轴向变形。',
  detail:
    '两端法兰同步转动，右端同时发生轴向移动和小角度偏转。波纹截面沿弯曲的中心线重新布置，内侧褶距缩短，外侧褶距拉开。',
  english: {
    title: 'Bellows coupling',
    summary: 'A thin corrugated wall accommodates shaft tilt and compression.',
    detail:
      'Both hubs rotate in phase. As the right hub shifts and tilts, sections normal to the curved centerline follow it. The folds crowd on the inside and open on the outside.',
  },
  keywords: '褶数 轴向压缩量',
  angle: 88,
  controls: [
    range('波纹褶数', 6, 12, 1, 9),
    range('轴向压缩', 0.11, 0.69, 0.02, 0.41),
    range('轴偏角', 4, 18, 1, 11, '°'),
  ],
  build(g, [n, compress, tilt]) {
    bench(g, -2.124, 8.376, 3.974)
    pillar(g, -3.241, -2.124, -0.331, 0, 0.574, 0.731)
    const hubs = [-1, 1].map(s => {
      const o = group(g, s * 1.786, 0, 0)
      rodX(o, iron, 0.86 * s, 0, 0, 0.298, 1.913)
      rodX(o, s > 0 ? teal : orange, 0.166 * s, 0, 0, 1.191, 0.296)
      rodX(o, brass, 0.347 * s, 0.819, 0, 0.136, 0.095)
      return o
    })
    const sleeve = gridSurface(g, bright, n * 14, 40)
    return rig(
      (t, u) => {
        const l = 3.572 - compress * u,
          m = tilt * deg * sin(t)
        const c = m === 0 ? 1 : sin(m) / m,
          s = m === 0 ? 0 : (1 - cos(m)) / m
        hubs[0].rotation.x = t
        hubs[1].rotation.set(t, 0, m, 'ZYX')
        hubs[1].position.set(-1.786 + l * c, l * s, 0)
        sleeve.reshape((v, w) => {
          const a = v * m,
            r = 0.981 - 0.169 * cos(TAU * n * v),
            theta = w * TAU + t
          const x = m ? (l * sin(a)) / m : l * v,
            y = m ? (l * (1 - cos(a))) / m : 0
          return [x - 1.786 - r * cos(theta) * sin(a), y + r * cos(theta) * cos(a), r * sin(theta)]
        })
      },
      tag('金属波纹管', sleeve, 0, 0.417, 0.972, -1),
      tag('偏转法兰', hubs[1], 0.184, 0.531, 0.756)
    )
  },
})
