import {
  model,
  range,
  box,
  dark,
  steel,
  iron,
  disc,
  bright,
  brass,
  asin,
  xy,
  teal,
  orange,
  smooth,
  phase,
  mix,
  sin,
  PI,
  tag,
} from '../lib/solid.js'
import { panel, copper, blade, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 175,
  modern: true,
  cat: '电磁',
  facets: {
    motion: ['直线 → 摆动', '触发 → 启停'],
    purpose: ['切换与联锁', '锁定与释放'],
    scene: ['音响与电子', '自动化'],
    also: ['电子器件'],
  },
  title: '电磁继电器衔铁',
  type: '直线 → 摆动',
  desc: '通断线圈使衔铁在两个极限间翻动，观察动触点的先断后合。',
  detail:
    '线圈激励超过恢复弹力后，衔铁绕左端摆动。移动触点先离开一个静触点，经过中间空程后再靠近另一个。增大预压会推迟吸合时刻。',
  english: {
    title: 'Armature relay',
    summary: 'A coil pulls a pivoted armature through a break-before-make stroke.',
    detail:
      'The moving contact leaves one terminal, crosses a dead zone and approaches the other terminal. Increasing spring preload delays pickup in the demonstration.',
  },
  keywords: '气隙 簧片预压',
  angle: 122,
  controls: [range('衔铁气隙', 0.26, 0.65, 0.01, 0.48), range('簧片预压', 0.08, 0.46, 0.01, 0.26)],
  build(g, [gap, pre]) {
    panel(g, 6.382, 4.181)
    const x = -2.056,
      y = 0.312,
      L = 4.059
    box(g, dark, -0.991, -1.344, 0.207, 3.566, 0.377, 0.37)
    box(g, steel, -0.143, -0.447, 0.169, 0.655, 1.661, 0.277)
    for (let i = 0; i < 11; i++) box(g, copper, -0.143, -1.123 + 0.117 * i, 0.336, 1.374, 0.093, 0.245, 0.019)
    box(g, steel, x, -0.332, 0.169, 0.321, 1.712, 0.272)
    const arm = blade(g, iron, x, y, 0.655, L, 0.258, 0.202)
    disc(g, bright, x, y, 0.396, 0.173, 0.288)
    const contact = disc(arm, brass, L, 0, 0.179, 0.133, 0.101)
    const tilt = asin((2 * gap) / L)
    for (const s of [0, 1]) {
      const [X, Y] = xy(x, y, L, tilt * s),
        k = s ? 1 : -1
      box(g, teal, X + 0.203, Y + k * 0.268, 0.401, 0.681, 0.199, 0.756)
      disc(g, bright, X, Y + k * 0.292, 0.841, 0.135, 0.098)
    }
    const spring = ribbon(g, orange, 0.354, 0.083, 0.331, 29)
    return rig(
      (t, u) => {
        const a = (arm.rotation.z = tilt * (1 - smooth(phase(u, 0.173 + pre, 0.311 + pre))))
        const p = xy(x, y, 0.654, a)
        spring.bend(v => [
          mix(-1.549, p[0], v) + (0.107 + pre * 0.39) * sin(PI * v),
          mix(-1.116, p[1] - 0.184, v),
        ])
      },
      tag('衔铁', arm, 2.084, 0, 0.181, -1),
      tag('转换触点', contact, 0, 0, 0.069),
      tag('励磁线圈', g, -0.143, -0.528, 0.479, 1, 1)
    )
  },
})
