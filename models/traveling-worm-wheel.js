import {
  PI,
  sin,
  group,
  bench,
  post,
  pin,
  bore,
  box,
  tag,
  model,
  range,
  round,
  orange,
  iron,
  steel,
  dark,
} from '../lib/solid.js'
import { screw } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'
import { gear } from '../lib/gears.js'
import { bearing } from '../lib/transmission.js'

export default model({
  refs: [104],
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给'], scene: ['机床'], also: ['齿轮'] },
  title: '行走蜗轮滑座',
  type: '蜗轮转动 → 滑座平移',
  desc: '固定长螺杆，转动蜗轮，轮轴便带着整个滑座沿螺杆移动。',
  detail:
    '它与固定轮轴的蜗杆传动使用同一对啮合件。这里让蜗轮连同轴承座移动，每越过一齿，轮心就移过一个螺距。演示时左右往返。',
  english: {
    title: 'Traveling worm wheel',
    summary:
      'Turn the worm wheel against a stationary screw. The axle carries the entire bearing carriage along the thread.',
    detail:
      'The same parts mesh as in a worm drive with a fixed wheel axis. Here the wheel and its bearings travel together. Each passing tooth moves the wheel center one screw pitch. The demonstration alternates the direction of travel.',
  },
  controls: [range('蜗轮齿数', 14, 22, 2, 18, ' 齿'), range('单程跨齿', 3, 8, 1, 6, ' 齿')],

  build(g, [n, k]) {
    const m = 0.116,
      R = (n * m) / 2,
      r = 0.418,
      y = 0.378,
      h = y - R - 0.55
    bench(g, h, 8.348, 3.257)
    const axis = lateral(g)
    screw(axis, iron, 0, y + r + R, 0, r - 1.16 * m, r + 0.667 * m, PI * m, 6.353, {
      h: bore,
      phase: -PI / 2,
      root: steel,
      width: 0.24,
      top: 0.069,
    })
    for (const x of [-3.608, 3.608]) bearing(g, x, y + r + R, h)
    pin(axis, 0, y + r + R, -3.991, 3.991)
    const p = group(g)
    const w = gear(p, 0, y, 0, n, m, orange, {
      add: 0.739,
      width: 0.189,
      d: 0.341,
      helix: (0.34 * m) / (2 * R * r),
    })
    post(p, 0, y, h + 0.353, -0.702, 0.291)
    box(p, dark, 0, h + 0.263, -0.413, 2.251, 0.19, 1.382)
    box(g, iron, 0, h + 0.081, -0.413, 6.266, 0.159, 1.575)
    return {
      move(t) {
        const a = ((k * PI) / n) * sin(t)
        p.position.x = R * a
        w.rotation.z = PI / 2 + PI / n + a
      },
      labels: [tag('固定螺杆', axis, 0, y + r + R, 1.372), tag('移动座', p, -0.868, h + 0.288, 0.286, -1)],
      metric: '单程移动 ' + round(PI * m * k),
    }
  },
})
