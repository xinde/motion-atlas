import {
  model,
  range,
  bench,
  box,
  iron,
  group,
  paint,
  PI,
  sector,
  orange,
  bright,
  disc,
  brass,
  dark,
  ring,
  deg,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 16,
  modern: true,
  cat: '弹性结构',
  facets: { motion: ['摆动 → 摆动'], purpose: ['锁定与释放', '折叠与展开'], scene: ['办公文具'] },
  title: '活页夹对开环',
  type: '摆动 → 摆动',
  desc: '中间两片簧板越过中位，左右半环一起弹开或闭合。',
  detail: '两片簧板先储能，到达中位时翻向另一侧，带着半环一起分开。调整预弯角可改变张口，接缝处保留可见间隙。',
  english: {
    title: 'Split-ring binder',
    summary: 'Spring plates snap through center and part the ring halves.',
    detail:
      'The split hoops follow the opposing plates. Adjust preload to change the final opening. A small clearance remains at the seam.',
  },
  keywords: '簧板预弯 环径',
  angle: 105,
  controls: [range('预弯角', 6, 18, 1, 10, '°'), range('扣环半径', 0.78, 1.29, 0.01, 1.09)],
  build(g, [bias, r]) {
    bench(g, -2.013, 4.726, 5.263)
    box(g, iron, 0, -1.862, 0, 1.85, 0.301, 4.493)
    const halves = [-1, 1].map(s => {
      const a = group(g, 0, -1.198, 0)
      box(a, paint, s * 0.483, 0.014, 0, 0.816, 0.062, 4.167, 0.014)
      for (const z of [-1.757, 0, 1.757]) {
        const shift = s < 0 ? 0 : PI
        sector(
          a,
          z === 0 ? orange : bright,
          0,
          r,
          z,
          r + 0.075,
          r - 0.075,
          PI / 2 + shift + (s < 0 ? 0.018 : 0.097),
          1.5 * PI + shift - (s < 0 ? 0.097 : 0.018),
          0.16
        )
      }
      return a
    })
    disc(g, brass, 0, -1.198, 0, 0.042, 4.363)
    for (const z of [-2.162, 2.162]) {
      box(g, dark, 0, -1.458, z, 0.24, 0.506, 0.117, 0.014)
      ring(g, brass, 0, -1.198, z, 0.115, 0.053, 0.122, 0.003)
    }
    return rig(
      (t, u) => {
        const theta = deg * (bias + 8) * smooth(phase(u, 0.442, 0.568))
        halves[0].rotation.z = theta
        halves[1].rotation.z = -theta
      },
      tag('左半环', halves[0], -r, r, 1.832, -1),
      tag('簧板', halves[1], 0.718, 0, 1.934)
    )
  },
})
