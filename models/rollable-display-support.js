import {
  model,
  range,
  bench,
  group,
  disc,
  iron,
  ring,
  dark,
  brass,
  box,
  steel,
  orange,
  paint,
  min,
  max,
  sin,
  cos,
  place,
  tag,
} from '../lib/solid.js'
import { pillar, stud, blue, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 49,
  modern: true,
  cat: '折展结构',
  facets: { motion: ['曲线轨迹', '柔性变形'], purpose: ['导向与支承', '折叠与展开'], scene: ['音响与电子'] },
  title: '卷轴屏伸展支撑',
  type: '曲线轨迹',
  desc: '柔性屏从卷筒放出，背面链板从可弯曲状态逐节锁平。',
  detail:
    '链板和柔性屏沿同一条展开路径前进。进入圆弧的链节按各自切线转动，越过切点后变成水平支撑。卷轴角位移由放出长度除以半径得到。',
  english: {
    title: 'Rollable display support',
    summary: 'Backing links straighten one by one as the display unrolls.',
    detail:
      'The flexible strip and its backing share a path. Each plate follows its local tangent until it reaches the flat run. Roller angle is paid-out length divided by radius.',
  },
  keywords: '展开行程 最小弯曲半径',
  angle: 126,
  controls: [range('展屏行程', 1.38, 3.16, 0.02, 2.72), range('最小弯曲半径', 0.89, 1.27, 0.02, 1.07)],
  build(g, [stroke, r]) {
    bench(g, -1.866, 8.575, 4.048)
    const x = -2.411
    for (const s of [-1, 1]) pillar(g, x, -1.866, 0.006, s * 1.621, 0.408, 0.328)
    const reel = group(g, x, 0, 0)
    disc(reel, iron, 0, 0, 0, r - 0.179, 2.654)
    for (const s of [-1, 1]) {
      ring(reel, dark, 0, 0, s * 1.252, r + 0.098, r - 0.216, 0.112)
      disc(reel, brass, 0, 0, s * 1.369, 0.24, 0.132)
    }
    stud(reel, (r - 0.33) * 0.739, 0.181, 1.33, 0.087)
    const screen = ribbon(g, blue, 0, 0.053, 2.31, 123)
    const slats = Array.from({ length: 29 }, (_, i) =>
      box(g, i % 4 ? steel : orange, 0, 0, 0, 0.139, 0.112, 2.221, 0.018)
    )
    const bezel = box(g, paint, 0, r - 0.033, 0, 0.274, 0.234, 2.714)
    const pitch = 0.197
    return rig(
      (t, u) => {
        const length = 2.014 + stroke * u
        reel.rotation.z = (-stroke * u) / r
        function path(s, h) {
          const a = min(0, s / r)
          return [x + max(0, s) + h * sin(a), h * cos(a)]
        }
        screen.bend(v => path(length - (1 - v) * 29 * pitch, r))
        slats.forEach((bar, i) => {
          const q = length - (i + 0.5) * pitch
          place(bar, path(q, r - 0.109), -min(0, q / r))
        })
        bezel.position.x = x + length + 0.153
      },
      tag('柔性显示层', screen, -0.716, r, 0),
      tag('支撑链板', slats[8], 0, 0, 1.131, 1, 1),
      tag('卷轴', reel, 0, 0, 1.462, -1)
    )
  },
})
