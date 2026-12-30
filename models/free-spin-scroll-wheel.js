import {
  model,
  range,
  pick,
  group,
  disc,
  iron,
  ring,
  box,
  dark,
  orange,
  xy,
  PI,
  cos,
  polygon,
  TAU,
  brass,
  steel,
  bright,
  sin,
  mix,
  tag,
} from '../lib/solid.js'
import { panel, rubber, stud, blade, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 46,
  modern: true,
  cat: '摩擦',
  facets: {
    motion: ['旋转 → 旋转', '旋转 → 摆动'],
    purpose: ['切换与联锁', '制动与止逆'],
    scene: ['音响与电子'],
    also: ['电子器件'],
  },
  title: '鼠标滚轮双模式',
  type: '旋转 → 旋转',
  desc: '摆臂切换阻尼片，比较有刻度的滚动和惯性滑行。',
  detail:
    '刻度模式下摆臂的弹性指尖随滚轮内侧波纹起伏。按自由滚动选项，摆臂退出齿圈，滚轮按简化的指数衰减曲线滑行。反拖可比较相同输入下的角位移。',
  english: {
    title: 'Free-spin scroll wheel',
    summary: 'A spring follower engages a scalloped wheel for tactile scrolling.',
    detail:
      'The follower rides a corrugated track in indexed mode. In free spin it moves clear and the wheel coasts with an exponential speed decay. Compare both modes at equal input phase.',
  },
  keywords: '压紧力 转动惯量',
  angle: 81,
  controls: [
    range('阻尼片压紧量', 0.1, 0.31, 0.01, 0.19),
    range('滚轮惯量', 0.4, 1.6, 0.1, 1),
    pick('滚动模式', ['刻度', '自由'], 0),
  ],
  build(g, [pre, inertia, mode]) {
    panel(g, 6.673, 4.536)
    const hub = group(g, -0.826, 0, 0)
    disc(hub, iron, 0, 0, 0.166, 1.259, 0.299)
    ring(hub, rubber, 0, 0, 0.177, 1.634, 1.236, 0.282)
    for (let i = 0; i < 24; i++)
      box(
        hub,
        i ? dark : orange,
        ...xy(0, 0, 1.556, (i * PI) / 12),
        0.326,
        0.18,
        0.088,
        0.036,
        0.012
      ).rotation.z = (i * PI) / 12
    const N = 14
    const profile = a => 1.063 + 0.069 * cos(N * a)
    polygon(
      hub,
      orange,
      Array.from({ length: 196 }, (_, i) => xy(0, 0, profile((i * TAU) / 196), (i * TAU) / 196)),
      0.437,
      0.197,
      [],
      0.003
    )
    stud(hub, 0, 0, 0.551, 0.274)
    const pivot = group(g, 2.217, -1.159, 0.46)
    disc(g, brass, 2.217, -1.159, 0.178, 0.271, 0.324)
    blade(pivot, steel, 0, 0, 0, 1.859, 0.207, 0.169, false)
    const tongue = ribbon(g, bright, 0.636, 0.067, 0.134, 27)
    const f = disc(g, brass, 0, 0, 0.627, 0.084, 0.152)
    const k = 1.91 / inertia
    return rig(
      (t, u) => {
        const a = (hub.rotation.z = mode
          ? (3.694 * (1 - Math.exp(-k * u))) / k
          : 2.065 * u - (0.016 / (0.615 + inertia * 0.467)) * sin(2.065 * N * u))
        pivot.rotation.z = PI - (mode ? 0.889 : 0.387 + pre * 0.418)
        const q = xy(2.217, -1.159, 1.859, pivot.rotation.z)
        f.position.x = -0.826 + profile(a) + 0.122 + mode * (0.539 + pre)
        f.position.y = 0.018 * mode
        tongue.bend(v => [mix(q[0], f.position.x + 0.094, v) + 0.345 * sin(PI * v), mix(q[1], f.position.y, v)])
      },
      tag('波纹轮', hub, 0.79, 0.386, 0.549, -1),
      tag('弹性指尖', f, 0, 0, 0.104),
      tag('模式摆臂', pivot, 0.917, 0, 0.117, 1, 1)
    )
  },
})
