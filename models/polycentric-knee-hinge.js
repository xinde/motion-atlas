import {
  model,
  range,
  teal,
  orange,
  steel,
  disc,
  brass,
  iron,
  PI,
  bright,
  ball,
  deg,
  xy,
  place,
  tag,
} from '../lib/solid.js'
import { panel, blade, rig } from '../lib/assemblies/exhibit.js'
import { gear, meshAngle } from '../lib/gears.js'
import { visual } from '../lib/flow.js'
import { laser } from '../lib/assemblies/optics.js'

export default model({
  refs: [],
  project: 138,
  modern: true,
  cat: '齿轮',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['导向与支承'],
    scene: ['运动器材'],
    also: ['车轮悬架'],
  },
  title: '多中心护膝铰链',
  type: '摆动 → 摆动',
  desc: '两段弧齿约束支架滚动，显示瞬时转心的迁移。',
  detail:
    '两根支架分别固定在相互啮合的齿弧上，连接板保持两轴间距。下支架屈伸时既转动又绕上支架移动，亮点跟踪节圆接触处的瞬时转心。仅作机构示意。',
  english: {
    title: 'Polycentric knee hinge',
    summary: 'Rolling tooth sectors give a brace a moving center of rotation.',
    detail:
      'A carrier keeps the pitch centers at a fixed distance. As the lower arm flexes, the pitch contact moves around the upper sector. A dot marks this instantaneous center.',
  },
  keywords: '齿弧半径 屈伸角',
  angle: 132,
  controls: [range('齿弧齿数', 16, 26, 1, 21), range('屈伸角', 36, 112, 2, 92, '°')],
  build(g, [n, angle]) {
    panel(g, 7.023, 6.053)
    const m = 0.063,
      N = 21,
      R = (n * m) / 2,
      r = (N * m) / 2
    const hinge = [-0.492, 0.416]
    gear(g, ...hinge, 0.24, n, m, teal, { h: 0.141, d: 0.361, detail: false, window: 0 })
    const bottom = gear(g, 0, 0, 0.24, N, m, orange, { h: 0.142, d: 0.361, detail: false, window: 0 })
    const carrier = blade(g, steel, ...hinge, 0.554, R + r, 0.276, 0.192, false)
    for (const x of [0, R + r]) disc(carrier, brass, x, 0, -0.313, 0.115, 0.461)
    const lower = blade(g, iron, 0, 0, 0.851, 1.698, 0.352, 0.223)
    blade(g, iron, ...hinge, 0.89, 1.962, 0.352, 0.219).rotation.z = PI / 2
    disc(g, bright, ...hinge, 0.706, 0.126, 0.081)
    disc(lower, bright, 0, 0, -0.15, 0.134, 0.078)
    const marker = visual(ball(g, laser, 0, 0, 0.707, 0.083))
    return rig(
      (t, u) => {
        const flex = angle * deg * u
        const a = (carrier.rotation.z = -PI / 2 + (flex * N) / (n + N))
        const p = xy(...hinge, R + r, a)
        place(bottom, p, meshAngle(0, n, N, a))
        place(lower, p, -PI / 2 + flex)
        place(marker, xy(...hinge, R, a))
      },
      tag('齿弧支架', lower, 1.133, 0, 0.18),
      tag('瞬时转心', marker, 0, 0, 0.094),
      tag('限距板', carrier, 0.374, 0, 0.112, -1)
    )
  },
})
