import {
  PI,
  sin,
  cos,
  asin,
  acos,
  abs,
  sqrt,
  clamp,
  mix,
  smooth,
  xy,
  angle,
  crossing,
  face,
  place,
  round,
  deg,
  model,
  range,
  group,
  arm,
  post,
  bench,
  box,
  rodY,
  rodX,
  ring,
  sector,
  pin,
  pulley,
  bore,
  path,
  plate,
  polygon,
  hole,
  bolt,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
  black,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { sleeve } from '../lib/cylinder.js'
import { flow, vapor } from '../lib/flow.js'

function portArc(R, r, a) {
  const span = acos((3 * R * R - r * r) / (2 * sqrt(2) * R * R))
  const center = xy(0, 0, R * sqrt(2), a)
  const start = angle(center, xy(0, 0, R, a - span))
  const len = 2 * acos((R * R + r * r) / (2 * sqrt(2) * R * r))
  const trace = Array.from({ length: 49 }, (_, i) => xy(...center, r, start - (len * i) / 48))
  return { span, trace }
}
function arc(r, a, b, n = 48) {
  return Array.from({ length: n - 1 }, (_, i) => xy(0, 0, r, mix(a, b, (i + 1) / n)))
}
const cock = model(
  395,
  '配气',
  '四通换向旋塞',
  '四分之一圈 → 气路换向',
  '旋塞有两道互相隔开的弯槽。转过 90°，上方进气管和下方排气管便交换它们所接的左右气口。',
  '从正面看，两条弯道在阀芯里各占一个角。调大通道宽度可看清切换过程。金色与蓝色流点分别表示进气和排气，转到中间位置时暂时截断。',
  [range('通道半宽', 0.13, 0.22, 0.005, 0.185), range('切换用时占比', 15, 60, 1, 31, '%')],
  (g, [w, v]) => {
    const R = 1.369,
      h = -2.572
    bench(g, h, 5.736, 2.876)
    const plug = group(g)
    post(g, 0, 0, h, -0.708, 0.441)
    const profile = []
    for (const a of [PI / 4, PI * 1.25]) {
      const core = portArc(R, R + w, a),
        corner = portArc(R, R - w, a)
      profile.push(...core.trace, ...arc(R, a + core.span, a + PI - core.span))
      polygon(
        plug,
        brass,
        [...corner.trace.reverse(), ...arc(R, a - corner.span, a + corner.span)],
        0,
        0.636,
        [],
        0.008
      )
    }
    polygon(plug, orange, profile, 0, 0.636, [[0, 0, bore]], 0.009)
    ring(plug, dark, 0, 0, 0.355, 0.273, bore, 0.074)
    const theta = asin((w + 0.024) / R)
    for (let j = 0; j < 4; j++) {
      const p = group(g)
      p.rotation.z = (j * PI) / 2
      sector(p, iron, 0, 0, 0, 1.739, R + 0.038, theta, PI / 2 - theta, 0.703)
      for (const i of [-1, 1]) box(p, dark, 2.025, i * (w + 0.08), 0, 0.805, 0.132, 0.71)
      box(p, paint, 2.016, 0, -0.33, 0.862, w * 2 + 0.038, 0.068)
      box(p, brass, 2.375, 0, -0.368, 0.167, 0.781, 0.102)
      bolt(p, 1.067, 1.067, 0.376, 0.083)
    }
    const flows = [-1, 1].map(i => [
      flow(
        g,
        [
          [0, 2.51, 0],
          [0, 1.357, 0],
          [i * 0.401, 0.401, 0],
          [i * 1.357, 0, 0],
          [i * 2.51, 0, 0],
        ],
        { m: vapor, r: w * 0.47, count: 11 }
      ),
      flow(
        g,
        [
          [-i * 2.51, 0, 0],
          [-i * 1.357, 0, 0],
          [-i * 0.401, -0.401, 0],
          [0, -1.357, 0],
          [0, -2.51, 0],
        ],
        { r: w * 0.47, count: 11 }
      ),
    ])
    return {
      move(t) {
        const a = smooth(clamp(0.5 - cos(t) / 2 / sin((v * PI) / 200), 0, 1))
        plug.rotation.z = (a * PI) / 2
        flows.forEach((pair, i) => pair.forEach(f => f(2 * t, abs(a + i - 1) < 0.04)))
      },
      labels: [tag('旋塞', plug, -0.44, 0.624, 0.361, -1), tag('进气', g, 0, 2.11, 0.171)],
      metric: '换向转角 90°',
    }
  },
  { angle: 15 }
)

const trunk = model(
  421,
  '活塞',
  '筒形活塞船机',
  '直线往复 → 旋转',
  '宽大的空心活塞筒从缸盖中伸出，连杆可以在筒内摆动。这样就把连杆下铰点放进了气缸。',
  '观察连杆进入筒口时与内壁的距离。增大曲柄半径会增大摆角。活塞筒占去上侧的一部分面积，所以同样的压强在活塞上下两侧产生不同的推力。',
  [range('曲柄半径', 0.373, 0.739, 0.003, 0.64), range('连杆长度', 3.451, 4.27, 0.003, 3.733)],
  (g, [r, L]) => {
    const y = 1.996,
      Y = y - L - 0.39,
      h = Y - r - 0.716,
      R = 1.082,
      H = r * 2 + 0.728
    bench(g, h, 4.867, 4.223)
    post(g, 0, y, h, -1.462, -0.226)
    const wheel = pulley(g, 0, y, -1.072, 1.027, dark, 0.26)
    const crank = arm(wheel, orange, r, 0.666, 0.181, 0.178)
    pin(wheel, r, 0, 0.69, 1.242)
    sleeve(g, 0, Y, 0, R, R + 0.124, 2 * r + 0.49)
    rodY(g, dark, 0, Y - r - 0.468, 0, 1.259, 0.496)
    ring(g, iron, 0, Y + r + 0.305, 0, 1.231, 0.875, 0.167).rotation.x = -PI / 2
    ring(g, brass, 0, Y + r + 0.438, 0, 0.991, 0.874, 0.103).rotation.x = -PI / 2
    const barrel = group(g)
    rodY(barrel, orange, 0, 0, 0, R - 0.019, 0.313)
    sleeve(barrel, 0, H / 2, 0, 0.765, 0.851, H, steel, 1.746)
    ring(barrel, brass, 0, H, 0, 0.859, 0.757, 0.06, 0.011).rotation.x = -PI / 2
    for (const i of [-1, 1]) box(barrel, iron, 0, 0.309, i * 0.25, 0.459, 0.418, 0.165)
    pin(barrel, 0, 0.39, -0.356, 0.358)
    const bar = connecting(g, brass, L, 0, 0.174, { flat: true })
    return {
      move(t) {
        wheel.rotation.z = t
        const P = xy(0, y, r, t),
          Q = [0, P[1] - sqrt(L * L - P[0] * P[0])]
        face(bar, P, Q)
        barrel.position.y = Q[1] - 0.39
      },
      labels: [tag('曲柄', crank, r, 0, 0.446), tag('空心筒', barrel, -0.751, 0.723, 0.427, -1)],
      metric: '活塞行程 ' + round(2 * r),
    }
  },
  { angle: 24 }
)

function fanCase(g, x, y, R, a, b, z = 0) {
  const c = group(g, x, y, z)
  sector(c, paint, 0, 0, -0.366, R + 0.134, 0.129, a - 0.065, b + 0.065, 0.099)
  sector(c, iron, 0, 0, 0, R + 0.117, R + 0.023, a - 0.065, b + 0.065, 0.621)
  ring(c, dark, 0, 0, -0.359, 0.32, bore, 0.134)
  for (const i of [a, b]) {
    const p = group(c)
    p.rotation.z = i
    sector(p, dark, 0, 0, 0, R + 0.041, 0.417, -0.029, 0.029, 0.641, 0.006)
    bolt(p, R + 0.046, 0, 0.33, 0.069)
  }
  return c
}
function flap(g, x, y, R) {
  const p = group(g, x, y)
  ring(p, orange, 0, 0, 0, 0.227, bore, 0.577)
  box(p, orange, (R + 0.179) / 2, 0, 0, R - 0.211, 0.141, 0.523)
  box(p, brass, R - 0.064, 0, 0, 0.099, 0.227, 0.579, 0.018)
  return p
}
const oscillate = model(
  422,
  '活塞',
  '扇形摆动活塞',
  '交替进气 → 轴往复转动',
  '扇形腔内的隔板就是活塞。两侧轮流进气和排气，活塞和底部的轴一起摆动。',
  '普通活塞沿直线来回走，这里的活塞顶端沿圆弧移动，输出轴直接得到摆动。上方小滑阀随配气节奏切换，转过端点时交换方向。',
  [range('单边摆角', 13, 37, 1, 27, '°'), range('摆叶长度', 2.5, 3.82, 0.01, 3.07)],
  (g, [v, R]) => {
    const h = -1.764,
      y = -1.154,
      a = v * deg,
      top = y + R + 0.299
    bench(g, h, 2.21 * R)
    post(g, 0, y, h, -0.969, 0.664)
    fanCase(g, 0, y, R, PI / 2 - a - 0.254, PI / 2 + a + 0.254)
    box(g, iron, 0, top - 0.134, 0, 1.844, 0.18, 0.606)
    for (const i of [-1, 1]) box(g, black, i * 0.488, top - 0.038, 0, 0.231, 0.019, 0.391)
    const valve = box(g, steel, 0, top + 0.049, 0, 0.989, 0.142, 0.444)
    const stem = rodX(g, brass, 1.162, top + 0.052, 0, 0.062, 1.428)
    const p = flap(g, 0, y, R)
    place(arm(p, steel, 0.663, 0.499, 0.175, 0.14, { bush: false }), [0, 0], -0.823)
    return {
      move(t) {
        p.rotation.z = PI / 2 + a * sin(t)
        valve.position.x = 0.397 * Math.tanh(4 * cos(t))
        stem.position.x = 1.165 + valve.position.x
      },
      labels: [tag('滑阀', valve, 0.32, 0, 0.213), tag('摆叶', p, R * 0.636, 0, 0.261, -1)],
      metric: '输出摆幅 ' + v * 2 + '°',
    }
  }
)

const twin = model(
  423,
  '活塞',
  '双扇缸共曲柄机',
  '两组摆动 → 旋转',
  '两只扇形活塞各有自己的支点，连杆却都接在同一个曲柄销上。两边的极限位置出现在不同角度。',
  '两活塞一上一下，各自在扇形腔内摆动。模型用两组闭环连杆求出活塞转角，连杆和曲柄销在轴向分层装配。原图中跨接两腔的进排气管路从略。',
  [range('曲柄半径', 0.339, 0.621, 0.003, 0.489), range('摆臂长度', 1.413, 1.77, 0.003, 1.68)],
  (g, [r, R]) => {
    const D = 2.179,
      h = -2.533,
      L = 1.789
    bench(g, h, 7.563, 3.56)
    post(g, 0, 0, h, -1.232, 0.788)
    const crank = pulley(g, 0, 0, 0.598, r + 0.188, iron, 0.279, 0)
    pin(crank, r, 0, 0.123, 0.987)
    const rods = [0, 1].map(i => {
      const P = [D * (2 * i - 1), 0],
        z = 1.011 + 0.355 * i
      post(g, ...P, h, -0.994, 0.378)
      const c = fanCase(g, ...P, R + 0.336, 0.211, 1.827)
      c.rotation.z = i * PI
      const paddle = flap(g, ...P, R + 0.336)
      pin(paddle, R, 0, 0.235, z + 0.121)
      return { P, paddle, rod: connecting(g, i ? brass : steel, L, z) }
    })
    return {
      move(t) {
        crank.rotation.z = t
        const Q = xy(0, 0, r, t)
        for (const { P, paddle, rod } of rods) {
          const A = crossing(P, Q, R, L)
          face(paddle, P, A)
          face(rod, A, Q)
        }
      },
      labels: [tag('活塞', rods[0].paddle, R * 0.675, 0, 0.265, -1), tag('共用曲柄销', crank, r, 0, 1.65)],
    }
  }
)

const square = model(
  424,
  '活塞',
  '双向方活塞机构',
  '正交往复 → 圆周运动',
  '外框只能左右走，内活塞只能在框里上下走。两个方向的位移合起来，刚好让销轴沿圆周运动。',
  '从正面观察橙色活塞和银色框架。曲柄销沿横向的投影带着外框平移，沿纵向的投影决定内活塞在框内的位置。两个方向错开四分之一周期。',
  [range('曲柄半径', 0.491, 1.067, 0.003, 0.908), range('活塞宽度', 1.039, 1.933, 0.003, 1.57)],
  (g, [r, w]) => {
    const H = r + 0.852,
      W = w / 2 + 0.286,
      x = W + r + 0.183,
      h = -H - 0.259
    bench(g, h, 2 * x + 1.027, 3.376)
    post(g, 0, 0, h, -1.177, -0.432)
    const crank = arm(g, brass, r, -0.568, 0.227)
    pin(crank, r, 0, 0.095, 1.117)
    for (const i of [-1, 1]) {
      box(g, dark, 0, i * (H + 0.136), 0, 2 * x + 0.334, 0.246, 0.894)
      box(g, iron, i * (x + 0.069), 0, 0, 0.178, 2 * H + 0.039, 0.876)
      for (const j of [-1, 1]) bolt(g, j * x, i * (H + 0.136), 0.451, 0.085)
    }
    const out = group(g)
    for (const i of [-1, 1]) {
      box(out, steel, 0, i * (H - 0.129), 0, 2 * W, 0.221, 0.62)
      box(out, iron, i * (w / 2 + 0.148), 0, 0, 0.25, 2 * H - 0.445, 0.624)
    }
    const inside = group(g)
    const s = path([
      [-w / 2, -0.479],
      [w / 2, -0.479],
      [w / 2, 0.479],
      [-w / 2, 0.479],
    ])
    hole(s, 0, 0, 0.135)
    plate(inside, orange, s, 0, 0, 0, 0.54, 0.012)
    ring(inside, dark, 0, 0, 0.337, 0.271, bore, 0.159)
    return {
      move(t) {
        crank.rotation.z = t
        out.position.x = r * cos(t)
        place(inside, xy(0, 0, r, t))
      },
      labels: [tag('外框', out, -W + 0.159, 0, 0.309, -1), tag('内活塞', inside, 0.329, 0, 0.28)],
      metric: '横向和纵向行程均为 ' + round(2 * r),
    }
  }
)
export default [cock, trunk, oscillate, twin, square]
