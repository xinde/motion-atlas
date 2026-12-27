import {
  PI,
  cos,
  sin,
  sqrt,
  xy,
  place,
  face,
  tag,
  model,
  range,
  bench,
  post,
  group,
  bore,
  pin,
  disc,
  box,
  guide,
  iron,
  steel,
  orange,
  brass,
  dark,
} from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'
import { connecting } from '../lib/linkage.js'

// Solve the two circle constraints and the slider guide simultaneously.
// Coordinates in this solver are (guide position, lateral displacement).
function balance(g, center, r, L1, L2, z, extension = 0.436) {
  const links = [connecting(g, steel, L1, z), connecting(g, steel, L2, z)]
  const bar = connecting(g, brass, 2 * r, z + 0.218, 0.171, {
    holes: [
      [0, 0, bore],
      [r, 0, bore],
      [2 * r, 0, bore],
    ],
    flat: true,
  })
  for (const x of [0, 2 * r]) pin(bar, x, 0, -0.315, 0.106)
  pin(bar, r, 0, -0.103, extension, 0.104, 0)
  return {
    bar,
    links,
    solve(A, B) {
      function endpoints(a) {
        const h = r * cos(a),
          u = r * sin(a),
          Y = center + h,
          y = center - h
        return [[A[0] + sqrt(L1 ** 2 - (Y - A[1]) ** 2), Y], [B[0] + sqrt(L2 ** 2 - (y - B[1]) ** 2), y], u]
      }
      let lo = -0.96,
        hi = 0.96
      for (let i = 0; i < 32; i++) {
        const [p, q, s] = endpoints((lo + hi) / 2)
        if (p[0] - q[0] + 2 * s > 0) hi = (lo + hi) / 2
        else lo = (lo + hi) / 2
      }
      const [p, q] = endpoints((lo + hi) / 2)
      face(links[0], A, p)
      face(links[1], B, q)
      face(bar, p, q)
      return [(p[0] + q[0]) / 2, center]
    },
  }
}
function wrist(g, c, n, m, r, z, col) {
  const wheel = gear(g, ...c, 0, n, m, col, { window: 0 })
  pin(wheel, r, 0, 0.173, z + 0.106, 0.104)
  return {
    wheel,
    step(t) {
      wheel.rotation.z = t
      return xy(...c, r, t)
    },
  }
}
const two = model(
  122,
  '连杆',
  '双曲柄合成滑杆',
  '双轮旋转 → 变速往复',
  '两只反向旋转的齿轮分别拉动平衡杆上下两端。中间铰点受到导轨约束，输出合成的横向位移。',
  '改变一根曲柄销的位置，比较两端的摆动。中点位移受两根连杆的长度约束，未必是两个横坐标的简单平均值。转到侧面可看清三层铰接。',
  [range('上轮偏心', 0.339, 0.873, 0.001, 0.614), range('下轮偏心', 0.324, 0.627, 0.001, 0.475)],
  (g, [r, R]) => {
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
  { angle: 151 }
)

const three = model(
  125,
  '连杆',
  '三级曲柄平衡杆',
  '多轴旋转 → 位移合成',
  '三只齿轮的偏心销分别输入，先由一根横杆合成两路运动，再把结果送给上面的横杆。',
  '原书图 125 只画出了杆组和三只齿轮。为得到确定的运动，本模型给两根平衡杆各加了一条约束，让中点沿竖直线移动。改变中央偏心量，比较上下两级的位移。',
  [range('外侧偏心', 0.269, 0.551, 0.001, 0.454), range('中央偏心', 0.326, 0.682, 0.001, 0.533)],
  (g, [r, R]) => {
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
  { angle: 73 }
)
export default [two, three]
