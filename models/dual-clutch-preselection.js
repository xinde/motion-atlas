import {
  model,
  pick,
  range,
  bench,
  rodX,
  steel,
  iron,
  ring,
  brass,
  PI,
  dark,
  group,
  teal,
  orange,
  bright,
  smooth,
  phase,
  sin,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { gear, meshAngle } from '../lib/gears.js'

export default model({
  refs: [],
  project: 72,
  modern: true,
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['变速', '离合'],
    scene: ['汽车'],
    also: ['离合'],
  },
  title: '双离合预选变速箱',
  type: '旋转 → 旋转',
  desc: '嵌套输入轴分别预选奇偶档，观察动力如何交接。',
  detail:
    '同心的实心轴和空心轴分别连接两对常啮合齿轮。选定下一档后，两个压盘此消彼长，输出轴转速连续过渡。齿比按齿数计算，压盘位移用于表示接合程度。',
  english: {
    title: 'Dual-clutch preselection',
    summary: 'Concentric shafts preselect a ratio while the other clutch still carries torque.',
    detail:
      'Two always-meshed gear pairs share an output shaft. The pressure plates exchange engagement smoothly. Tooth counts set the ratios and plate positions indicate clutch engagement.',
  },
  keywords: '预选档位 重叠时间',
  angle: 88,
  controls: [pick('预选齿轮组', ['低速', '中速', '高速'], 1), range('交接时间', 0.09, 0.42, 0.01, 0.23)],
  build(g, [choice, overlap]) {
    bench(g, -2.662, 8.523, 5.175)
    const y = -0.984,
      h = 1.17,
      m = (h - y) / 20
    for (const s of [-1, 1]) {
      pillar(g, s * 3.684, -2.662, h, 0, 0.413, 0.424)
    }
    rodX(g, steel, 0, h, 0, 0.132, 6.929)
    rodX(g, iron, 0, y, 0, 0.116, 6.916)
    ring(g, brass, -0.926, y, 0, 0.29, 0.149, 3.641).rotation.y = PI / 2
    ring(g, dark, -3.113, y, 0, 0.306, 0.137, 0.643).rotation.y = PI / 2
    const dogs = [-2.868, -1.748].map((x, i) => {
      const d = group(g, x, y, 0)
      ring(d, i ? teal : orange, 0, 0, 0, 0.961, 0.321, 0.246).rotation.y = PI / 2
      rodX(d, bright, 0.158, 0.717, 0, 0.098, 0.096)
      ring(g, iron, x - 0.448, y, 0, 1.037, 0.33, 0.151).rotation.y = PI / 2
      return d
    })
    const pairs = [14, 17 + 3 * choice].map((n, i) => {
      const set = group(g, 0.523 + 1.687 * i, 0, 0)
      set.rotation.y = PI / 2
      const lower = gear(set, 0, y, 0, n, m, i ? teal : orange, {
        d: 0.329,
        h: i ? 0.15 : 0.326,
        detail: false,
      })
      const upper = gear(set, 0, h, 0, 40 - n, m, steel, { d: 0.329, h: 0.167, detail: false })
      return { lower, upper, n }
    })
    return rig(
      (t, u) => {
        const f = smooth(phase(u, 0.5 - overlap, 0.5 + overlap))
        const a = 14 / 26,
          b = pairs[1].n / (40 - pairs[1].n)
        const out = -(a + b) * 0.5 * t + 0.5 * (b - a) * sin(t)
        pairs.forEach(({ lower, upper, n }, i) => {
          lower.rotation.z = dogs[i].rotation.x = (-out * (40 - n)) / n
          upper.rotation.z = meshAngle(lower.rotation.z, n, 40 - n, PI / 2)
          dogs[i].position.x = (i ? -1.748 : -2.868) - 0.208 * (i ? f : 1 - f)
        })
      },
      tag('奇数档离合', dogs[0], 0, 0.769, 0.477, -1),
      tag('偶数档离合', dogs[1], 0, 0.319, 0.851),
      tag('预选齿轮', pairs[1].upper, 0, 0.447, 0.239)
    )
  },
})
