import {
  model,
  range,
  bench,
  paint,
  tan,
  deg,
  rodY,
  dark,
  orange,
  teal,
  smooth,
  phase,
  sin,
  PI,
  tag,
} from '../lib/solid.js'
import { washerY, rig } from '../lib/assemblies/exhibit.js'
import { membrane } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 182,
  modern: true,
  cat: '折展结构',
  facets: {
    motion: ['柔性变形', '空间复合运动'],
    purpose: ['折叠与展开', '密封'],
    scene: ['日用器具', '运动器材'],
    also: ['弹性结构'],
  },
  title: '折叠露营碗',
  type: '柔性变形',
  desc: '薄壁台阶逐圈翻折，比较压缩和展开时的稳定形状。',
  detail:
    '碗壁由交替朝向的环形薄壁构成。底部折层先越过翻折点，随后外层逐圈下移，反拖可看见复原次序。用平滑过渡表示稳定形态切换。',
  english: {
    title: 'Bistable bellows cup',
    summary: 'A tapered stack of flexible rings collapses in sequence.',
    detail:
      'Alternate rings invert as the cup shortens. The lowest fold snaps through first, followed by successive outer folds. Reversing the motion shows the recovery order.',
  },
  keywords: '折层数 锥角',
  angle: 84,
  controls: [range('折层数', 3, 6, 1, 4), range('锥角', 14, 26, 1, 21, '°')],
  build(g, [n, tilt]) {
    bench(g, -1.948, 5.396, 4.902)
    const base = 0.932,
      step = 2.976 / n
    const lip = washerY(
      g,
      paint,
      0,
      0,
      0,
      base + 2.976 * tan(tilt * deg) + 0.094,
      base + 2.976 * tan(tilt * deg) - 0.073,
      0.183
    )
    rodY(g, dark, 0, -1.796, 0, 0.982, 0.245)
    const skin = Array.from({ length: n }, (_, i) => membrane(g, i % 2 ? orange : teal, 26, 64))
    return rig(
      (t, u) => {
        let y = -1.639
        const dr = step * tan(tilt * deg)
        skin.forEach((wall, i) => {
          const fold = smooth(phase(u, i / (n + 1), (i + 2) / (n + 1)))
          const h = (1 - 0.789 * fold) * step
          wall.form(v => {
            const f = sin(PI * v) * (i === n - 1 ? (1 - v) ** 2 : 1)
            return [base + dr * (i + v), y + h * v + 0.264 * step * fold * f]
          })
          y += h
        })
        lip.position.y = y + 0.116
      },
      tag('折叠杯口', lip, 0, 0.052, 1.624),
      tag('翻转折层', skin[0], 0.871, -1.386, 0.546, -1),
      tag('杯底', g, -0.563, -1.721, 0.836, -1, 1)
    )
  },
})
