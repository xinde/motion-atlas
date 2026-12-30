import {
  model,
  range,
  TAU,
  mod,
  PI,
  sin,
  cos,
  iron,
  box,
  dark,
  group,
  teal,
  orange,
  steel,
  smooth,
  phase,
  floor,
  place,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 145,
  modern: true,
  cat: '电磁',
  facets: { motion: ['曲线轨迹', '往复 → 步进'], purpose: ['进给', '分度'], scene: ['输送设备', '自动化'] },
  title: '独立动子直线输送',
  type: '曲线轨迹',
  desc: '多个动子沿闭环轨道分别加速、停站、重新排距。',
  detail:
    '每个动子沿同一条闭合导轨运行。动子到达工位后独立停留和再加速，直道上的相邻间距随之改变。每段采用平滑起停曲线，转弯处按圆弧切线调整朝向。',
  english: {
    title: 'Linear-motor shuttles',
    summary: 'Independent shuttles move, dwell and accelerate along an oval track.',
    detail:
      'Each mover has its own phased stop profile. Spacing changes on the straights. The carriers follow the tangent through the circular ends of the guideway.',
  },
  keywords: '工位间距 速度曲线',
  angle: 102,
  controls: [range('驻停间距', 1.66, 2.46, 0.02, 2.08), range('停留比例', 0.04, 0.29, 0.01, 0.17)],
  build(g, [spacing, dwell]) {
    const r = 1.394,
      L = spacing * 2
    panel(g, L + 4.324, 4.914)
    const per = 2 * L + TAU * r
    function point(u) {
      const x = mod(u, per)
      if (x < L) return [x - L / 2, r, 0]
      if (x < L + PI * r) {
        const a = (x - L) / r
        return [L / 2 + r * sin(a), r * cos(a), -a]
      }
      if (x < 2 * L + PI * r) return [1.5 * L + PI * r - x, -r, PI]
      const a = (x - 2 * L - PI * r) / r
      return [-L / 2 - r * sin(a), -r * cos(a), PI - a]
    }
    const rail = ribbon(g, iron, 0.163, 0.457, 0.282, 169)
    rail.bend(v => point(v * per))
    for (let k = 0; k < 8; k++) {
      const [x, y, a] = point((k * per) / 8)
      box(g, dark, x, y, 0.317, 0.139, 0.467, 0.032, 0.006).rotation.z = a
    }
    const cars = Array.from({ length: 5 }, (_, i) => {
      const p = group(g)
      box(p, i % 2 ? teal : orange, 0, 0, 0.456, 1.078, 0.681, 0.206)
      box(p, steel, 0, 0, 0.621, 0.762, 0.363, 0.115)
      return p
    })
    return rig(
      t => {
        cars.forEach((o, i) => {
          const s = t / TAU + 1.6 * i,
            v = mod(s, 1)
          const h = smooth(phase(v, dwell, 1))
          const [x, y, a] = point((per * (floor(s) + h)) / 8)
          place(o, [x, y], a)
        })
      },
      tag('直线电机动子', cars[0], 0, 0, 0.694),
      tag('停靠工位', rail, -L / 2, r, 0.346, -1)
    )
  },
})
