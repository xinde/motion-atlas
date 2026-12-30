import {
  model,
  range,
  bench,
  box,
  iron,
  group,
  teal,
  orange,
  disc,
  dark,
  rodX,
  PI,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { pillar, pine, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 120,
  modern: true,
  cat: '折展结构',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['折叠与展开', '导向与支承'],
    scene: ['包装设备'],
  },
  title: '纸箱底部折页机',
  type: '摆动 → 摆动',
  desc: '短边拨指和长边导板按次序折入，检查四片纸板是否干涉。',
  detail:
    '箱体的两片短襟先折入，长襟再从下方合拢。两层折线有高度差，长襟最终停在短襟外侧。转到箱底可以检查接缝和折入顺序。',
  english: {
    title: 'Carton bottom folder',
    summary: 'Short flaps close first and long ones fold over them.',
    detail:
      'The major and minor fold lines are offset in height. The long flaps form the outside layer. Orbit underneath to see the seam and inspect the closing sequence.',
  },
  keywords: '纸箱宽 折入时差',
  angle: 128,
  controls: [range('纸箱宽度', 2.09, 3.23, 0.03, 2.75), range('折入时差', 0.06, 0.27, 0.01, 0.14)],
  build(g, [width, lag]) {
    bench(g, -2.339, 7.111, 5.273)
    const ends = []
    for (const s of [-1, 1]) {
      const x = s * 2.173,
        z = (s * width) / 2
      pillar(g, s * 2.818, -2.339, 1.146, 0, 0.294, 0.742)
      box(g, iron, s * 2.487, 0.857, 0, 0.515, 0.338, 0.681)
      box(g, pine, x, 1.211, 0, 0.062, 2.354, width - 0.083, 0.008)
      box(g, pine, 0, 1.146, z, 4.394, 2.491, 0.066, 0.009)
      const short = group(g, x, 0, 0),
        long = group(g, 0, -0.136, z)
      box(short, teal, 0, -0.68, 0, 0.061, 1.306, width - 0.156, 0.006)
      box(long, orange, 0, -width / 4, 0, 4.163, width / 2 - 0.058, 0.064, 0.008)
      for (const [o, isEnd] of [
        [short, true],
        [long, false],
      ]) {
        if (isEnd) disc(o, dark, 0, 0, 0, 0.019, width - 0.083)
        else rodX(o, dark, 0, 0, 0, 0.019, 4.234)
      }
      ends.push({ s, short, long })
    }
    return rig(
      (t, u) => {
        ends.forEach(({ short, long, s }) => {
          const d = s > 0 ? 0.061 : 0
          short.rotation.z = ((-s * PI) / 2) * smooth(phase(u, d, 0.376 + d))
          long.rotation.x = ((s * PI) / 2) * smooth(phase(u, 0.393 + lag + d, 0.939 + d))
        })
      },
      tag('短襟', ends[0].short, 0, -0.955, 0.284, -1),
      tag('长襟', ends[1].long, 1.311, -0.628, 0, 1, 1),
      tag('箱体', g, 2.144, 1.766, 0.543)
    )
  },
})
