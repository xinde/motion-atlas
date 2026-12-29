import {
  T,
  PI,
  TAU,
  cos,
  sin,
  sqrt,
  hypot,
  abs,
  model,
  range,
  bench,
  pulley,
  ring,
  disc,
  box,
  group,
  tag,
  steel,
  dark,
  iron,
  brass,
  orange,
  rope,
} from '../lib/solid.js'
import { cord } from '../lib/bands.js'
import { gearbox } from '../lib/bevel.js'

export default model({
  refs: [359],
  cat: '带传动',
  facets: { motion: ['直线 → 旋转'], purpose: ['切削与成形', '换向'], scene: ['手动工具', '木工'] },
  title: '泵式手钻',
  type: '横杆起落 → 飞轮正反转',
  desc: '按下横杆，两股绳展开，钻杆快速转动。靠飞轮的惯性反向绕绳，横杆便再度上升。',
  detail:
    '每次横杆经过最低点时，两股绳接近伸直，随后改向缠绕。模型由绳长计算横杆高度，缠绕角按给定周期变化，未模拟手力与飞轮惯量。',
  english: {
    title: 'Pump drill',
    summary:
      'Press the crossbar down to unwind the cords and spin the drill. The flywheel rewinds them and lifts the bar.',
    detail:
      'At the bottom of each stroke the two cords are nearly straight. They then wind in the opposite direction. The model sets a cycle for the winding angle and finds the bar height from cord length. It omits hand force and flywheel inertia.',
  },
  controls: [range('横杆半长', 1.371, 1.996, 0.005, 1.821), range('缠绕圈数', 1, 2, 1, 1, ' 圈')],

  build(g, [x, n]) {
    const h = -3.317
    bench(g, h, 4.954, 3.017)
    const axis = gearbox(g),
      shaft = group(axis)
    disc(shaft, steel, 0, 0, 0, 0.116, 5.743)
    pulley(shaft, 0, 0, -2.434, 1.108, iron, 0.321, 6, 0.119)
    disc(shaft, brass, 0, 0, 2.675, 0.234, 0.239)
    const bit = new T.Mesh(new T.ConeGeometry(0.157, 0.417, 26), dark)
    bit.rotation.x = -PI / 2
    bit.position.z = -3.063
    shaft.add(bit)
    const handle = group(g)
    for (const i of [-1, 1]) box(handle, orange, i * (x / 2 + 0.122), 0, 0, x - 0.127, 0.233, 0.385)
    ring(handle, dark, 0, 0, 0, 0.254, 0.134, 0.287, 0.015).rotation.x = PI / 2
    const cords = [-1, 1].map(() => cord(g, rope, 0.024, 156))
    return {
      move(t) {
        const u = n * TAU * sin(t),
          rad = 0.146,
          L = hypot(3.4, x),
          length = rad * abs(u),
          y = 2.66 - sqrt((L - length) ** 2 - (x - rad) ** 2)
        handle.position.y = y
        shaft.rotation.z = u
        cords.forEach((c, i) => {
          const side = i ? 1 : -1
          c.setPath(v => {
            if (v < 0.5)
              return [side * rad * cos(u * (1 - 2 * v)), 2.517 - 0.402 * v, -side * rad * sin(u * (1 - 2 * v))]
            return [side * (rad + (x - rad) * (2 * v - 1)), 2.316 + (y + 0.159 - 2.316) * (2 * v - 1), 0]
          })
        })
      },
      labels: [tag('横杆', handle, -x * 0.691, 0, 0.206, -1), tag('飞轮', shaft, 0.782, 0, -2.253, 1, 1)],
      metric: '转角范围 ±' + n + ' 圈',
    }
  },
})
