import {
  PI,
  TAU,
  mod,
  sin,
  cos,
  asin,
  xy,
  dist,
  face,
  group,
  bench,
  post,
  pin,
  bore,
  slotted,
  pulley,
  disc,
  ring,
  box,
  ball,
  strut,
  tube,
  tag,
  range,
  model,
  round,
  steel,
  dark,
  iron,
  orange,
  brass,
  bright,
  teal,
} from '../lib/solid.js'
import { board, trace, ink } from '../lib/drawing.js'
import { cord } from '../lib/bands.js'
import { bevel, lateral, bevelAngle } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { gear, rack } from '../lib/gears.js'
import { screw } from '../lib/helix.js'
import { crankDisk } from '../lib/linkage.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { gantry } from '../lib/hoist.js'

const cycloidal = model(
  369,
  '钟表',
  '摆线等时摆',
  '往复摆动 → 摆线轨迹',
  '摆绳贴着两侧曲面卷起又展开，改变自由绳长，让摆锤沿摆线运动。',
  '摆角越大，贴在曲面上的绳越长。用理想摆线参数演示时，弧长随时间作简谐变化。切换不同摆幅，比较完整往复的时长。青色曲线标示摆锤中心经过的位置。',
  [range('摆幅比例', 25, 93, 1, 78, '%'), range('摆线母圆半径', 0.692, 1.012, 0.005, 0.872)],
  (g, [v, r]) => {
    const y = -2 * r,
      h = y - 0.716
    gantry(g, 6.429, 2 * r + 0.355, h, 3.05, -0.924)
    const evolute = u => [r * (u - sin(u)), y + r * (3 + cos(u))]
    const cycloid = u => [r * (u + sin(u)), y + r * (1 - cos(u))]
    for (const i of [-1, 1]) {
      const pts = Array.from({ length: 57 }, (_, j) => [...evolute((i * PI * j) / 56), 0])
      tube(g, steel, pts, 0.068)
      tube(
        g,
        dark,
        pts.map(([x, y]) => [x, y, -0.246]),
        0.173
      )
      strut(g, dark, [0, 2 * r, -0.267], [0, 2 * r + 0.342, -0.895], 0.101)
    }
    const weight = ball(g, orange, 0, 0, 0.359, 0.265)
    const string = cord(g, brass, 0.043, 91)
    trace(g, t => cycloid((2 * t - 1) * PI), -0.066, ink, 0.016)
    disc(g, dark, 0, y + 4 * r, 0.046, 0.141, 0.53)
    return {
      move(t) {
        const a = 2 * asin((v / 100) * sin(t)),
          P = cycloid(a),
          A = evolute(a)
        weight.position.set(...P, 0.359)
        const frac = 1 - 0.272 / dist(A, P)
        string.setPath(f =>
          f < 0.331
            ? [...evolute((a * f) / 0.331), 0.359]
            : [
                A[0] + (frac * (P[0] - A[0]) * (f - 0.331)) / 0.669,
                A[1] + (frac * (P[1] - A[1]) * (f - 0.331)) / 0.669,
                0.359,
              ]
        )
      },
      labels: [tag('摆锤', weight, 0, 0, 0.24, 1, 1), tag('摆线导面', g, ...evolute(-2.437), 0.053, -1)],
      metric: '绳长 ' + round(4 * r, 3),
    }
  }
)

const volute = model(
  384,
  '绘图',
  '转轮螺线仪',
  '绕心转动 → 螺旋轨迹',
  '转动螺杆臂，接触图板的小轮便会滚动，同时沿螺杆移动。离圆心越远，每圈前进越多。',
  '假定小轮纯滚动，沿圆周行走的弧长决定它转过的圈数，螺距决定每圈的径向进给。两者合成近似对数螺线。模型用轮缘的最低点代替复写纸的接触点。',
  [range('轮半径', 0.372, 0.679, 0.001, 0.493), range('螺距', 0.122, 0.269, 0.003, 0.173)],
  (g, [r, p]) => {
    board(g, 7.295, 6.753)
    const rotor = group(g),
      ax = lateral(rotor)
    const A = 0.699,
      L = 3.033
    pin(g, 0, 0, 0.013, r + 0.368)
    ring(rotor, dark, 0, 0, r, 0.277, bore, 0.382)
    screw(ax, steel, -r, 0, (L + 0.183) / 2, 0.097, 0.173, p, L - 0.183)
    const wheel = group(ax, -r, 0, 0)
    ring(wheel, orange, 0, 0, 0, r - 0.014, 0.203, 0.167, 0.023)
    disc(wheel, dark, r * 0.764, 0, 0.098, 0.042, 0.024)
    ring(wheel, dark, 0, 0, 0, 0.231, 0.184, 0.232)
    const f = u => A * Math.exp(u * Math.log(2.749 / A)),
      k = ((TAU * r) / p) * Math.log(2.749 / A)
    trace(g, u => xy(0, 0, f(u), k * u), 0.007, ink, 0.009, 434)
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t)
        rotor.rotation.z = k * u
        wheel.position.z = f(u)
        wheel.rotation.z = (-TAU * (f(u) - A)) / p
      },
      labels: [tag('描线轮', wheel, 0, 0.222, 0.112), tag('支点', g, 0, 0, r + 0.426, -1)],
      metric: '轨迹绕行 ' + round(k / TAU) + ' 圈',
    }
  }
)

