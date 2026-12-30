import {
  model,
  range,
  bench,
  disc,
  dark,
  steel,
  TAU,
  xy,
  cos,
  teal,
  iron,
  sin,
  brass,
  orange,
  place,
  tag,
} from '../lib/solid.js'
import { pillar, blade, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 81,
  modern: true,
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 旋转', '柔性变形'],
    purpose: ['减速', '动力传递'],
    scene: ['机器人', '工业传动'],
    also: ['弹性结构'],
  },
  title: '谐波减速器',
  type: '旋转 → 旋转',
  desc: '椭圆波发生器使柔轮在两处啮合，齿数差累积成慢转。',
  detail:
    '固定刚轮包围柔轮，波发生器让柔轮沿两个长轴端接近刚轮。输入每转一圈，柔轮沿反方向退过两轮相差的齿数。采用周期齿廓和连续变形曲面，橙点标记柔轮材料位置。',
  english: {
    title: 'Strain-wave drive',
    summary: 'An elliptical input brings a flexspline into mesh in two opposed zones.',
    detail:
      'With the circular spline fixed, one wave-generator turn moves the flexspline backward by the tooth difference. A periodic tooth profile shows engagement. The orange marker follows the flexible material.',
  },
  keywords: '齿数差 椭圆率',
  angle: 39,
  controls: [range('齿数差', 2, 4, 2, 2), range('径向变形', 0.22, 0.38, 0.01, 0.31)],
  build(g, [diff, ecc]) {
    bench(g, -2.373, 5.73, 3.683)
    pillar(g, 0, -2.373, -0.762, -0.623, 0.794, 0.644)
    disc(g, dark, 0, 0, -0.299, 1.943, 0.19)
    const N = 64,
      n = N - diff,
      R = 1.714
    const outside = gridSurface(g, steel, N * 10, 4)
    outside.reshape((v, w, i, j) => {
      const a = v * TAU
      return [
        ...xy(0, 0, j === 1 || j === 2 ? 2.096 : R + 0.034 * cos(N * a), a),
        j === 2 || j === 3 ? 0.129 : -0.173,
      ]
    })
    const flexible = gridSurface(g, teal, n * 10, 4)
    const generator = gridSurface(g, iron, 156, 4)
    const core = a => R - 0.245 - ecc * sin(a) ** 2
    generator.reshape((v, w, i, j) => {
      const a = v * TAU
      return [...xy(0, 0, j === 1 || j === 2 ? core(a) - 0.035 : 0.303, a), j === 2 || j === 3 ? 0.251 : -0.143]
    })
    disc(g, brass, 0, 0, 0.093, 0.283, 0.538)
    const input = blade(g, orange, 0, 0, 0.417, 1.206, 0.146, 0.105, false)
    const marker = disc(g, orange, 0, 0, 0.265, 0.089, 0.089)
    return rig(
      t => {
        input.rotation.z = generator.rotation.z = t
        const phi = (-t * diff) / n
        flexible.reshape((v, w, i, j) => {
          const a = v * TAU + phi
          const r = core(a - t) + (j === 1 || j === 2 ? 0.213 + 0.034 * cos(n * v * TAU) : 0)
          return [...xy(0, 0, r, a), j === 2 || j === 3 ? 0.196 : -0.156]
        })
        place(marker, xy(0, 0, core(phi - t) + 0.098, phi))
      },
      tag('波发生器', input, 0.917, 0, 0.071),
      tag('柔轮标记', marker, 0, 0, 0.076),
      tag('固定刚轮', outside, -1.932, 0.048, 0.154, -1)
    )
  },
})
