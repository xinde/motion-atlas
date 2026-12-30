import {
  model,
  range,
  tan,
  deg,
  box,
  iron,
  max,
  steel,
  orange,
  teal,
  group,
  dark,
  smooth,
  phase,
  place,
  atan2,
  tag,
} from '../lib/solid.js'
import { panel, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 162,
  modern: true,
  cat: '连杆',
  facets: { motion: ['直线 → 直线', '曲线轨迹'], purpose: ['切换与联锁', '导向与支承'], scene: ['公共交通'] },
  title: '铁路道岔尖轨联动',
  type: '直线 → 直线',
  desc: '连结杆带动两片尖轨同步横移，轮缘沿贴合的轨面进入分支。',
  detail:
    '俯视道岔的尖轨区，连杆带动两条尖轨同向移动，使一侧贴靠基本轨，另一侧留出轮缘空间。切换完成后轮缘标记沿选定支线通过。图中只截取尖轨段。',
  english: {
    title: 'Turnout switch rails',
    summary: 'A stretcher moves two switch blades together to select a route.',
    detail:
      'In plan view one blade approaches its stock rail while the other leaves flange clearance. The wheelset marker follows the selected exit after the throw. The crossing lies beyond the section.',
  },
  keywords: '转换行程 分岔角',
  angle: 131,
  controls: [range('尖轨行程', 0.21, 0.48, 0.01, 0.36), range('分岔角', 6, 15, 1, 12, '°')],
  build(g, [travel, angle]) {
    panel(g, 9.01, 5.424)
    const slope = tan(angle * deg)
    for (let k = 0; k < 11; k++) box(g, iron, -3.93 + k * 0.785, 0, 0.086, 0.264, 4.693, 0.143)
    function branch(x) {
      return (slope * max(0, x + 2.387) ** 2) / 10
    }
    for (const s of [-1, 1]) {
      const rail = ribbon(g, steel, 0.304, 0.144, 0.274, 78)
      rail.bend(v => {
        const x = v * 8.31 - 4.155
        return [x, s * (1.043 + branch(x))]
      })
    }
    const blades = [-1, 1].map(s => ({ s, o: ribbon(g, orange, 0.331, 0.072, 0.192, 69) }))
    const tie = box(g, teal, -2.264, 0, 0.198, 0.221, 1.836 - travel, 0.056)
    const wheel = group(g)
    box(wheel, iron, 0, 0, 0.607, 0.158, 1.753, 0.119)
    for (const s of [-1, 1]) box(wheel, dark, 0, s * 0.928, 0.556, 0.618, 0.283, 0.153)
    return rig(
      (t, u) => {
        const state = smooth(phase(u, 0.056, 0.347)),
          shift = travel * (state - 0.5)
        tie.position.y = shift
        blades.forEach(({ s, o }) =>
          o.bend(v => {
            const x = -2.413 + 6.348 * v
            return [x, s * (0.904 - 0.5 * travel - v * 0.261) + (1 - v) * shift + s * branch(x) * 0.63]
          })
        )
        const X = 6.713 * smooth(phase(u, 0.387, 0.986)) - 3.536
        const Y = branch(X) * (2 * state - 1)
        place(wheel, [X, Y], atan2(max(0, X + 2.387) * slope, 5))
      },
      tag('尖轨', blades[1].o, -0.153, 0.683, 0.519),
      tag('连结杆', tie, 0, 0.433, 0.071, -1),
      tag('轮对', wheel, 0, 0.105, 0.788)
    )
  },
})
