import {
  model,
  range,
  box,
  steel,
  paint,
  rodX,
  iron,
  group,
  ring,
  orange,
  PI,
  dark,
  polygon,
  brass,
  teal,
  sin,
  max,
  deg,
  min,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 52,
  modern: true,
  cat: '螺旋',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 旋转'],
    purpose: ['制动与止逆', '离合'],
    scene: ['骑行与代步'],
    also: ['摩擦'],
  },
  title: '轮毂倒刹',
  type: '旋转 → 直线',
  desc: '反踩时螺旋推套胀开内制动块，正踩时切回驱动。',
  detail:
    '正向踩踏时驱动环转动，反向踩踏时推套沿轴线移动。斜面推开两块制动蹄，达到轮毂内表面后停止外移。上下剖面保留蹄片与毂壁的间隙。',
  english: {
    title: 'Coaster brake',
    summary: 'Backpedaling converts hub rotation to axial thrust and shoe expansion.',
    detail:
      'The drive ring advances when pedaled forward. Reversing the input moves a tapered sleeve. Brake shoes move outward until the running clearance closes in the split hub.',
  },
  keywords: '反踩角 制动间隙',
  angle: 247,
  controls: [range('反踩角', 24, 67, 1, 53, '°'), range('蹄片初隙', 0.09, 0.26, 0.01, 0.18)],
  build(g, [angleBack, gap]) {
    panel(g, 6.815, 3.773)
    for (const s of [-1, 1]) {
      box(g, steel, 0, s * 1.338, 0.179, 5.136, 0.225, 0.302)
      box(g, paint, 1.958 * s, 0, 0.503, 0.317, 1.811, 0.966)
    }
    rodX(g, iron, 0, 0, 1.089, 0.096, 5.94)
    const drive = group(g, -2.52, 0, 1.089)
    ring(drive, orange, 0, 0, 0, 0.903, 0.116, 0.343).rotation.y = PI / 2
    rodX(drive, dark, -0.197, 0.607, 0, 0.084, 0.072)
    const sleeve = group(g)
    for (const s of [-1, 1])
      polygon(
        sleeve,
        brass,
        [
          [-0.831, s * 0.119],
          [0.343, s * 0.119],
          [0.343, s * 0.564],
          [-0.183, s * 0.564],
        ],
        0.191,
        0.331
      )
    const shoes = []
    for (const s of [-1, 1]) {
      const o = group(g)
      box(o, dark, -0.435, s * (1.036 - gap), 0.181, 2.013, 0.334, 0.311)
      polygon(
        o,
        teal,
        [
          [-0.639, s * (0.899 - gap)],
          [-0.639, s * 0.733],
          [-0.157, s * 0.298],
          [0.057, s * 0.298],
          [0.057, s * (0.899 - gap)],
        ],
        0.415,
        0.116
      )
      shoes.push([o, s])
    }
    return rig(
      t => {
        const v = sin(t),
          stroke = max(0, -v) * angleBack * deg * 0.493
        drive.rotation.x = v > 0 ? 2.656 * v : angleBack * deg * v
        sleeve.position.x = 0.224 - stroke
        for (const [o, s] of shoes) o.position.y = s * min(gap, stroke * 0.643)
      },
      tag('推套', sleeve, -0.083, 0.478, 0.369),
      tag('制动蹄', shoes[0][0], -0.635, -0.818, 0.322, 1, 1),
      tag('驱动环', drive, 0, 0.634, 0.46, -1)
    )
  },
})
