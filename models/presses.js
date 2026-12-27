import {
  PI,
  sin,
  cos,
  sqrt,
  min,
  xy,
  face,
  place,
  round,
  deg,
  group,
  bench,
  post,
  pin,
  arm,
  bore,
  box,
  ball,
  ring,
  disc,
  rodY,
  strut,
  guide,
  steel,
  dark,
  brass,
  iron,
  orange,
  bright,
  paint,
  model,
  range,
  pick,
  tag,
} from '../lib/solid.js'
import { gear, annulus, meshAngle } from '../lib/gears.js'
import { gearbox } from '../lib/bevel.js'
import { connecting, Yguide } from '../lib/linkage.js'

const jaws = model(
  120,
  '夹持',
  '内外齿夹钳',
  '转动输入 → 双向夹紧',
  '两只小齿轮同轴转动。一只驱动外齿，另一只驱动内齿，使两片钳口同时向内或向外摆动。',
  '切到侧面比较两只小齿轮所处的平面。选用不同齿数，使两条传动路线的速比大小相等而方向相反。为看清啮合，模型保留了完整齿圈。',
  [range('输入摆角', 27, 105, 1, 72, '°'), range('钳臂长度', 1.758, 2.687, 0.001, 2.318)],
  (g, [a, L]) => {
    const D = 1.436,
      h = -2.741,
      y = -0.178,
      n = 12,
      N = 48
    bench(g, h, 5.621, 4.31)
    post(g, 0, y, h, -1.726, 1.448)
    post(g, 0, y - D, h, -1.169, 0.788)
    const big = gear(g, 0, y, -0.69, N, (2 * D) / (N + n), steel)
    const outside = gear(g, 0, y - D, -0.69, n, (2 * D) / (N + n), orange)
    const rim = annulus(g, 0, y, 0.231, N, (2 * D) / (N - n), dark)
    const inside = gear(g, 0, y - D, 0.231, n, (2 * D) / (N - n), orange)
    ring(g, bright, 0, y - D, -0.204, 0.171, bore, 0.466)
    ring(big, steel, 0, 0, 0.906, 0.162, bore, 1.86)
    const bracket = arm(rim, iron, 2.026, 0.393, 0.303, 0.167, {
      holes: [[0, 0, 0.184]],
      bush: false,
      flat: true,
    })
    bracket.rotation.z = 0
    ring(rim, iron, 0, 0, 0.546, 0.27, 0.18, 0.261)
    box(rim, dark, 2.042, 0, 0.239, 0.157, 0.243, 0.236)
    const pair = [-1, 1].map((sign, i) => {
      const z = i ? 0.947 : 1.237
      const root = group(g, 0, y, z)
      arm(root, i ? iron : steel, L, 0, 0.249, 0.151, {
        bush: false,
        holes: [
          [0, 0, i ? 0.18 : bore],
          [L, 0, bore],
        ],
      })
      box(root, brass, L, 0.189 * sign, 0, 0.381, 0.477, 0.296)
      pin(root, L, 0, -0.094, 0.102)
      return root
    })
    return {
      move(t) {
        const f = (1 - cos(t)) * 0.5 * a * deg
        outside.rotation.z = inside.rotation.z = f
        big.rotation.z = PI / N - (f * n) / N
        rim.rotation.z = PI / N + (f * n) / N
        pair[0].rotation.z = PI / 2 + 0.786 - (f * n) / N
        pair[1].rotation.z = PI / 2 - 0.786 + (f * n) / N
      },
      labels: [tag('左钳臂', pair[0], L, 0, 0.145, -1), tag('同轴小轮', inside, 0, 0, 0.634, 1, 1)],
      metric: '单侧摆角 ' + round((a * n) / N) + '°',
    }
  }
)

