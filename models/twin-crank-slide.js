import {
  PI,
  place,
  tag,
  model,
  range,
  bench,
  post,
  group,
  disc,
  box,
  guide,
  iron,
  steel,
  orange,
  dark,
} from '../lib/solid.js'
import { meshAngle } from '../lib/gears.js'
import { wrist, balance } from '../lib/assemblies/crank-balance.js'

export default model({
  refs: [122],
  cat: '连杆',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['运动合成', '往复驱动'],
    scene: ['自动化', '机床'],
    also: ['齿轮'],
  },
  title: '双曲柄合成滑杆',
  type: '双轮旋转 → 变速往复',
  desc: '两只反向旋转的齿轮分别拉动平衡杆上下两端。中间铰点受到导轨约束，输出合成的横向位移。',
  detail:
    '改变一根曲柄销的位置，比较两端的摆动。中点位移受两根连杆的长度约束，未必是两个横坐标的简单平均值。转到侧面可看清三层铰接。',
  english: {
    title: 'Twin-crank slide',
    summary:
      'Counterrotating gears drive opposite ends of a balance bar. A guided joint in the middle combines their motions.',
    detail:
      'Move one crankpin and compare the swing of the two ends. The lengths of the connecting rods constrain the midpoint, so its travel need not equal the average horizontal motion of the two crankpins. The side view separates the three planes of the joints.',
  },
  controls: [range('上轮偏心', 0.339, 0.873, 0.001, 0.614), range('下轮偏心', 0.324, 0.627, 0.001, 0.475)],
  angle: 151,
  build(g, [r, R]) {
    const h = -2.386,
      m = 0.108,
      x = -1.774,
      N = 24,
      n = 18,
      a = (N * m) / 2,
      b = (n * m) / 2
    bench(g, h, 7.786, 3.811)
    const U = [x, a],
      D = [x, -b]
    post(g, ...U, h, -1.223, 0.278)
    post(g, ...D, h, -0.637, 0.278)
    const up = wrist(g, U, N, m, r, 0.461, orange),
      down = wrist(g, D, n, m, R, 0.461, iron)
    const bars = balance(g, 0, 1.142, 3.265, 3.265, 0.461)
    const output = group(g)
    box(output, steel, 1.203, 0, 1.281, 2.657, 0.226, 0.237)
    disc(output, orange, 0, 0, 1.274, 0.236, 0.316)
    guide(g, 2.764, 0, 1.281, 0.523, 0.258, 0.265)
    box(g, dark, 2.764, h / 2 - 0.092, 1.281, 0.479, -h - 0.194, 0.379)
    return {
      move(t) {
        const q = bars.solve(up.step(t), down.step(meshAngle(t, N, n, -PI / 2)))
        place(output, q)
      },
      labels: [tag('上曲柄销', up.wheel, r, 0, 0.651, -1), tag('平衡杆', bars.bar, 1.803, 0, 0.096)],
    }
  },
})
