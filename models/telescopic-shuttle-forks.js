import {
  model,
  range,
  group,
  box,
  teal,
  steel,
  iron,
  disc,
  orange,
  brass,
  dark,
  bright,
  sin,
  tag,
} from '../lib/solid.js'
import { panel, pine, rig } from '../lib/assemblies/exhibit.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 146,
  modern: true,
  cat: '索传动',
  facets: {
    motion: ['直线 → 直线', '空间复合运动'],
    purpose: ['升降', '进给'],
    scene: ['起重搬运', '输送设备'],
  },
  title: '堆垛机双向伸叉',
  type: '直线 → 直线',
  desc: '多节叉板靠分层绕绳逐级伸出，可向货架左右两侧取放。',
  detail:
    '相邻叉板保持相等的相对行程。绕过中间节端轮的索段一长一短，使上层相对下层继续前进。反向输入时另一侧索路接替，叉板收回后可向反面伸出。',
  english: {
    title: 'Telescopic shuttle forks',
    summary: 'A reeved cable cascade extends a telescopic fork in either direction.',
    detail:
      'Each intermediate pulley exchanges length between its two cable runs. Neighboring plates have equal relative travel, so the upper levels add reach. Reversing the drive transfers the pull to the opposite side.',
  },
  keywords: '层数 节间重叠',
  angle: 67,
  controls: [range('活动叉板数', 2, 3, 1, 3), range('节间重叠', 1.69, 2.39, 0.02, 2.11)],
  build(g, [n, lap]) {
    panel(g, 10.615, 4.291)
    const slides = []
    for (let i = 0; i <= n; i++) {
      const o = group(g, 0, -1.317 + i * 0.858, 0)
      box(o, i % 2 ? teal : steel, 0, 0, 0.191, 3.416, 0.595, 0.337)
      for (const s of [-1, 1]) box(o, iron, s * 1.117, 0.336, 0.164, 0.897, 0.094, 0.31)
      slides.push(o)
    }
    const lines = []
    for (let i = 1; i < n; i++)
      for (const s of [-1, 1]) {
        const z = (s > 0 ? 0.492 : 0.991) + 0.207 * (i - 1)
        const sheave = disc(slides[i], orange, 1.443 * s, 0, z, 0.293, 0.163)
        disc(slides[i], brass, 1.443 * s, 0, (0.354 + z - 0.102) / 2, 0.079, z - 0.452)
        const ends = [-1, 1].map(k => {
          const anchor = -1.011 * s
          disc(slides[i + k], dark, anchor, -k * 0.218, (0.328 + z) / 2, 0.068, z - 0.404)
          return [i + k, anchor, slides[i].position.y + k * 0.639]
        })
        lines.push({ i, s, z, ends, sheave, rope: cord(g, bright, 0.035, 81, 6) })
      }
    box(slides[n], pine, 0, 0.779, 0.219, 2.418, 0.776, 0.396)
    return rig(
      t => {
        const dx = (3.416 - lap) * sin(t)
        slides.forEach((o, i) => (o.position.x = i * dx))
        for (const { i, s, z, ends, sheave, rope } of lines) {
          const [p, q] = ends.map(([k, x, y]) => [x + k * dx, y, 0])
          rope.wrap([p, [i * dx + 1.443 * s, slides[i].position.y, 0.294 * s], q], z)
          sheave.rotation.z = dx / 0.338
        }
      },
      tag('末节货叉', slides[n], 0.191, 0, 0.396),
      tag('倍程轮', lines[0].sheave, 0, 0, 0.12, -1),
      tag('固定节', slides[0], 0.135, 0, 0.388, 1, 1)
    )
  },
})
