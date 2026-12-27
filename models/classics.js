import {
  T,
  PI,
  deg,
  sin,
  cos,
  sqrt,
  asin,
  xy,
  crossing,
  face,
  place,
  tag,
  range,
  model,
  round,
  bench,
  post,
  pin,
  pulley,
  arm,
  disc,
  ring,
  group,
  box,
  polygon,
  hole,
  plate,
  rodY,
  bolt,
  bore,
  steel,
  dark,
  iron,
  orange,
  bright,
  paint,
  brass,
} from '../lib/solid.js'

// Three supplementary examples kept under their original #m links.
const eccentric = model(
  null,
  '凸轮',
  '偏心凸轮机构',
  '旋转运动 → 直线升降',
  '圆盘绕偏离圆心的轴旋转。滚子沿盘面起伏，推动顶杆在轴套中升降。',
  '凸轮的几何圆心绕固定轴画圆。滚子中心必须同时位于竖直导向线和以凸轮圆心为中心的等距圆上。观察两个极值位置，顶杆升程等于偏心距的两倍。',
  [range('偏心距', 0.08, 0.52, 0.01, 0.4), range('滚子半径', 0.19, 0.315, 0.005, 0.27)],
  (g, [e, r]) => {
    const h = -0.675
    bench(g, -2.453, 4.77)
    post(g, 0, h, -2.453, -0.741, 0.382)
    const cam = group(g, 0, h, 0),
      shape = new T.Shape()
    shape.absarc(e, 0, 0.992, 0, 2 * PI)
    hole(shape, 0, 0, bore + 0.02)
    plate(cam, orange, shape, 0, 0, 0, 0.503, 0.02)
    ring(cam, brass, e, 0, 0.27, 0.896, 0.838, 0.03, 0.01)
    ring(cam, dark, 0, 0, 0.304, 0.238, bore, 0.109, 0.011)
    const lift = group(g)
    const roll = pulley(lift, 0, 0, 0, r, iron, 0.351, 0, bore, false)
    disc(roll, brass, 0.79 * r, 0, 0.18, 0.032, 0.01)
    pin(lift, 0, 0, -0.419, 0.226)
    for (const s of [-1, 1]) {
      const fork = arm(lift, steel, r + 0.103, s * 0.295, 0.168, 0.136, {
        holes: [[0, 0, bore]],
        bush: false,
        flat: true,
      })
      fork.rotation.z = PI / 2
    }
    box(lift, iron, 0, r + 0.114, 0, 0.31, 0.182, 0.713)
    rodY(lift, bright, 0, r + 1.217, 0, 0.106, 2.08)
    rodY(lift, orange, 0, r + 2.272, 0, 0.217, 0.109)
    box(g, paint, -1.92, -0.197, -0.416, 0.401, 4.519, 0.669)
    box(g, iron, -0.861, 2.016, -0.383, 2.14, 0.354, 0.426)
    ring(g, dark, 0, 2.016, 0, 0.317, 0.173, 0.439, 0.013).rotation.x = PI / 2
    ring(g, brass, 0, 2.016, 0, 0.172, 0.115, 0.504, 0.009).rotation.x = PI / 2
    bolt(g, -1.92, 1.99, -0.081)
    return {
      move(t) {
        cam.rotation.z = t
        lift.position.y = h + e * sin(t) + sqrt((1.018 + r) ** 2 - (e * cos(t)) ** 2)
        roll.rotation.z = -(1.012 / r) * (t + asin((e * cos(t)) / (1.018 + r)))
      },
      labels: [tag('凸轮', cam, e + 0.32, 0, 0.271, -1, 1), tag('滚子', lift, 0, 0, 0.32)],
      metric: '顶杆升程 ' + round(2 * e),
    }
  },
  { legacy: 5, angle: 30, use: '机械玩具、自动送料和顶升装置' }
)

