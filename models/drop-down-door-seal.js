import { model, range, group, box, dark, brass, steel, orange, sqrt, atan2, tag } from '../lib/solid.js'
import { panel, pine, rubber, blade, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 8,
  modern: true,
  cat: '连杆',
  facets: { motion: ['直线 → 直线'], purpose: ['密封', '导向与支承'], scene: ['建筑与家具'] },
  title: '落地式门底密封条',
  type: '直线 → 直线',
  desc: '门框按压端部触头，平行簧片让长胶条整体下降。',
  detail:
    '关门时左侧触头带动横条，平行摆片一起转动，让下方橡胶密封条水平下落。这里把簧片等效为铰接片，位移由片长和水平投影决定。',
  english: {
    title: 'Drop-down door seal',
    summary: 'A plunger lowers the full-width seal as the door closes.',
    detail:
      'The parallel leaves are represented by hinged strips. As their horizontal projection shortens, both ends of the rubber seal move down equally.',
  },
  keywords: '触头行程 弹片长度',
  angle: 132,
  controls: [range('触头行程', 0.22, 0.8, 0.01, 0.6), range('簧片长度', 0.86, 1.32, 0.01, 1.1)],
  build(g, [travel, length]) {
    panel(g, 7.23, 2.631)
    const p = group(g)
    box(g, pine, 0, 0.85, 0.186, 6.011, 0.623, 0.344)
    box(g, dark, 0, 0.488, 0.108, 6.34, 0.158, 0.196)
    const rod = box(g, brass, 0, 0.249, 0.103, 6.024, 0.18, 0.178)
    const seal = box(p, rubber, 0, -0.196, 0.135, 5.638, 0.214, 0.194)
    box(p, steel, 0, 0, 0.115, 5.632, 0.188, 0.212)
    const links = [-2.01, -0.12, 1.81].map(x => blade(g, orange, x, 0.417, 0.314, length, 0.14, 0.15))
    return rig(
      (t, u) => {
        const delta = travel * u
        const dx = 0.867 * length - delta
        const dy = sqrt(length * length - dx * dx)
        rod.position.x = -0.45 + delta
        p.position.set(dx - 0.52, 0.417 - dy, 0)
        links.forEach(o => (o.rotation.z = atan2(-dy, dx)))
      },
      tag('门框触头', rod, -2.72, 0, 0.105, -1),
      tag('密封胶条', seal, 1.943, 0, 0.126, 1, 1)
    )
  },
})
