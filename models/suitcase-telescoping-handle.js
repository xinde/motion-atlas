import {
  model,
  range,
  bench,
  box,
  paint,
  dark,
  group,
  steel,
  iron,
  orange,
  smooth,
  phase,
  min,
  tag,
} from '../lib/solid.js'
import { washerY, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 17,
  modern: true,
  cat: '滚动导向',
  facets: { motion: ['直线 → 直线'], purpose: ['锁定与释放', '升降'], scene: ['日用器具', '公共交通'] },
  title: '伸缩拉杆箱',
  type: '直线 → 直线',
  desc: '按钮通过两根内杆同步缩回锁销，多级管依次解锁。',
  detail:
    '先压下按钮，再按顺序拉开伸缩管。两边同级的管套共用高度，弹销在到达定位孔后伸出。内杆传动简化为同步动作。',
  english: {
    title: 'Suitcase telescoping handle',
    summary: 'The handle unlocks before its nested tubes extend in sequence.',
    detail:
      'Both sides use the same travel schedule. The button retracts the catches, which project at the end of travel. The internal release rods are represented by synchronized motion.',
  },
  keywords: '伸缩级数 孔距',
  angle: 146,
  controls: [range('套管级数', 2, 3, 1, 3), range('孔距', 0.68, 1.18, 0.02, 1.06)],
  build(g, [n, stroke]) {
    bench(g, -2.933, 4.533, 2.4)
    box(g, paint, 0, -2.069, -0.524, 3.916, 1.701, 0.689, 0.125)
    for (const x of [-1.661, -1.115, -0.567, 0, 0.567, 1.115, 1.661])
      box(g, dark, x, -2.036, -0.873, 0.239, 1.356, 0.076)
    const sections = []
    for (let i = 0; i <= n; i++) {
      const o = group(g)
      const r = 0.314 - 0.061 * i
      for (const x of [-1.147, 1.147]) {
        washerY(o, i ? steel : dark, x, 0, 0.171, r, r - 0.038, 1.383)
        washerY(o, i ? iron : orange, x, 0.663, 0.171, r + 0.014, r - 0.039, 0.081)
      }
      sections.push(o)
    }
    const top = sections.at(-1)
    box(top, dark, 0, 0.827, 0.171, 2.752, 0.183, 0.489, 0.059)
    for (const x of [-0.944, 0.944]) box(top, dark, x, 0.971, 0.171, 0.865, 0.125, 0.489, 0.036)
    const button = box(top, orange, 0, 1.063, 0.171, 0.942, 0.077, 0.283)
    return rig(
      (t, u) => {
        const unlock = smooth(phase(u, 0, 0.105)) - smooth(phase(u, 0.906, 1))
        button.position.y = 1.049 - 0.072 * unlock
        const p = n * phase(u, 0.1, 0.9)
        sections.forEach((o, i) => (o.position.y = -2.199 + stroke * min(p, i)))
      },
      tag('释放按钮', button, 0, 0, 0.088),
      tag('内套管', top, 1.147, 0, 0.307),
      tag('外套管', sections[0], -1.147, 0.112, 0.483, -1)
    )
  },
})
