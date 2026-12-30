import {
  model,
  range,
  bench,
  box,
  iron,
  group,
  teal,
  paint,
  rodY,
  orange,
  tan,
  deg,
  cos,
  sin,
  tag,
} from '../lib/solid.js'
import { ribbon } from '../lib/assemblies/flexible.js'
import { rubber, rig } from '../lib/assemblies/exhibit.js'
import { flow } from '../lib/flow.js'

export default model({
  refs: [],
  project: 156,
  modern: true,
  cat: '弹性结构',
  facets: { motion: ['柔性变形', '摆动 → 直线'], purpose: ['密封', '泵送'], scene: ['清洁护理'] },
  title: '拖地机清水刮条',
  type: '柔性变形',
  desc: '柔性刮条随行进方向翻边，后部狭缝收集残液。',
  detail:
    '往返移动时，软刮条的下缘随摩擦方向翻转。两条刮片之间留下吸水狭缝，蓝色示踪点从地面进入回收通道。安装角和压缩量共同改变接地弯曲。',
  english: {
    title: 'Squeegee recovery head',
    summary: 'A soft squeegee reverses its curl on the return stroke.',
    detail:
      'The lip bends against the direction of travel. Tracers enter the narrow recovery channel between the blades. Initial inclination and compression determine the curve at the floor.',
  },
  keywords: '刮条角度 压缩量',
  angle: 34,
  controls: [range('刮条安装角', 16, 38, 1, 23, '°'), range('压缩量', 0.08, 0.26, 0.01, 0.17)],
  build(g, [angle, compression]) {
    bench(g, -1.467, 8.511, 4.078)
    box(g, iron, 0, -1.302, 0, 7.863, 0.273, 3.617)
    const head = group(g)
    for (const s of [-1, 1]) box(head, teal, 0.667 * s, 0.324, 0, 0.584, 0.472, 2.593)
    box(head, paint, 0, 0.711, 0, 1.743, 0.312, 2.361)
    rodY(head, iron, 0, 1.173, 0, 0.517, 0.684)
    const lips = [-1, 1].map(s => ({ s, o: ribbon(head, s > 0 ? orange : rubber, 0, 0.081, 2.42, 46) }))
    const pickup = flow(
      head,
      [
        [0.058, -1.077, 1.013],
        [0, -0.611, 0.974],
        [0, 0.276, 0.67],
        [0, 1.273, 0.513],
      ],
      { count: 8, r: 0.081 }
    )
    const base = tan(angle * deg) * 0.693
    return rig(
      t => {
        const drag = Math.tanh(4.43 * cos(t))
        head.position.x = 1.885 * sin(t)
        for (const { s, o } of lips)
          o.bend(v => {
            const x = 0.651 * s + 0.32 * base * s * v - (base + compression) * drag * v * v
            return [x, 0.071 - 1.186 * v - (0.139 + compression) * v * (1 - v)]
          })
        pickup(3 * t)
      },
      tag('柔性刮条', lips[1].o, 0.711, -0.738, 0.941),
      tag('回收狭缝', head, 0, 0.249, 1.232, -1),
      tag('集液管', head, 0, 1.442, 0.433)
    )
  },
})
