import {
  model,
  range,
  bench,
  group,
  disc,
  steel,
  dark,
  brass,
  box,
  iron,
  min,
  smooth,
  phase,
  cos,
  max,
  sin,
  tag,
} from '../lib/solid.js'
import { pillar, stud, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { visual } from '../lib/flow.js'

export default model({
  refs: [],
  project: 181,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['柔性变形', '曲线轨迹'],
    purpose: ['导向与支承', '折叠与展开'],
    scene: ['手动工具', '仪器仪表'],
  },
  title: '卷尺自立钢带',
  type: '柔性变形',
  desc: '横向弧面使伸出段保持挺直，回卷时截面逐渐变平。',
  detail:
    '将钢带从卷筒拉出时，截面由平直逐渐变成拱形。展开段保留横向弧度，卷入段沿筒面弯曲。通过端面观察曲率变化，比较同宽度下的截面形状。',
  english: {
    title: 'Tape spring',
    summary: 'A coiled tape regains transverse curvature as it extends.',
    detail:
      'The wrapped portion follows the reel while a gradual transition restores the curved section of the straight span. Look along the end of the tape to compare cross sections.',
  },
  keywords: '带宽 横向曲率',
  angle: 126,
  controls: [range('钢带宽度', 0.82, 1.52, 0.02, 1.18), range('横向曲率', 0.31, 1.16, 0.01, 0.86)],
  build(g, [width, curve]) {
    bench(g, -1.831, 9.875, 3.942)
    const x = -2.963,
      r = 1.008
    for (const s of [-1, 1]) pillar(g, x, -1.831, -0.083, s * 1.376, 0.418, 0.351)
    const reel = group(g, x, 0, 0)
    disc(reel, steel, 0, 0, 0, r - 0.026, 1.494)
    for (const s of [-1, 1]) disc(reel, dark, 0, 0, s * 0.935, 1.094, 0.186)
    disc(reel, brass, 0, 0, 0, 0.277, 2.334)
    stud(reel, 0.741, 0, 1.035, 0.123)
    const tape = gridSurface(g, brass, 120, 22)
    const end = box(g, iron, 0, r - 0.184, 0, 0.144, 0.658, width)
    const ticks = []
    for (let i = 1; i < 33; i++) ticks.push(visual(gridSurface(g, dark, 1, 4)))
    return rig(
      (t, u) => {
        const length = 1.456 + 4.611 * u
        reel.rotation.z = -length / r
        function point(s, w, lift = 0) {
          const a = min(0, s / r),
            k = curve * smooth(phase(s, 0, 1.044)),
            z = (w - 0.5) * width
          const dy = k ? (1 - cos(k * z)) / k : 0
          return [x + max(0, s) + (r + lift) * sin(a), (r + lift) * cos(a) + dy, k ? sin(k * z) / k : z]
        }
        tape.reshape((v, w) => point(length - 6.773 * (1 - v), w))
        ticks.forEach((o, i) =>
          o.reshape((v, w) => point(length - (i + 1) * 0.199 + 0.018 * v, w * (i % 5 ? 0.212 : 0.42), 0.012))
        )
        end.position.x = x + length + 0.087
      },
      tag('卷芯', reel, 0.231, 0.418, 1.039, -1),
      tag('拱形钢带', tape, 0, r, 0.362),
      tag('尺钩', end, 0, -0.268, 0.413)
    )
  },
})
