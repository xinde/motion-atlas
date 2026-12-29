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
  iron,
  steel,
  orange,
} from '../lib/solid.js'
import { meshAngle } from '../lib/gears.js'
import { wrist, balance } from '../lib/assemblies/crank-balance.js'

export default model({
  refs: [125],
  cat: '连杆',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['运动合成', '往复驱动'],
    scene: ['自动化', '教学演示'],
    also: ['齿轮'],
  },
  title: '三级曲柄平衡杆',
  type: '多轴旋转 → 位移合成',
  desc: '三只齿轮的偏心销分别输入，先由一根横杆合成两路运动，再把结果送给上面的横杆。',
  detail:
    '原书图 125 只画出了杆组和三只齿轮。为得到确定的运动，本模型给两根平衡杆各加了一条约束，让中点沿竖直线移动。改变中央偏心量，比较上下两级的位移。',
  english: {
    title: 'Three-crank equalizer',
    summary:
      'Three crankpins supply the motion. The lower bar combines two inputs and passes the result to the upper bar.',
    detail:
      'Fig. 125 shows only the links and three gears. To define a unique motion, the model constrains the midpoint of each balance bar to a vertical line. Change the offset of the center pin and compare the travel of the two stages.',
  },
  controls: [range('外侧偏心', 0.269, 0.551, 0.001, 0.454), range('中央偏心', 0.326, 0.682, 0.001, 0.533)],
  angle: 73,
  build(g, [r, R]) {
    const h = -3.025,
      y = -1.729,
      D = 1.839,
      m = D / 18
    bench(g, h, 7.375, 4.144)
    for (const x of [-D, 0, D]) post(g, x, y, h, -0.848, 0.255)
    const frame = group(g, 0, y, 0)
    frame.rotation.z = PI / 2
    const a = wrist(frame, [0, 0], 20, m, R, 0.484, orange)
    const b = wrist(frame, [0, -D], 16, m, r, 0.484, iron)
    const c = wrist(frame, [0, D], 16, m, r, 1.16, steel)
    const lower = balance(frame, -D / 2, D / 2, 2.204, 2.204, 0.484, 0.576)
    const upper = balance(frame, D / 4, D * 0.75, 4.176, 1.972, 1.16, 0.38)
    const output = group(frame)
    box(output, steel, 0.646, 0, 1.894, 1.455, 0.241, 0.203)
    disc(output, orange, 0, 0, 1.889, 0.194, 0.243)
    return {
      move(t) {
        const P = lower.solve(a.step(t), b.step(meshAngle(t, 20, 16, -PI / 2)))
        const Q = upper.solve(c.step(meshAngle(t, 20, 16, PI / 2)), P)
        place(output, Q)
      },
      labels: [
        tag('一级平衡杆', lower.bar, 0.487, 0, 0.094, 1),
        tag('二级平衡杆', upper.bar, 0.694, 0, 0.084, -1),
      ],
    }
  },
})
