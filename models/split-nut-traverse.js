import {
  PI,
  TAU,
  mod,
  min,
  max,
  group,
  bench,
  pin,
  bore,
  ring,
  rodX,
  box,
  tag,
  model,
  range,
  round,
  orange,
  iron,
  steel,
  dark,
  brass,
  bright,
  paint,
} from '../lib/solid.js'
import { screw } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'

function clampPhase(x) {
  return max(0, min(1, x))
}

export default model({
  refs: [110],
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '换向', '进给'], scene: ['纺织与缝纫'] },
  title: '双向半螺母排线器',
  type: '连续旋转 → 换向进给',
  desc: '一根轴上分别加工左旋和右旋螺纹，滑杆上的两个半螺母轮流进入螺纹槽。',
  detail:
    '一个半螺母松开，另一个接上，滑杆便改变方向。演示把剖开的半螺母用带嵌齿的滑靴表示，行程端点设有短暂停顿用于切换。',
  english: {
    title: 'Split-nut traverse',
    summary:
      'One shaft carries both left- and right-hand threads. Two half-nuts on a sliding rod engage them in turn.',
    detail:
      'The rod reverses when one half-nut releases and the other engages. Toothed sliding shoes represent the cutaway half-nuts. A short pause at each end of the stroke allows time for the changeover.',
  },
  controls: [range('左右螺距', 0.256, 0.456, 0.005, 0.336), range('单程圈数', 1, 3, 1, 2, ' 圈')],

  build(g, [p, n]) {
    const h = -1.999,
      r = 0.442,
      X = 1.563
    bench(g, h, 8.227, 3.326)
    const axis = lateral(g)
    for (const x of [-3.587, 3.587]) bearing(g, x, 0, h)
    pin(axis, 0, 0, -3.943, 3.943)
    const slide = group(g)
    rodX(slide, bright, 0, 0, 1.04, 0.102, 7.742)
    const halves = [-1, 1].map(i => {
      const spindle = screw(axis, i > 0 ? steel : iron, 0, 0, i * X, 0.321, r, p, 2.65, { hand: i, h: bore })
      const shoe = group(slide, i * X)
      box(shoe, orange, 0, 0, 0.484, 0.373, 0.291, 0.912)
      box(shoe, brass, 0, -i * 0.194, 0, 0.046, 0.221, 0.102)
      box(slide, dark, i * X, i * 0.548, 1.004, 0.197, 0.819, 0.113)
      ring(slide, dark, i * X, 0, 1.04, 0.193, 0.11, 0.302).rotation.y = PI / 2
      ring(g, dark, i * 2.854, 0, 1.04, 0.227, 0.122, 0.253).rotation.y = PI / 2
      box(g, paint, i * 2.854, -1.074, 1.04, 0.297, 1.848, 0.266)
      return { shoe, spindle, i }
    })
    return {
      move(t) {
        const f = mod(t) / PI,
          dir = f < 1 ? -1 : 1,
          s = f % 1,
          v = clampPhase((s - 0.081) / 0.838)
        const step = dir * n * (0.5 - v)
        slide.position.x = step * p
        for (const { shoe, spindle, i } of halves) {
          spindle.rotation.z = TAU * n * (v - 0.5) - (i * PI) / 2
          const engaged = i === dir ? Math.min(1, s / 0.081, (1 - s) / 0.081) : 0
          shoe.position.y = i * (0.901 - 0.211 * engaged)
        }
      },
      labels: [
        tag('左旋段', halves[0].spindle, 0, 0.435, 0, -1),
        tag('右旋段', halves[1].spindle, 0, 0.435, 0),
      ],
      metric: '换向行程 ' + round(p * n, 3),
    }
  },
})
