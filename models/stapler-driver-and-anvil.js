import {
  model,
  range,
  box,
  iron,
  steel,
  group,
  orange,
  bright,
  teal,
  dark,
  smooth,
  phase,
  deg,
  abs,
  sin,
  cos,
  tag,
} from '../lib/solid.js'
import { panel, ceramic, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 15,
  modern: true,
  cat: '连杆',
  facets: { motion: ['摆动 → 直线'], purpose: ['切削与成形', '进给'], scene: ['办公文具'] },
  title: '订书机送钉折脚',
  type: '摆动 → 直线',
  desc: '压片分离前钉，钉脚沿底砧弯曲，推板补进下一枚。',
  detail:
    '沿正面剖口看压片先送下钉冠，钉脚在纸下逐渐内折。纸张留出通道，末段反向展开钉脚以便重播。后排推板在压片抬起时补位。',
  english: {
    title: 'Stapler driver and anvil',
    summary: 'The blade lowers the crown before the legs bend under the paper.',
    detail:
      'The cutaway leaves clearance through the paper. The shoe advances as the blade rises. The legs unbend during the reset for a repeatable demonstration.',
  },
  keywords: '纸厚 砧槽方向',
  angle: 161,
  controls: [range('纸叠厚度', 0.17, 0.48, 0.01, 0.32), range('折脚角', 35, 86, 1, 73, '°')],
  build(g, [thick, fold]) {
    panel(g, 5.63, 4.133)
    box(g, iron, 0, -1.64, 0.147, 4.362, 0.364, 0.24)
    box(g, ceramic, 0, -0.68 + thick / 2, 0.12, 4.87, thick, 0.216, 0.018)
    for (const x of [-1.16, 1.16]) box(g, steel, x, 0.882, 0.186, 0.231, 1.966, 0.334, 0.019)
    const punch = group(g)
    box(punch, orange, 0, 0.17, 0.379, 2.004, 0.298, 0.168)
    box(punch, iron, 0, 0.538, 0.375, 0.565, 0.567, 0.154)
    const staple = ribbon(g, bright, 0.274, 0.071, 0.061, 64)
    const feed = box(g, teal, 0, 1.466, 0.109, 0.261, 0.6, 0.124)
    for (let i = 0; i < 10; i++) box(g, steel, -0.955 + 0.133 * i, 1.482, 0.068, 0.1, 0.519, 0.109, 0.017)
    for (const x of [-0.991, 0.991]) box(g, dark, x, -1.308, 0.096, 0.438, 0.304, 0.146)
    return rig(
      (t, u) => {
        const a = smooth(phase(u, 0.73, 1)) * fold * deg,
          y = 0.939 - (1.564 - thick) * smooth(phase(u, 0, 0.73))
        punch.position.y = y + 0.06
        feed.position.x = 0.563 - 0.128 * u
        staple.bend(v => {
          const s = v < 0.5 ? -1 : 1,
            f = abs(2 * v - 1)
          if (f < 0.5) return [s * 1.982 * f, y]
          if (f < 0.75) return [s * 0.991, y - (f - 0.5) * 4 * (thick + 0.106)]
          const h = (f - 0.75) * 4 * 0.5
          return [s * (0.991 - h * sin(a)), y - thick - 0.106 - h * cos(a)]
        })
      },
      tag('压钉片', punch, 0, 0.372, 0.48),
      tag('钉脚', staple, 0.955, -0.679, 0, 1, 1),
      tag('补钉推板', feed, 0, 0, 0.09)
    )
  },
})
