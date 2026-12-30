import {
  model,
  range,
  orange,
  box,
  steel,
  disc,
  dark,
  iron,
  teal,
  mod,
  TAU,
  phase,
  smooth,
  cos,
  deg,
  sin,
  tag,
} from '../lib/solid.js'
import { panel, span, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 139,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['柔性变形', '状态变化 → 位移'],
    purpose: ['减振与缓冲', '平衡与补偿'],
    scene: ['运动器材'],
  },
  title: '储能弧形弹片',
  type: '柔性变形',
  desc: '受载弯曲时追踪弯曲线，卸载后比较恢复时间。',
  detail:
    '按等弧长绘制弯曲弹片。加载时拱顶下降、支脚沿底面向外滑动，卸载后出现逐渐衰减的回弹。比较阻尼变化时恢复到初始曲率的时间。',
  english: {
    title: 'Energy-return leaf spring',
    summary: 'A curved strip stores energy as its arch flattens.',
    detail:
      'The centerline retains constant length while the ends slide outward. After release an illustrative damped response returns the strip to its initial curvature.',
  },
  keywords: '曲率 载荷 阻尼',
  angle: 113,
  controls: [
    range('初始包角', 41, 94, 1, 68, '°'),
    range('相对载荷', 0.31, 0.91, 0.02, 0.73),
    range('回弹阻尼', 0.13, 0.62, 0.01, 0.31),
  ],
  build(g, [bend, load, damping]) {
    panel(g, 7.549, 3.741)
    const arc = ribbon(g, orange, 0.242, 0.124, 0.431, 83)
    box(g, steel, 0, -1.221, 0.216, 6.856, 0.189, 0.392)
    const pads = [-1, 1].map(s => [s, disc(g, dark, 0, -0.948, 0.201, 0.154, 0.353)])
    const press = box(g, iron, 0, 0, 0.214, 1.338, 0.161, 0.373)
    const stem = span(g, teal, 0.199, 0.315, 0.318)
    return rig(
      t => {
        const v = mod(t) / TAU,
          s = phase(v, 0.39, 1)
        const f =
          smooth(phase(v, 0, 0.364)) * Math.exp(-9 * damping * s) * (1 - smooth(s)) * cos(s * TAU * 1.597)
        const a = bend * deg * 0.5 * (1 - f * load),
          R = 2.977 / a
        arc.bend(u => [R * sin(a * (2 * u - 1)), -0.714 + R * (cos(a * (2 * u - 1)) - cos(a))])
        pads.forEach(([s, o]) => (o.position.x = s * R * sin(a)))
        const h = (press.position.y = -0.535 + R * (1 - cos(a)))
        stem.between(0, h + 0.104, 0, 1.654)
      },
      tag('储能弹片', arc, -1.297, -0.044, 0.451, -1),
      tag('滑动支脚', pads[1][1], 0, 0, 0.226),
      tag('加载块', press, 0, 0, 0.246)
    )
  },
})
