import {
  model,
  range,
  iron,
  disc,
  steel,
  group,
  teal,
  box,
  orange,
  brass,
  coil,
  bright,
  sin,
  rotate,
  tag,
} from '../lib/solid.js'
import { panel, drum, stud, dial, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 84,
  modern: true,
  cat: '弹性结构',
  facets: { motion: ['摆动 → 摆动', '柔性变形'], purpose: ['计数与测量', '动力传递'], scene: ['机器人'] },
  title: '串联弹性关节',
  type: '摆动 → 摆动',
  desc: '电机端和负载端通过弹性元件连接，从相对角读出扭矩。',
  detail:
    '电机端的叉架交替压缩两侧弹簧，带动负载指针。看输入刻线与输出指针的相对角可估计弹性扭矩。相对角由简化的周期负载响应给出，不含闭环控制。',
  english: {
    title: 'Series elastic joint',
    summary: 'A pair of springs transmits joint torque and reveals deflection.',
    detail:
      'The fork alternately loads the two springs. The gap between the motor mark and output pointer indicates elastic torque. A periodic load response illustrates the joint without a feedback controller.',
  },
  keywords: '弹簧刚度 负载惯量',
  angle: 82,
  controls: [range('弹性元件刚度', 0.4, 1.6, 0.05, 0.95), range('负载惯量', 0.3, 1.5, 0.05, 0.95)],
  build(g, [rate, load]) {
    panel(g, 5.786, 5.718)
    const drive = drum(g, iron, 0, -0.156, 0.139, 2.156, 0.231)
    disc(drive, steel, 0, 0, 0.263, 0.186, 0.106)
    const hub = group(g, 0, -0.156, 0.613)
    disc(hub, teal, 0, 0, 0, 0.431, 0.265)
    box(hub, orange, 0, 1.148, 0, 0.192, 1.83, 0.151)
    stud(hub, 0, 0, 0.149, 0.174)
    const scale = dial(drive, 0, 0, 0.152, 1.963, 60)
    const springs = []
    for (const s of [-1, 1]) {
      box(drive, brass, s * 1.249, 1.151, 0.311, 0.189, 0.812, 0.367)
      const coilPart = coil(
        drive,
        bright,
        [s * 1.097, 1.124, 0.346],
        [s * 0.159, 1.124, 0.346],
        0.118,
        0.018,
        7
      )
      springs.push([s, coilPart])
    }
    return rig(
      t => {
        const v = load / (3.3 * rate + load)
        const a = (drive.rotation.z = 1.179 * sin(t))
        const d = 0.448 * v * sin(t - 1.01)
        hub.rotation.z = a + d
        for (const [s, o] of springs) {
          const [x, y] = rotate([s * 0.131, 1.124], d)
          o.join([s * 1.124, 1.124, 0.346], [x, y, 0.346])
        }
      },
      tag('电机刻度盘', scale, -1.363, 1.423, 0.045, -1),
      tag('负载指针', hub, 0, 1.892, 0.125),
      tag('串联弹簧', springs[1][1], 0, 0.527, 0.133)
    )
  },
})
