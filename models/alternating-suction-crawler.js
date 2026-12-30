import {
  model,
  range,
  bench,
  iron,
  box,
  glass,
  orange,
  group,
  disc,
  teal,
  ring,
  steel,
  brass,
  sin,
  deg,
  smooth,
  phase,
  xy,
  cos,
  place,
  tag,
} from '../lib/solid.js'
import { frame, blade, rubber, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 158,
  modern: true,
  cat: '间歇',
  facets: {
    motion: ['往复 → 步进', '空间复合运动'],
    purpose: ['夹紧', '推进与操舵'],
    scene: ['清洁护理', '机器人'],
    also: ['气动'],
  },
  title: '双杯交替爬窗底盘',
  type: '往复 → 步进',
  desc: '两只吸附脚交替固定于窗面，机身在两次吸附之间旋转变位。',
  detail:
    '一只吸盘固定在玻璃上，另一只先卸压再绕支点摆到高处。随后交换固定脚并重复动作。前后拖动可以核对机身跨度保持不变，以及换脚时是否有双脚吸附的停顿。',
  english: {
    title: 'Alternating suction crawler',
    summary: 'One cup holds the glass while the other swings upward.',
    detail:
      'The moving foot lifts, rotates about the planted cup and reseals. After a short double-support interval the roles swap. The rigid span between cup centers never changes.',
  },
  keywords: '两脚跨度 换步角',
  angle: 133,
  controls: [range('吸盘跨度', 1.66, 2.42, 0.02, 2.08), range('换步角', 14, 37, 1, 28, '°')],
  build(g, [length, angle]) {
    bench(g, -3.336, 6.924, 2.928)
    frame(g, iron, 0, -0.03, 0, 6.416, 6.531, 0.236, 0.381)
    box(g, glass, 0, 0, 0, 5.957, 6.062, 0.167)
    const bar = blade(g, orange, 0, 0, 0.841, length, 0.554, 0.236, false)
    const cups = [-1, 1].map((s, i) => {
      const o = group(g)
      disc(o, teal, 0, 0, 0.183, 0.655, 0.149)
      ring(o, rubber, 0, 0, 0.281, 0.667, 0.517, 0.106)
      disc(o, steel, 0, 0, 0.393, 0.354, 0.197)
      disc(o, brass, 0, 0, 0.506, 0.172, 0.167)
      const pin = disc(g, i ? steel : iron, 0, 0, 0.668, 0.131, 0.049)
      return { o, pin }
    })
    return rig(
      (t, u) => {
        const f = 2 * u,
          h = length * sin(angle * deg)
        const a =
          -angle * deg + 2 * angle * deg * (smooth(phase(f, 0.101, 0.896)) - smooth(phase(f, 1.102, 1.906)))
        const start =
          f <= 1 ? [-length / 2, -h * 0.5] : xy(-length / 2 + length * cos(angle * deg), h * 0.5, -length, a)
        const end = xy(...start, length, a)
        place(bar, start, a)
        cups.forEach(({ o, pin }, i) => {
          const rise = 0.052 * (smooth(phase(f, i, i + 0.101)) - smooth(phase(f, i + 0.906, i + 1)))
          place(o, i ? end : start)
          place(pin, i ? end : start)
          o.position.z = rise
          pin.position.z = 0.666 + rise * 0.029
        })
      },
      tag('支承吸盘', cups[0].o, 0, 0, 0.629, -1),
      tag('摆移吸盘', cups[1].o, 0, 0, 0.633),
      tag('刚性机身', bar, length / 2, 0, 0.143)
    )
  },
})