const rocker = model(
  null,
  '连杆',
  '曲柄摇杆机构',
  '旋转运动 → 往复摆动',
  '短曲柄做整周旋转，中间连杆牵动另一端的摇杆来回摆动。',
  '机架与三根活动杆构成四杆机构。两个固定轴距保持不变，转到曲柄与连杆共线的位置，摇杆便来到摆动极限。',
  [
    range('曲柄半径', 0.48, 1.23, 0.01, 1),
    range('摇杆长度', 2, 2.78, 0.01, 2.54),
    range('连杆长度', 3.21, 3.95, 0.01, 3.56),
  ],
  (g, [r, R, L]) => {
    const A = [-1.77, -0.612],
      B = [1.77, -0.612]
    bench(g, -2.244, 7.526)
    for (const a of [A, B]) post(g, ...a, -2.244, -0.736, 0.152)
    const crank = place(arm(g, orange, r, 0, 0.23), A),
      lever = place(arm(g, iron, R, 0, 0.237), B)
    const link = arm(g, steel, L, 0.373, 0.225)
    pin(crank, r, 0, -0.124, 0.51)
    pin(lever, R, 0, -0.124, 0.51)
    return {
      move(t) {
        const P = xy(...A, r, t),
          Q = crossing(P, B, L, R)
        crank.rotation.z = t
        face(lever, B, Q)
        face(link, P, Q)
      },
      labels: [tag('曲柄', crank, r * 0.5, 0, 0.107, -1), tag('摇杆', lever, R * 0.51, 0, 0.107)],
      metric: '固定轴距 3.54',
    }
  },
  { legacy: 6, angle: 108, use: '雨刮器、摆动筛和摇摆风扇', keywords: '四杆 连杆' }
)

const twin = model(
  null,
  '活塞',
  'V 型双缸机构',
  '旋转运动 → 双路往复',
  '共用一个曲柄销的两根连杆，推动两个活塞沿不同轴线往复运动。',
  '从侧面看，两根连杆沿轴向错开，既能共用一个曲柄销，又为彼此留下足够空间。调节气缸夹角，比较两个活塞到达上止点的相位差。为展示连接，气缸和活塞采用剖开的导向结构。',
  [
    range('气缸夹角', 58, 108, 1, 76, '°'),
    range('曲柄半径', 0.4, 0.69, 0.01, 0.62),
    range('连杆长度', 2.91, 3.36, 0.01, 3.09),
  ],
  (g, [alpha, r, L]) => {
    const y = -1.344,
      h = -2.626
    bench(g, h, 5.812, 3.683)
    post(g, 0, y, h, -1.344, -0.31)
    const fly = pulley(g, 0, y, -0.614, 0.98, iron, 0.451)
    pin(fly, r, 0, 0.227, 1.39)
    const pairs = [-1, 1].map(i => {
      const theta = PI / 2 + (i * alpha * deg) / 2,
        z = 0.295 - 0.366 * i
      const rail = group(g, 0, y, z)
      rail.rotation.z = theta
      const piston = group(rail),
        c = L + 0.196,
        len = 2 * r + 1.217,
        start = c - len / 2
      // A pair of cheeks around the wrist pin leaves room for the big end.
      for (const s of [-1, 1]) {
        polygon(
          piston,
          steel,
          [
            [-0.276, -0.471],
            [0.441, -0.471],
            [0.441, 0.471],
            [-0.276, 0.471],
          ],
          s * 0.218,
          0.132,
          [[0, 0, bore]],
          0.012
        )
        box(rail, iron, c, s * 0.562, 0, len, 0.135, 0.672, 0.025)
      }
      pin(piston, 0, 0, -0.306, 0.302)
      box(piston, steel, 0.448, 0, 0, 0.211, 0.956, 0.566, 0.02)
      for (const x of [0.421, 0.506]) box(piston, dark, x, 0, 0, 0.036, 0.963, 0.58, 0.005)
      box(rail, dark, c, 0, -0.376, len, 1.262, 0.071)
      box(rail, paint, start + 0.15, 0, -0.82 - z / 2, 0.32, 0.519, 0.867 + z, 0.037)
      arm(rail, iron, start + 0.195, -1.287 - z, 0.186, 0.133, { holes: [[0, 0, bore]], bush: false })
      bolt(rail, start + 0.16, 0, -0.404, 0.1).rotation.y = PI
      return { theta, piston, link: arm(g, i < 0 ? orange : steel, L, z, 0.176, 0.169) }
    })
    return {
      move(t) {
        fly.rotation.z = t
        for (const { theta, piston, link } of pairs) {
          const d = r * cos(t - theta) + sqrt(L ** 2 - (r * sin(t - theta)) ** 2)
          piston.position.x = d
          face(link, xy(0, y, r, t), xy(0, y, d, theta))
        }
      },
      labels: [tag('活塞', pairs[1].piston, 0.2, 0, 0.294, -1), tag('连杆', pairs[0].link, L * 0.51, 0, 0.104)],
      metric: '上止点相位差 ' + alpha + '°',
    }
  },
  { legacy: 10, angle: 80, keywords: 'V型 发动机 曲轴' }
)
export default [eccentric, rocker, twin]
