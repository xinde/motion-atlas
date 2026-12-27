import {
  PI,
  TAU,
  cos,
  sin,
  max,
  floor,
  mod,
  xy,
  face,
  place,
  crossing,
  range,
  round,
  model,
  tag,
  group,
  box,
  arm,
  bore,
  post,
  pulley,
  pin,
  disc,
  bench,
  orange,
  brass,
  steel,
  iron,
  dark,
  paint,
} from '../lib/solid.js'
import { connecting, crankDisk } from '../lib/linkage.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { gear, rack } from '../lib/gears.js'
const lever = model(
  280,
  '离合',
  '压紧式手扳绞车',
  '手柄往复 → 单向收绳',
  '长柄把短臂压在卷筒边缘。推进行程夹紧轮缘，回程让开，止动爪防止卷筒反转。',
  '放大观察轮缘和夹块之间的间隙。与普通摇臂棘轮相比，这里的驱动靠夹紧摩擦，背后的棘爪只负责止回。为了显示夹持状态，将实际的微小间隙放大。',
  [range('每次进给', 1, 3, 1, 2, ' 齿'), range('止回齿数', 14, 24, 2, 18, ' 齿')],
  (g, [k, n]) => {
    const x = -1.139,
      R = 1.487,
      h = -2.492,
      B = [2.138, 0.28],
      p = TAU / n
    bench(g, h, 7.994, 4.236)
    post(g, x, 0, h, -1.381, 1.181)
    post(g, ...B, h, -1.136, 1.334)
    const drum = pulley(g, x, 0, 0, R, iron, 0.537)
    const rat = ratchet(g, x, 0, -0.731, R + 0.256, n, steel, 0.239)
    const pawl = ratchetPawl(g, rat, PI, brass)
    box(g, dark, x - R - 0.432, h / 2, -0.724, 0.289, -h, 0.299)
    const a = group(g, x)
    const grip = box(a, orange, R + 0.073, 0, 0.028, 0.142, 0.478, 0.392)
    connecting(a, brass, R + 0.157, 0.624)
    pin(a, R + 0.157, 0, 0.231, 1.233)
    const hand = arm(g, orange, 2.867, 0.784, 0.189, 0.129, {
      holes: [
        [0.872, 0, bore],
        [0, 0, bore],
      ],
      bush: false,
      flat: true,
    })
    const link = connecting(g, steel, 2.365, 1.044)
    pin(hand, 0, 0, -0.113, 0.417)
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t),
          q = mod(t),
          alpha = k * p * (u - 0.5),
          theta = k * p * (floor(t / TAU) + (q <= PI ? u : 1))
        a.rotation.z = alpha
        drum.rotation.z = rat.rotation.z = theta
        pawl.set(0, theta)
        grip.position.x = R + 0.082 + 0.077 * max(0, -sin(t))
        const P = xy(x, 0, R + 0.157, alpha),
          Q = crossing(P, B, 2.365, 0.872)
        face(hand, Q, B)
        face(link, P, Q)
      },
      labels: [tag('夹块', a, R + 0.124, 0, 0.218, -1), tag('长柄', hand, 2.246, 0, 0.102)],
      metric: '每次单向转过 ' + round((k * 360) / n, 1) + '°',
    }
  }
)
const saw = model(
  284,
  '棘轮',
  '棘轮送料滑台',
  '摆杆往复 → 逐步进给',
  '曲柄牵动长摆杆。棘轮每前进一格，同轴小齿轮就把上方齿条推进一小段。',
  '设置拨爪跨过的齿数，可以改变每次的进给量。上方是滑台，后方是齿轮，下方是驱动连杆。演示三次进给后倒序回到起点。',
  [range('进给齿数', 1, 3, 1, 1, ' 齿'), range('棘轮齿数', 18, 28, 2, 22, ' 齿')],
  (g, [k, n]) => {
    const p = (TAU * k) / n,
      r = 1.091,
      m = (2 * r) / 22,
      P = [-1.69, 0],
      C = [1.874, -0.842],
      L = 3.578,
      h = -2.316
    bench(g, h, 8.396, 4.224)
    post(g, ...P, h, -1.487, 1.392)
    const wheel = ratchet(g, ...P, 0.158, 1.432, n, iron)
    const pinion = gear(g, ...P, -0.593, 22, m, brass)
    const pawl = ratchetPawl(g, wheel, 0, orange)
    const link = connecting(g, steel, L, 1.227)
    const finger = connecting(g, brass, 1.577, 0.655, 0.149, { holes: [[0, 0, bore]], flat: true })
    place(finger, P)
    disc(pawl, brass, 1.578, 0, 0.361, 0.062, 0.135)
    const driver = crankDisk(g, C, 0.446, h, -0.283, 1.687, 0.883)
    const lever = connecting(g, orange, 1.291, 0.897)
    lever.position.set(...P, 0.897)
    pin(lever, 1.291, 0, -0.117, 0.479)
    const teeth = rack(g, 0, r, -0.593, 38, m, steel, 0.371)
    teeth.rotation.z = PI
    box(teeth, dark, 0, -0.449, 0, 11.895, 0.176, 0.671)
    for (const i of [-1, 1]) {
      box(g, paint, i * 3.441, -0.504, -1.301, 0.276, 3.616, 0.268)
      disc(g, iron, i * 3.441, 1.249, -1.049, 0.186, 0.476)
    }
    return {
      move(t) {
        const a = 6 * acosPhase(t),
          fraction = mod(a),
          u = 0.5 - 0.5 * cos(a),
          s = p * (floor(a / TAU) + (fraction <= PI ? u : 1))
        wheel.rotation.z = s
        pawl.set(u * p, s)
        finger.rotation.z = pawl.rotation.z
        pinion.rotation.z = PI / 2 + s
        teeth.position.x = P[0] + PI * m * Math.round((1.5 * k * 22) / n) - r * s
        driver.rotation.z = a
        const A = xy(...C, 0.446, a),
          B = crossing(P, A, 1.291, L, -1)
        face(lever, P, B)
        face(link, B, A)
      },
      labels: [tag('进给棘轮', wheel, 0, 0, 0.369, -1), tag('曲柄', driver, 0.446, 0, 1.781)],
      metric: '每次送料 ' + round(r * p, 3),
    }
  }
)
function acosPhase(t) {
  return Math.acos(cos(t))
}

export default [lever, saw]
