import {
  model,
  range,
  bench,
  group,
  rodY,
  paint,
  bright,
  iron,
  dark,
  orange,
  cos,
  PI,
  sin,
  box,
  teal,
  brass,
  steel,
  ball,
  deg,
  rotate,
  mix,
  smooth,
  mod,
  TAU,
  tag,
} from '../lib/solid.js'
import { ribbon } from '../lib/assemblies/flexible.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { visual, bubbles } from '../lib/flow.js'

export default model({
  refs: [],
  project: 180,
  modern: true,
  cat: '支承',
  facets: {
    motion: ['旋转 → 旋转', '流体 → 机械运动'],
    purpose: ['导向与支承', '平衡与补偿'],
    scene: ['音响与电子', '微机电'],
    also: ['气动'],
  },
  title: '硬盘磁头空气轴承',
  type: '旋转 → 旋转',
  desc: '旋转盘面带动空气进入滑块楔形间隙，与悬臂预载平衡。',
  detail:
    '旋转盘面拖动空气进入收敛间隙，滑块在悬臂预载与等效升力之间改变高度。楔角和间隙经过放大，流线示意气膜形成，不用于估计真实磁头飞高。',
  english: {
    title: 'Air-bearing slider',
    summary: 'Disk motion draws air into a converging film beneath the slider.',
    detail:
      'An equivalent lift balances preload on the suspension. The wedge and flying height are enlarged. Tracers show film formation and do not predict an actual recording gap.',
  },
  keywords: '盘面速度 楔角',
  angle: 61,
  controls: [range('盘面速度', 0.35, 1.85, 0.05, 1.25), range('楔角', 3, 14, 1, 9, '°')],
  build(g, [speed, angle]) {
    bench(g, -1.789, 8.724, 6.421)
    const spindle = group(g, -0.712, -0.737, 0)
    rodY(g, paint, -0.712, -1.348, 0, 0.875, 0.844)
    rodY(spindle, bright, 0, 0, 0, 2.889, 0.309)
    rodY(spindle, iron, 0, 0.216, 0, 0.719, 0.164)
    for (let i = 0; i < 6; i++)
      rodY(
        spindle,
        i ? dark : orange,
        0.455 * cos((i * PI) / 3),
        0.324,
        0.455 * sin((i * PI) / 3),
        0.092,
        0.059
      )
    const slider = group(g, -0.618, 0, 1.781)
    box(slider, teal, 0, 0.114, 0, 1.336, 0.201, 0.858)
    box(slider, brass, 0.449, 0.263, 0, 0.281, 0.136, 0.594)
    const spring = ribbon(g, steel, 1.781, 0.073, 0.394, 42)
    pillar(g, 3.257, -1.789, 0.537, 1.781, 0.417, 0.711)
    const stream = Array.from({ length: 12 }, () => visual(ball(g, bubbles, 0, 0, 0, 0.036)))
    return rig(
      (t, u) => {
        const v = speed * (0.344 + 0.656 * u)
        spindle.rotation.y = speed * (1.344 * t - 0.656 * sin(t))
        const a = (slider.rotation.z = -angle * deg)
        const H = 0.082 + 0.168 * v * sin(angle * deg) ** 0.545
        slider.position.y = -0.579 + H + 0.719 * sin(-a)
        const [x, y] = rotate([0.459, 0.389], a)
        spring.bend(w => [mix(3.023, x - 0.618, w), mix(0.417, y + slider.position.y, smooth(w))])
        stream.forEach((o, i) => {
          const d = mod(i / 12 + (speed * t) / TAU, 1) * 1.543 - 0.771
          o.position.set(-0.618 + d, -0.572 + 0.483 * (H + (0.714 - d) * sin(-a)), 1.767 + 0.142 * sin(i * 8))
        })
      },
      tag('气浮滑块', slider, -0.246, 0.213, 0.479),
      tag('悬架簧片', spring, 1.677, 0.384, 1.779),
      tag('旋转盘面', spindle, -1.431, 0.175, 1.855, -1, 1)
    )
  },
})