const screwless = model(
  132,
  '夹持',
  '斜杆转盘压机',
  '短程回转 → 轴向压紧',
  '两根斜杆夹在圆盘之间。转动上盘，斜杆逐渐立起，把下盘向下推。',
  '两杆等长，下盘的导向件阻止它跟转。接近直立时，上盘继续旋转较大角度，下盘也只再移动一点。观察接近终点时的位移变化。',
  [range('最大偏转', 46, 113, 1, 92, '°'), range('铰点半径', 0.627, 1.162, 0.005, 0.952)],
  (g, [a, r]) => {
    const L = 2.529,
      y = 1.391,
      h = -2.273
    bench(g, h, 5.639, 3.726)
    const upper = gearbox(g, 0, y),
      top = group(upper),
      bottom = gearbox(g)
    disc(top, orange, 0, 0, 0.226, 1.42, 0.322)
    rodY(top, orange, 0, 1.302, 0.251, 0.098, 0.731)
    ball(top, dark, 0, 1.642, 0.251, 0.143)
    disc(bottom, steel, 0, 0, -0.239, 1.45, 0.301)
    disc(bottom, dark, 0, 0, -0.543, 0.818, 0.339)
    for (const i of [-1, 1]) {
      rodY(g, bright, i * 1.942, 0.119, 0, 0.112, 4.782)
      ring(bottom, iron, i * 1.942, 0, -0.276, 0.246, 0.132, 0.517).rotation.x = 0
      box(bottom, dark, i * 1.516, 0, -0.273, 0.612, 0.34, 0.209)
      if (i > 0) disc(top, iron, 0, 0, 0.51, 0.262, 0.246)
      ball(top, i > 0 ? steel : brass, i * r, 0, -0.056, 0.183)
      ball(bottom, iron, i * r, 0, 0.062, 0.183)
    }
    box(g, paint, 0, 2.276, 0, 4.576, 0.495, 0.758)
    box(g, iron, 0, -2.131, 0, 2.792, 0.281, 1.716)
    const links = [1, -1].map(i => strut(g, i === 1 ? iron : brass, [0, 0, 0], [0, 1, 0], 0.077))
    const separation = u => sqrt(L * L - 4 * r * r * sin(u / 2) ** 2)
    return {
      move(t) {
        const u = (a * deg * (1 + cos(t))) / 2 + 0.035
        top.rotation.z = u
        bottom.position.y = y - separation(u) - 0.118
        for (let j = 0; j < 2; j++) {
          const X = j ? -r : r
          const ax = X * cos(u),
            az = -X * sin(u),
            d = 0.185 / L,
            H = separation(u)
          links[j].join(
            [ax + (X - ax) * d, y - 0.056 - d * H, az * (1 - d)],
            [X + (ax - X) * d, bottom.position.y + 0.062 + d * H, az * d]
          )
        }
      },
      labels: [tag('回转盘', top, 0, 1, 0.408, -1), tag('压盘', bottom, 1, 0, -0.118, 1, 1)],
      metric: '压紧行程 ' + round(L - separation(a * deg)),
    }
  }
)

const sectorPress = model(
  133,
  '夹持',
  '扇齿压机',
  '手柄转动 → 压板升降',
  '手柄带动小齿轮，啮合的扇齿轮通过偏心铰点推动压板。',
  '调节铰点到扇齿轮轴心的距离，观察同样的手柄转角下压板移动多少。这里把框架一侧敞开，便于查看连杆。',
  [range('偏心距', 0.467, 0.998, 0.003, 0.737), range('手柄摆角', 75, 155, 1, 126, '°')],
  (g, [r, a]) => {
    const m = 0.101,
      n = 14,
      N = 30,
      D = (m * (n + N)) / 2,
      P = [-0.447, -1.049],
      U = xy(...P, D, 0.34),
      h = -2.996
    bench(g, h, 6.338, 3.57)
    for (const v of [P, U]) post(g, ...v, h, -0.855, 0.682)
    const gearOut = gear(g, ...P, 0, N, m, iron, { window: 0, cut: i => min(i, N - i) < 7 })
    const input = gear(g, ...U, 0, n, m, orange, { window: 0 })
    const handle = connecting(input, steel, 0.884, 0.421, 0.161)
    pin(handle, 0.884, 0, -0.12, 0.839)
    pin(gearOut, r, 0, 0.188, 1.006)
    const rod = connecting(g, steel, 3.227, 0.883)
    const plate = group(g)
    box(plate, orange, 0, 0, 0.274, 2.74, 0.382, 0.787)
    pin(plate, 0, 0, 0.659, 1.009)
    for (const i of [-1, 1]) {
      const x = P[0] + i * 1.373
      rodY(g, bright, x, 0.042, 1.621, 0.102, 6.07)
      const q = ring(plate, iron, i * 1.373, 0, 1.621, 0.209, bore, 0.456, 0.012)
      q.rotation.x = PI / 2
      box(plate, iron, i * 1.251, 0, 1.036, 0.173, 0.194, 0.884)
    }
    return {
      move(t) {
        const u = (a * deg * sin(t) * n) / N
        gearOut.rotation.z = u
        input.rotation.z = meshAngle(u, N, n, 0.34)
        const p = xy(...P, r, u),
          q = [P[0], p[1] + sqrt(3.227 ** 2 - (p[0] - P[0]) ** 2)]
        face(rod, p, q)
        place(plate, q)
      },
      labels: [tag('扇齿轮', gearOut, 0.757, 0.273, 0.213, -1), tag('手柄', handle, 0.89, 0, 0.757)],
    }
  }
)

