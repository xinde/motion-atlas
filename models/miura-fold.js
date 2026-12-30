import { model, range, bench, teal, orange, brass, group, deg, cos, sin, sqrt, tag } from '../lib/solid.js'
import { pillar, blue, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 183,
  modern: true,
  cat: '折展结构',
  facets: {
    motion: ['空间复合运动', '柔性变形'],
    purpose: ['折叠与展开', '导向与支承'],
    scene: ['建筑与家具', '日用器具'],
  },
  title: '三浦折叠遮阳板',
  type: '空间复合运动',
  desc: '一组平行四边形沿山谷折线联动，两个平面方向同时伸缩。',
  detail:
    '以两组交替方向的等长边构造平行四边形，保持面片边长和内角不变。沿一个方向收拢时，另一方向的投影也缩短。相邻面片共用折线顶点。',
  english: {
    title: 'Miura fold',
    summary: 'A Miura sheet contracts in two directions from a single fold angle.',
    detail:
      'Two alternating edge vectors preserve the lengths and sector angle of every parallelogram. Adjacent panels use identical crease endpoints so they stay joined during folding.',
  },
  keywords: '折角 单元夹角',
  angle: 93,
  controls: [range('最大折角', 29, 49, 1, 46, '°'), range('单元夹角', 54, 78, 1, 62, '°')],
  build(g, [limit, skew]) {
    bench(g, -0.756, 8.596, 5.917)
    const A = 0.913,
      B = 0.873,
      N = 7,
      M = 6
    const origin = [-3.371, 0, -2.119]
    pillar(g, origin[0], -0.756, -0.026, origin[2], 0.216, 0.243)
    const panels = []
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        panels.push({ i, j, o: gridSurface(g, i % 2 ? (j % 2 ? teal : blue) : j % 2 ? orange : brass, 1, 1) })
      }
    // The label follows the free vertex, which has no hinge fitting.
    const end = group(g)
    return rig(
      (t, u) => {
        const a = limit * deg * u,
          dx = A * cos(a),
          dy = A * sin(a)
        const offset = (B * cos(skew * deg)) / cos(a)
        const dz = sqrt(B * B - offset * offset)
        const point = (i, j) => [origin[0] + dx * i + (j % 2) * offset, (i % 2) * dy, origin[2] + dz * j]
        for (const { i, j, o } of panels) o.reshape((v, w) => point(i + v, j + w))
        end.position.set(...point(N, M))
      },
      tag('固定角', g, ...origin, -1),
      tag('展开角点', end, 0, 0.084, 0),
      tag('山折线', panels[0].o, -2.638, 0.277, -1.465)
    )
  },
})