const helix = model(
  368,
  '绘图',
  '圆柱螺旋划线',
  '同步进给 → 等距螺线',
  '同一输入一边转动圆柱，一边通过齿条沿轴向移动划针。将两种运动叠加，便得到螺旋线。',
  '齿条前进量和圆柱转数保持固定比例。改变锥齿轮传动比，能改变相邻两道线的间距。将划针位置和已经画出的轨迹放在一起，观察一圈对应的直线距离。',
  [range('锥轮齿数', 14, 22, 2, 18, ' 齿'), range('齿条齿距', 0.173, 0.272, 0.003, 0.212)],
  (g, [N, p]) => {
    const X = 2.451,
      Y = -0.691,
      r = 1.171,
      m = p / PI,
      R = m * 6,
      h = -2.381
    bench(g, h, 9.263, 4.186)
    const root = group(g, X, Y),
      shaft = lateral(root, -1)
    const a = bevel(root, 28, N, 0.078, iron),
      b = bevel(shaft, N, 28, 0.078, brass)
    post(g, X, Y, h, -1.338, 1.986)
    pin(shaft, 0, 0, 0.531, 6.592)
    bearing(g, -3.669, Y, h)
    const drum = pulley(shaft, 0, 0, 3.628, r, steel, 3.769, 0)
    const pinion = gear(root, 0, 0, 1.617, 12, m, orange, { window: 0, d: 0.254 })
    const frame = group(g)
    const rackBar = rack(frame, 3.628, Y + R, 1.617, 26, m, steel, 0.272, 0.142)
    rackBar.rotation.z = PI
    box(frame, iron, 1.231, Y + R + 0.244, 1.617, 6.972, 0.147, 0.181)
    box(frame, orange, 0, Y + R + 0.386, 1.549, 0.155, 0.809, 0.295)
    disc(frame, brass, 0, Y + 0.681, 1.327, 0.062, 0.633)
    const k = 28 / N / R
    traceCylinder(drum)
    function traceCylinder(body) {
      const pts = []
      for (let i = 0; i <= 392; i++) {
        const x = -1.61 + (i * 3.22) / 392,
          theta = asin(0.681 / r) - k * x - (PI * 29) / N
        pts.push([1.186 * cos(theta), 1.186 * sin(theta), -x])
      }
      tube(body, teal, pts, 0.014).userData.visual = true
    }
    return {
      move(t) {
        const x = 1.61 * sin(t),
          u = -x / R
        pinion.rotation.z = PI / 2 + u
        a.rotation.z = u
        drum.rotation.z = b.rotation.z = bevelAngle(u, 28, N, -1)
        frame.position.x = X - 3.628 + x
      },
      labels: [tag('划针', frame, 0, Y + 0.681, 1.209, -1), tag('锥轮组', a, 0, 0, 1.319)],
      metric: '轴向螺距 ' + round(TAU / k, 3),
    }
  }
)

const polish = model(
  370,
  '连杆',
  '镜面复合抛光机构',
  '偏心摆动 → 复合研磨',
  '长杆一端由曲柄带动，另一端在导销附近一边滑动一边摆动。装在长杆上的镜盘还会逐齿转动。',
  '在曲柄绕过同一位置时，检查镜盘上的橙色点。由于棘轮在每个周期还要前进一步，下一次接触位置发生改变。省略抛光介质和机盖。',
  [range('偏心半径', 0.319, 0.718, 0.003, 0.568), range('每圈拨齿', 1, 4, 1, 2, ' 齿')],
  (g, [r, k]) => {
    const H = 1.624,
      h = -3.694
    bench(g, h, 5.54, 4.406)
    const crank = crankDisk(g, [0, H], r, h, -0.448, 1.072)
    const lever = slotted(g, steel, 4.231, 0.327, 0.261, 0.173, 2.754, 4.224, 0.123)
    const mirror = ratchet(lever, 1.843, 0, 0.63, 1.014, 20, orange, 0.197)
    ring(mirror, bright, 0, 0, 0.156, 0.731, 0.116, 0.109)
    const pawl = ratchetPawl(lever, mirror, PI, iron, 0.031)
    post(g, 0, -1.889, h, -1.417, 0.544)
    pin(lever, 1.843, 0, -0.123, 0.89)
    return {
      move(t) {
        crank.rotation.z = t
        face(lever, xy(0, H, r, t), [0, -1.889])
        const u = mod(t),
          f = 0.5 - 0.5 * cos(t)
        const q = ((k * PI) / 10) * (Math.floor(t / TAU) + (u < PI ? f : 1))
        mirror.rotation.z = q
        pawl.set(((k * PI) / 10) * f, q)
      },
      labels: [tag('镜盘', mirror, 0.362, 0.438, 0.234), tag('导销', g, 0, -1.889, 0.634, -1)],
    }
  }
)
export default [cycloidal, volute, helix, polish]
