import {
  PI,
  TAU,
  sin,
  bench,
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
  paint,
} from '../lib/solid.js'
import { screw } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'
import { rack } from '../lib/gears.js'
import { bearing } from '../lib/transmission.js'

export default model({
  refs: [275],
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给', '减速'], scene: ['机床', '自动化'], also: ['齿轮'] },
  title: '蜗杆直线齿条',
  type: '螺旋转动 → 直线输出',
  desc: '把蜗轮展开成直齿条，螺纹的推进便直接带来平移。',
  detail: '蜗杆每转一周，单头螺纹将齿条推过一个齿距。选择双头螺纹，同样转数下的位移加倍。到达行程端部后反转。',
  english: {
    title: 'Worm and rack',
    summary: 'A straight rack takes the place of a worm wheel. The thread advances the rack as the worm turns.',
    detail:
      'One turn of a single-start worm moves the rack one tooth pitch. Select a double-start thread to double the travel for the same number of turns. The worm reverses at each end of the stroke.',
  },
  controls: [range('轴向齿距', 0.288, 0.461, 0.001, 0.362), range('螺纹头数', 1, 2, 1, 1, ' 头')],

  build(g, [p, k]) {
    const r = 0.561,
      m = p / PI,
      h = -1.603
    bench(g, h, 8.069, 2.713)
    const axis = lateral(g)
    for (const x of [-3.484, 3.484]) bearing(g, x, 0, h)
    pin(axis, 0, 0, -3.893, 3.893)
    const spindle = screw(axis, orange, 0, 0, 0, r - 1.19 * m, r + 0.687 * m, p, 1.987, {
      phase: -PI / 2,
      h: bore,
      width: 0.217,
      top: 0.056,
      starts: k,
    })
    const row = rack(g, 0, -r, 0, 10, m, steel, 0.132, 0.288)
    box(row, iron, 0, -0.469, 0, 10 * p, 0.144, 0.469)
    box(g, paint, 0, h + 0.239, 0, 5.123, 0.479, 0.768)
    return {
      move(t) {
        spindle.rotation.z = TAU * sin(t) * 0.809
        row.position.x = (-k * p * spindle.rotation.z) / TAU
      },
      labels: [tag('蜗杆', spindle, 0, 0.572, 0, -1), tag('齿条', row, 0.866, -0.261, 0.085, 1, 1)],
      metric: '每圈移动 ' + round(k * p, 3),
    }
  },
})
