import {
  model,
  range,
  iron,
  disc,
  steel,
  group,
  paint,
  dark,
  xy,
  PI,
  orange,
  teal,
  cos,
  sin,
  place,
  tag,
} from '../lib/solid.js'
import { panel, drum, pine, ceramic, rig } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 95,
  modern: true,
  cat: '加工',
  facets: { motion: ['旋转 → 旋转', '曲线轨迹'], purpose: ['研磨与抛光'], scene: ['手动工具', '木工'] },
  title: '随机轨道砂磨机',
  type: '旋转 → 旋转',
  desc: '偏心轴使磨盘中心公转，盘面可独立自转，比较磨粒轨迹。',
  detail:
    '偏心轴使磨盘中心公转，磨盘同时绕自身轴线低速转动。面板右侧按同一比例画出单颗磨粒的近期路径。调节自转速度可以比较重复轨迹与分散轨迹。',
  english: {
    title: 'Random orbit sander',
    summary: 'An eccentric shaft carries a freely turning sanding pad.',
    detail:
      'The pad spins about its moving center. A trace on the right follows one abrasive grain at the same scale. Change spin rate to compare repeat paths and distributed coverage.',
  },
  keywords: '偏心量 盘面转速',
  angle: 67,
  controls: [range('偏心量', 0.13, 0.49, 0.01, 0.32), range('磨盘相对转速', -1.4, 1.45, 0.05, 0.35)],
  build(g, [offset, ratio]) {
    panel(g, 8.667, 4.717)
    const x = -2.022
    const rotor = drum(g, iron, x, 0, 0.149, 1.644, 0.274)
    disc(rotor, steel, offset, 0, 0.169, 0.338, 0.113)
    const pad = group(g)
    disc(pad, paint, 0, 0, 0.494, 1.428, 0.211)
    disc(pad, pine, 0, 0, 0.634, 1.452, 0.069)
    for (let i = 0; i < 8; i++) disc(pad, dark, ...xy(0, 0, 0.864, (i * PI) / 4), 0.668, 0.135, 0.038)
    const grain = disc(pad, orange, 1.191, 0, 0.688, 0.09, 0.041)
    disc(g, teal, 2.053, 0, 0.087, 1.813, 0.131)
    const trace = visual(cord(g, ceramic, 0.012, 323, 6))
    const point = visual(disc(g, orange, 0, 0, 0.234, 0.087, 0.029))
    function path(t) {
      return [2.053 + offset * cos(t) + 1.191 * cos(ratio * t), offset * sin(t) + 1.191 * sin(ratio * t), 0.199]
    }
    return rig(
      t => {
        rotor.rotation.z = t
        place(pad, xy(x, 0, offset, t), ratio * t)
        trace.setPath(v => path(t - 6 * PI * (1 - v)))
        place(point, path(t))
      },
      tag('磨粒', grain, 0, 0, 0.041, -1),
      tag('轨迹点', point, 0, 0, 0.044),
      tag('偏心盘', rotor, 0, 1.393, 0.167, -1)
    )
  },
})
