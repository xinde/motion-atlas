import {
  model,
  range,
  sqrt,
  bench,
  box,
  paint,
  iron,
  dark,
  orange,
  steel,
  teal,
  sin,
  tag,
} from '../lib/solid.js'
import { stud, drum } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'
import { measured } from '../lib/assemblies/instruments.js'
import { routing } from '../lib/bands.js'

export default model({
  refs: [],
  curiosity: 12,
  cat: '滚动导向',
  facets: {
    motion: ['直线 → 直线', '直线 → 旋转'],
    purpose: ['导向与支承', '往复驱动'],
    scene: ['工业传动', '仪器仪表'],
    also: ['弹性结构'],
  },
  title: 'S 形带双滚子导向',
  type: '直线 → 直线',
  desc: '一根绷紧的薄带绕成 S 形，两个滚子就能一起平移、反向滚动。',
  detail:
    '带的两端分别固定在上下导轨。中间的带段在两滚子之间沿内公切线经过，两个直线段一长一短。轨距小于两轮直径之和，薄带将它们约束在一起。',
  tryIt: [
    '看清蓝绿色薄带在哪一侧包住各个轮子。调大轨距，两轮中心的水平距离会如何变化？',
    'Follow the teal band around both rollers. Widen the guide gap and watch the horizontal separation change.',
  ],
  reading: [{ label: 'D. F. Wilkes · US 3452175', url: 'https://patents.google.com/patent/US3452175A/en' }],
  english: {
    title: 'Rolamite bearing',
    summary: 'A taut S-shaped band traps two counter-rotating rollers between parallel guides.',
    detail:
      'The ends are fixed to opposite rails. An internal tangent joins the arcs and the straight runs exchange length. The gap is less than the sum of the roller diameters.',
    keywords: 'Rolamite|roller band|Wilkes',
  },
  keywords: '罗拉迈特 罗拉米特 滚带 低摩擦',
  angle: 18,
  controls: [range('鼓轮半径', 0.73, 0.94, 0.01, 0.84), range('两轨净距', 2.16, 2.74, 0.02, 2.52)],
  build(g, [radius, spacing]) {
    const thickness = 0.067,
      R = radius + thickness / 2 + 0.013,
      y = spacing / 2 - R - 0.047
    const x = sqrt((R + 0.024) ** 2 - y * y)
    bench(g, -spacing / 2 - 0.333, 8.419, 3.314)
    for (const s of [-1, 1]) {
      box(g, paint, s * 3.564, 0, -0.828, 0.349, spacing + 0.513, 0.401)
      box(g, iron, 0, s * (spacing / 2 + 0.153), 0, 7.874, 0.311, 1.217)
      box(g, dark, -s * 3.681, s * (spacing / 2 - 0.147), 0, 0.353, 0.271, 1.266)
      stud(g, -s * 3.681, s * (spacing / 2 - 0.136), 0.646, 0.082)
    }
    const a = drum(g, orange, -x, y, 0, radius, 0.834)
    const b = drum(g, steel, x, -y, 0, radius, 0.834)
    const strap = ribbon(g, teal, 0, thickness, 0.81, 211)
    return measured(
      t => {
        const v = 1.256 * sin(t)
        a.position.x = v - x
        b.position.x = v + x
        a.rotation.z = v / radius
        b.rotation.z = -v / radius
        const path = routing(
          [
            [-3.489, y + R, 0],
            [v - x, y, -R],
            [v + x, -y, R],
            [3.489, -y - R, 0],
          ],
          false
        )
        strap.bend(w => path.point(w * path.L))
      },
      '滚子水平间距',
      () => b.position.x - a.position.x,
      '',
      tag('上滚子', a, 0, 0, 0.521, -1),
      tag('下滚子', b, 0, 0, 0.517),
      tag('固定带端', g, 3.663, -spacing / 2 + 0.126, 0.722, 1, 1)
    )
  },
})
