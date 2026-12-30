import {
  model,
  range,
  bench,
  group,
  box,
  dark,
  iron,
  glass,
  strut,
  teal,
  orange,
  steel,
  coil,
  bright,
  min,
  hypot,
  atan2,
  cos,
  sin,
  tag,
} from '../lib/solid.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 150,
  modern: true,
  cat: '振动',
  facets: { motion: ['摆动 → 摆动', '柔性变形'], purpose: ['减振与缓冲', '平衡与补偿'], scene: ['建筑与家具'] },
  title: '高楼调谐质量阻尼器',
  type: '摆动 → 摆动',
  desc: '主体与附加质量通过弹簧阻尼相连，比较两者的相位和振幅。',
  detail:
    '楼顶与附加质量用弹簧阻尼器连接。按双自由度线性系统的稳态谐波响应计算两者位移，并用同一比例缩放。观察激励频率经过调谐区间时的相对振幅和相位。',
  english: {
    title: 'Tuned mass damper',
    summary: 'A tuned rooftop mass oscillates relative to the tower.',
    detail:
      'A linear two-degree-of-freedom model gives the steady harmonic response. Both displacements use a common display scale. Compare amplitude and phase near the tuning frequency.',
  },
  keywords: '质量比 激励频率 阻尼',
  angle: 85,
  controls: [
    range('附加质量比', 0.03, 0.17, 0.01, 0.09),
    range('激励频率比', 0.58, 1.46, 0.02, 1.04),
    range('阻尼比', 0.04, 0.32, 0.01, 0.12),
  ],
  build(g, [mass, frequency, damping]) {
    bench(g, -3.117, 6.017, 4.493)
    const floors = Array.from({ length: 7 }, (_, i) => {
      const slab = group(g, 0, -3.018 + i * 0.782, 0)
      box(slab, i === 6 ? dark : iron, 0, 0, 0, 3.049, 0.153, 2.017)
      for (const s of [-1, 1]) if (i !== 6) box(slab, glass, 0, 0.397, s * 0.873, 2.425, 0.593, 0.059)
      return slab
    })
    const posts = []
    for (let i = 0; i < 6; i++)
      for (const s of [-1, 1])
        for (const k of [-1, 1]) posts.push({ i, s, k, o: strut(g, teal, [0, 0, 0], [0, 1, 0], 0.086) })
    const roof = floors[6]
    const w = 0.735 + mass * 2.31
    const weight = box(g, orange, 0, 2.196, 0, w, 0.842, 1.338, 0.141)
    const dampers = [-1, 1].map(s => {
      box(roof, steel, s * 1.422, 0.621, 0, 0.158, 1.141, 1.031)
      return [s, coil(g, bright, [0, 0, 0], [1, 0, 0], 0.152, 0.021, 6)]
    })
    const f = frequency,
      k = 1 / (1 + mass),
      re = k * k,
      im = 2 * k * f * damping
    const A = re - f * f,
      B = 1 - f * f,
      C = 0.068 * f
    const dr = A * B - C * im - mass * f * f * re,
      di = im * B + A * C - mass * f * f * im
    const scale = min(0.031 / hypot(dr, di), 0.462 / (f * f))
    return rig(
      t => {
        const a = f * t - atan2(di, dr)
        const x = scale * (A * cos(a) - im * sin(a)),
          y = scale * (re * cos(a) - im * sin(a))
        floors.forEach((o, i) => (o.position.x = x * (i / 6) ** 1.3))
        for (const { i, s, k, o } of posts) {
          const start = floors[i].position,
            end = floors[i + 1].position
          o.join(
            [start.x + s * 1.339, start.y + 0.104, k * 0.817],
            [end.x + s * 1.339, end.y - 0.104, k * 0.817]
          )
        }
        weight.position.x = y
        for (const [s, o] of dampers) o.join([x + s * 1.309, 2.167, 0], [y + s * (w / 2 + 0.036), 2.167, 0])
      },
      tag('附加质量块', weight, 0, 0.294, 0.626),
      tag('屋顶楼板', roof, -1.209, 0, 0.972, -1),
      tag('塔楼', floors[2], 1.033, 0, 1.027, 1, 1)
    )
  },
})
