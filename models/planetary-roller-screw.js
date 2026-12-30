import {
  model,
  range,
  bench,
  group,
  PI,
  bright,
  TAU,
  steel,
  orange,
  cos,
  sin,
  disc,
  brass,
  ring,
  teal,
  sector,
  glass,
  iron,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { screw } from '../lib/helix.js'

export default model({
  refs: [],
  project: 102,
  modern: true,
  cat: '螺旋',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 旋转'],
    purpose: ['进给', '增力'],
    scene: ['工业传动', '机器人'],
    also: ['轮系'],
  },
  title: '行星滚柱丝杠',
  type: '旋转 → 直线',
  desc: '多根带螺纹滚柱在螺杆和螺母之间自转并公转。',
  detail:
    '多根滚柱环绕中心螺杆自转并公转，外套筒沿轴向移动。透明剖面保留螺纹相位标记。采用节圆滚动关系和规定导程展示复合运动，牙顶留出可见间隙。',
  english: {
    title: 'Planetary roller screw',
    summary: 'Threaded rollers spin as they orbit a central screw.',
    detail:
      'The outer nut travels along the screw axis. A cutaway exposes the thread starts. The rolling ratios are based on pitch radii with exaggerated crest clearance for visibility.',
  },
  keywords: '滚柱数 螺距',
  angle: 69,
  controls: [range('行星滚柱数', 5, 8, 1, 6), range('螺纹节距', 0.31, 0.47, 0.02, 0.39)],
  build(g, [n, pitch]) {
    bench(g, -1.897, 8.735, 3.664)
    const axis = group(g)
    axis.rotation.y = PI / 2
    for (const x of [-3.621, 3.621]) pillar(g, x, -1.897, 0.382, 0, 0.462, 1.121)
    const main = screw(axis, bright, 0, 0, 0, 0.511, 0.607, pitch, 6.741, {
      starts: 3,
      width: 0.17,
      top: 0.082,
    })
    const cage = group(axis)
    const rollers = []
    for (let k = 0; k < n; k++) {
      const a = (TAU * k) / n
      const o = screw(cage, k ? steel : orange, 0.894 * cos(a), 0.894 * sin(a), 0, 0.191, 0.257, pitch, 3.374, {
        hand: -1,
        width: 0.194,
        top: 0.067,
      })
      for (const s of [-1, 1]) disc(o, brass, 0, 0, s * 1.746, 0.129, 0.09)
      rollers.push(o)
    }
    for (const s of [-1, 1]) ring(cage, teal, 0, 0, s * 1.917, 1.217, 0.633, 0.213)
    const outer = group(axis)
    sector(outer, glass, 0, 0, 0, 1.278, 1.176, 0, TAU, 3.293)
    sector(outer, iron, 0, 0, 0, 1.329, 1.175, -PI / 2, PI / 2, 3.294)
    return rig(
      t => {
        const a = 4.58 * sin(t)
        main.rotation.z = a
        outer.position.z = cage.position.z = (-a * pitch * 3) / TAU
        cage.rotation.z = a * 0.342
        rollers.forEach(o => (o.rotation.z = (-a * 0.658 * 0.584) / 0.234))
      },
      tag('行星滚柱', rollers[0], 0.144, 0.159, 0.254),
      tag('中心螺杆', main, 0, 0, -2.584, -1),
      tag('保持环', cage, 0.537, 0.717, 1.935)
    )
  },
})
