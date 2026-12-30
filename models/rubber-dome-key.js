import {
  model,
  range,
  bench,
  box,
  teal,
  brass,
  orange,
  PI,
  group,
  rodY,
  iron,
  dark,
  smooth,
  phase,
  sin,
  TAU,
  tag,
} from '../lib/solid.js'
import { washerY, rubber, ceramic, rig } from '../lib/assemblies/exhibit.js'
import { membrane } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 47,
  modern: true,
  cat: '电子器件',
  facets: {
    motion: ['柔性变形', '触发 → 启停'],
    purpose: ['切换与联锁'],
    scene: ['音响与电子'],
    also: ['弹性结构'],
  },
  title: '薄膜键盘硅胶穹顶',
  type: '柔性变形',
  desc: '按键行程中穹顶失稳翻折并复位，显示行程和回弹。',
  detail:
    '键帽带动顶柱下压。锥壁接近失稳点时向内翻折，导电胶粒接近底部触点。回程按同一曲线复位，便于观察截面，未拟合橡胶材料的迟滞。',
  english: {
    title: 'Rubber dome key',
    summary: 'The silicone skirt buckles under a keystroke.',
    detail:
      'At the threshold the skirt folds inward and the conductive pad reaches the lower contact. Reversing the stroke follows the same path so the section can be inspected without material hysteresis.',
  },
  keywords: '穹顶高度 回弹阈值',
  angle: 97,
  controls: [range('穹顶高度', 0.76, 1.41, 0.05, 1.16), range('回弹阈值', 0.39, 0.76, 0.01, 0.62)],
  build(g, [height, snap]) {
    bench(g, -1.336, 5.162, 3.879)
    box(g, teal, 0, -1.227, 0, 4.593, 0.186, 3.416)
    for (const s of [-1, 1]) box(g, brass, 0.266 * s, -1.087, 0, 0.425, 0.074, 0.58)
    washerY(g, orange, 0, -1.064, 0, 1.344, 1.087, 0.124)
    const rubberWall = membrane(g, orange, 48, 52, PI * 1.54)
    rubberWall.rotation.y = -0.719
    const plunger = group(g)
    rodY(plunger, rubber, 0, 0, 0, 0.372, 0.139)
    rodY(plunger, iron, 0, 0.322, 0, 0.427, 0.503)
    box(plunger, ceramic, 0, 0.812, 0, 2.913, 0.461, 2.453, 0.184)
    box(plunger, dark, 0, 1.05, 0, 1.623, 0.036, 0.088, 0.008)
    return rig(
      (t, u) => {
        const f = smooth(phase(u, snap - 0.062, snap + 0.067))
        const h = 0.181 + (height - 0.181) * (1 - 0.41 * u - 0.59 * f)
        plunger.position.y = -1.054 + h
        rubberWall.form(v => [
          1.186 - 0.748 * v - 0.249 * f * sin(PI * v),
          -0.983 + v * (h + 0.057) + 0.092 * f * sin(TAU * v),
        ])
      },
      tag('硅胶穹顶', rubberWall, -0.959, -0.786, 0.071, -1),
      tag('导电胶粒', plunger, 0, 0, 0.384),
      tag('键帽', plunger, 0.707, 0.896, 0.91)
    )
  },
})
