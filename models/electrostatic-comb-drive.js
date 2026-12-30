import {
  model,
  range,
  group,
  iron,
  orange,
  box,
  brass,
  teal,
  steel,
  bright,
  mix,
  sin,
  PI,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 172,
  modern: true,
  cat: '电子器件',
  facets: {
    motion: ['静电 → 直线', '柔性变形'],
    purpose: ['行程调节', '导向与支承'],
    scene: ['微机电'],
    also: ['弹性结构'],
  },
  title: '微型梳齿静电驱动',
  type: '静电 → 直线',
  desc: '两组互不接触的梳齿改变交叠面积，折叠梁提供复位力。',
  detail:
    '交错梳指之间保留侧隙。电压升高时，静电吸引使活动梳架滑向固定梳架，重叠区变长。折叠弹性梁弯曲后提供复位力，位移按电压平方近似。',
  english: {
    title: 'Electrostatic comb drive',
    summary: 'Interleaved comb fingers move without touching.',
    detail:
      'Electrostatic attraction increases finger overlap. The folded suspension bends and restores the shuttle as the drive falls. Travel scales with voltage squared in this idealized range.',
  },
  keywords: '指间距 驱动电压',
  angle: 134,
  controls: [range('梳指节距', 0.29, 0.39, 0.01, 0.34), range('归一化电压', 0.26, 1, 0.02, 0.86)],
  build(g, [pitch, voltage]) {
    panel(g, 7.216, 5.326)
    const stage = group(g)
    const height = pitch * 8
    for (const [holder, x, m] of [
      [g, 1.944, iron],
      [stage, -1.984, orange],
    ])
      box(holder, m, x, 0, 0.198, 0.327, height + 0.253, 0.341)
    for (let i = 0; i <= 8; i++) {
      box(g, brass, 0.752, (i - 4) * pitch, 0.166, 2.109, 0.087, 0.277, 0.019)
      if (i < 8) box(stage, teal, -0.692, (i - 3.5) * pitch, 0.186, 2.273, 0.088, 0.314, 0.017)
    }
    const flexures = [-1, 1].map(s => {
      box(g, steel, -2.958, s * height * 0.425, 0.137, 0.354, 0.521, 0.247)
      const arc = ribbon(g, bright, 0.154, 0.071, 0.248, 48)
      return { s, arc }
    })
    return rig(
      (t, u) => {
        const d = (stage.position.x = (0.841 * u * u * voltage ** 2 * 0.294) / pitch)
        for (const { s, arc } of flexures)
          arc.bend(v => {
            if (v < 0.498) return [-2.736 + 0.533 * v, s * (0.458 * height + 2.04 * v)]
            const q = (v - 0.498) / 0.502
            if (q < 0.32) return [mix(-2.471, -1.984 + d, q / 0.32), s * (0.458 * height + 1.016)]
            return [
              -1.984 + d + 0.116 * sin(((q - 0.32) * PI) / 0.68),
              s * mix(0.458 * height + 1.016, 0.5 * height + 0.171, (q - 0.32) / 0.68),
            ]
          })
      },
      tag('固定梳齿', g, 1.297, 0.114, 0.312),
      tag('活动梳架', stage, -1.971, 0, 0.378, -1),
      tag('折叠梁', flexures[0].arc, -2.231, -2.041, 0.266, -1, 1)
    )
  },
})
