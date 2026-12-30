import {
  model,
  range,
  bench,
  rodX,
  steel,
  group,
  orange,
  box,
  teal,
  iron,
  rodY,
  brass,
  coil,
  bright,
  cos,
  sin,
  tag,
} from '../lib/solid.js'
import { pillar, rubber, copper, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 43,
  modern: true,
  cat: '弹性结构',
  facets: { motion: ['旋转 → 直线'], purpose: ['平衡与补偿', '夹紧'], scene: ['办公文具'] },
  title: '热转印打印头压合',
  type: '旋转 → 直线',
  desc: '浮动横梁和弹簧让打印头沿胶辊宽度均匀贴合。',
  detail:
    '胶辊轴心固定，工作表面随偏心上下起伏。打印头横梁由两侧导轨定位，两端弹簧允许整条接触线跟随胶辊。分别调预压可以比较剩余弹簧行程。',
  english: {
    title: 'Thermal printhead equalizer',
    summary: 'A floating printhead follows the runout of a platen roller.',
    detail:
      'End guides keep the head parallel as spring travel takes up changes in roller height. Adjust the two preloads independently to compare available travel along the contact line.',
  },
  keywords: '两端预压 胶辊偏心',
  angle: 125,
  controls: [
    range('左端预压', 0.05, 0.34, 0.01, 0.19),
    range('右端预压', 0.05, 0.34, 0.01, 0.24),
    range('胶辊偏心', 0.02, 0.21, 0.01, 0.13),
  ],
  build(g, [left, right, ecc]) {
    bench(g, -1.876, 7.644, 3.494)
    for (const s of [-1, 1]) {
      pillar(g, s * 2.947, -1.876, 1.804, 0, 0.435, 1.108)
      rodX(g, steel, s * 2.49, -0.596, 0, 0.178, 0.415)
    }
    const shaft = group(g, 0, -0.596, 0)
    rodX(shaft, rubber, 0, ecc, 0, 0.827, 4.539)
    rodX(shaft, orange, 2.228, ecc, 0, 0.847, 0.07)
    box(shaft, orange, 0, ecc + 0.817, 0, 4.12, 0.033, 0.098, 0.014)
    const head = group(g)
    box(head, teal, 0, 0.208, 0, 5.418, 0.342, 0.914)
    box(head, copper, 0, 0.011, 0, 4.274, 0.053, 0.207)
    box(g, iron, 0, 1.919, 0, 6.354, 0.218, 1.059)
    const seats = [left, right].map((p, i) => {
      const x = (i ? 1 : -1) * 1.96
      rodY(g, brass, x, 1.808 - p / 2, 0, 0.311, p)
      return [coil(g, bright, [x, 1.782 - p, 0], [x, 0.644, 0], 0.197, 0.019, 7), x, p]
    })
    return rig(
      t => {
        shaft.rotation.x = t
        head.position.set(0, 0.271 + ecc * cos(t), ecc * sin(t))
        for (const [spring, x, p] of seats) spring.join([x, 1.782 - p, 0], [x, head.position.y + 0.413, 0])
      },
      tag('浮动横梁', head, 0.586, 0.243, 0.53),
      tag('偏心胶辊', shaft, 1.213, ecc, 0.827, 1, 1),
      tag('独立压簧', seats[0][0], 0, 0.539, 0.216, -1)
    )
  },
})
