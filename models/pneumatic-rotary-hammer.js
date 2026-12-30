import {
  model,
  range,
  box,
  iron,
  brass,
  group,
  orange,
  steel,
  dark,
  mod,
  TAU,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, span, rig } from '../lib/assemblies/exhibit.js'
import { visual, bubbles } from '../lib/flow.js'

export default model({
  refs: [],
  project: 93,
  modern: true,
  cat: '气动',
  facets: {
    motion: ['直线 → 直线', '往复 → 步进'],
    purpose: ['增力', '往复驱动'],
    scene: ['手动工具'],
    also: ['活塞'],
  },
  title: '电锤气垫冲击组',
  type: '直线 → 直线',
  desc: '驱动活塞先压缩空气，再推动自由撞锤敲击冲杆。',
  detail:
    '驱动活塞压缩封闭气腔，自由撞锤滞后跟随并靠近冲杆。回程气腔扩张，撞锤回撤。蓝色区域表示气柱长度，冲击用短行程表示。',
  english: {
    title: 'Pneumatic rotary hammer',
    summary: 'A reciprocating piston compresses an air cushion before the striker advances.',
    detail:
      'The free striker follows the driver with a delay. The expanding air column pulls it back. The blue region shows chamber length and a short displacement illustrates tool impact.',
  },
  keywords: '气腔长度 往复频率',
  angle: 133,
  controls: [range('气腔长度', 0.91, 1.54, 0.03, 1.24), range('往复频率', 0.65, 1.65, 0.05, 1.1)],
  build(g, [gap, speed]) {
    panel(g, 8.154, 3.655)
    for (const s of [-1, 1]) {
      box(g, iron, 0.166, s * 0.732, 0.22, 6.851, 0.281, 0.398)
      box(g, brass, 2.491, s * 0.492, 0.237, 0.446, 0.183, 0.409)
    }
    const drive = group(g)
    box(drive, orange, 0, 0, 0.239, 0.578, 1.133, 0.425)
    box(drive, steel, -0.956, 0, 0.192, 1.37, 0.286, 0.353)
    const ram = box(g, iron, 0, 0, 0.235, 0.935, 1.12, 0.404)
    const bit = group(g)
    box(bit, dark, 0, 0, 0.206, 2.083, 0.494, 0.37)
    box(bit, steel, -0.907, 0, 0.208, 0.297, 0.757, 0.356)
    const air = visual(span(g, bubbles, 0.216, 1.003, 0.354))
    return rig(
      t => {
        const v = mod(speed * t) / TAU
        const piston = smooth(phase(v, 0, 0.418)) - smooth(phase(v, 0.465, 0.908))
        const lag = 0.048 + 0.043 * gap
        const stroke = smooth(phase(v, lag, 0.491)) - smooth(phase(v, 0.564, 0.994))
        drive.position.x = -0.825 - gap + 1.336 * piston
        ram.position.x = -0.036 + 1.489 * stroke
        bit.position.x = 2.991 + 0.156 * (smooth(phase(v, 0.481, 0.529)) - smooth(phase(v, 0.602, 0.864)))
        air.between(drive.position.x + 0.299, 0, ram.position.x - 0.481, 0)
      },
      tag('驱动活塞', drive, 0, 0, 0.46, -1),
      tag('自由撞锤', ram, 0, 0, 0.225),
      tag('冲击杆', bit, 0.353, 0, 0.417)
    )
  },
})
