import { model, range, pick, bench, ring, iron, PI, teal, orange, sin, max, cos, tag } from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { flow } from '../lib/flow.js'

export default model({
  refs: [],
  project: 184,
  modern: true,
  cat: '阀门',
  facets: {
    motion: ['柔性变形', '流体 → 流体'],
    purpose: ['单向传动', '密封'],
    scene: ['管道系统', '日用器具'],
    also: ['弹性结构'],
  },
  title: '鸭嘴式止回阀',
  type: '柔性变形',
  desc: '柔性唇边随正压分开，反向压差使两唇贴合。',
  detail:
    '两片柔性唇边在侧缘相连。正向压差使中间裂口张开，外侧反压则把裂口压紧。调整唇厚可比较相同压差下的张开趋势。尺寸变化仅作演示。',
  english: {
    title: 'Duckbill check valve',
    summary: 'Flexible lips open under forward pressure and seal under reverse pressure.',
    detail:
      'The side seams stay joined as the center opens. Back pressure presses the lips together. Thicker material resists opening. The deformations are illustrative.',
  },
  keywords: '唇厚 压力方向',
  angle: 139,
  controls: [
    range('唇边厚度', 0.06, 0.18, 0.01, 0.1),
    pick('压差方向', ['正压', '反压'], 0),
    range('压差幅值', 0.24, 0.92, 0.02, 0.72),
  ],
  build(g, [thickness, pressure, level]) {
    bench(g, -1.892, 7.084, 3.74)
    pillar(g, -2.446, -1.892, -0.959, 0, 0.661, 1.254)
    ring(g, iron, -2.251, 0, 0, 1.058, 0.807, 1.674).rotation.y = PI / 2
    const lips = [-1, 1].map(s => ({ s, o: gridSurface(g, s < 0 ? teal : orange, 43, 42) }))
    const stream = flow(
      g,
      [
        [-2.918, 0, 0],
        [-1.241, 0, 0],
        [0.569, 0, 0],
        [2.919, 0, 0],
      ],
      { r: 0.068 }
    )
    return rig(
      (t, u) => {
        const gain = level * u * (0.092 / thickness) ** 0.766
        const opening = pressure ? 0.074 * (1 - u) : 0.036 + 0.531 * gain
        // The slit narrows across its width as the material bows outward.
        const widthChange = pressure ? 0.074 * gain : -0.375 * opening * opening
        for (const { s, o } of lips)
          o.reshape((v, w) => {
            const q = PI * w
            const height = (1 - v) ** 1.5 * 0.89 + v * v * opening
            const y = height + 0.098 * sin(PI * v) * (pressure ? -gain : gain)
            return [
              -1.386 + 3.965 * v,
              s * (max(0, y) * sin(q) + thickness * 0.38 * sin(PI * v) * sin(q)),
              (0.877 + 0.276 * v + widthChange * v * v) * cos(q),
            ]
          })
        stream(3 * t, !pressure && opening > 0.127)
      },
      tag('柔性唇口', lips[1].o, 2.489, 0.173, 0.332),
      tag('进水端', g, -2.739, 0.581, 0.577, -1)
    )
  },
})