const knee = model(
  [140, 164],
  '连杆',
  '肘节增力机构',
  '角位移 → 压杆推移',
  '两根短杆像膝盖一样弯曲。将它们推向共线，压杆接近行程末端时移动得越来越慢。',
  '肘节越接近伸直，相同的横向位移换来的轴向位移越小。图 140 从侧面推肘部，图 164 用手柄直接摆动上连杆。这里只展示位移关系，避开完全共线的奇异位置。',
  [
    range('短杆长度', 1.169, 1.619, 0.005, 1.389),
    range('最小折角', 4, 29, 1, 8, '°'),
    pick('输入方式', ['侧推', '手柄']),
  ],
  (g, [L, a, k]) => {
    const A = [-0.656, 1.949],
      Y = A[1] - 2 * L * cos(a * deg),
      h = Y - 2.235
    bench(g, h, 6.046, 3.548)
    post(g, ...A, h, -0.878, 0.618)
    const top = connecting(g, orange, L, 0, 0.203),
      bottom = connecting(g, steel, L, 0.298, 0.189)
    pin(top, L, 0, -0.132, 0.851)
    if (k) {
      const lever = arm(top, iron, 2.281, 0.436, 0.162, 0.142, { bush: false })
      lever.rotation.z = PI / 2
      disc(lever, orange, 2.281, 0, 0.036, 0.19, 0.386)
    }
    const bar = connecting(g, iron, 2.491, 0.745)
    const runner = group(g)
    if (k) {
      g.remove(bar)
      g.remove(runner)
    } else {
      pin(runner, 0, 0, 0.512, 0.883)
      box(runner, orange, 1.051, 0, 0.417, 2.379, 0.181, 0.184)
      guide(g, 2.284, 1.004, 0.417, 0.367, 0.233, 0.234)
      box(g, dark, 2.284, (h + 0.807) / 2, 0.417, 0.296, 0.807 - h, 0.461)
    }
    const punch = group(g)
    rodY(punch, bright, 0, -1.012, 0.704, 0.112, 2.085)
    rodY(punch, dark, 0, -2.058, 0.704, 0.231, 0.112)
    disc(punch, iron, 0, 0, 0.67, 0.221, 0.305)
    pin(punch, 0, 0, 0.151, 0.526, 0.105, -1)
    Yguide(g, A[0], Y - 0.572, h, 0.704, -1)
    return {
      move(t) {
        const u = (a + (49 - a) * (1 + cos(t)) * 0.5) * deg
        const P = xy(...A, L, -PI / 2 - u),
          B = [A[0], A[1] - 2 * L * cos(u)]
        face(top, A, P)
        face(bottom, P, B)
        place(punch, B)
        if (!k) {
          const Q = [P[0] + sqrt(2.491 ** 2 - (1.004 - P[1]) ** 2), 1.004]
          face(bar, P, Q)
          place(runner, Q)
        }
      },
      labels: [tag('肘节', top, L, 0, 0.932, -1), tag('冲杆', punch, 0, -0.773, 0.823, 1, 1)],
      metric: '行程 ' + round(2 * L * (cos(a * deg) - cos(49 * deg))),
    }
  },
  { aliases: { 140: '侧推肘节冲压机', 164: '手柄肘节压机' }, presets: { 164: [1.389, 8, 1] } }
)
export default [jaws, screwless, sectorPress, knee]
