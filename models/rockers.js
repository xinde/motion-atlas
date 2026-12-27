import {
  PI,
  TAU,
  cos,
  sin,
  atan2,
  mod,
  sqrt,
  hypot,
  deg,
  xy,
  angle,
  crossing,
  face,
  place,
  group,
  arm,
  box,
  pin,
  bore,
  ring,
  pulley,
  range,
  pick,
  model,
  bench,
  post,
  tag,
  orange,
  brass,
  iron,
  steel,
  dark,
} from '../lib/solid.js'
import { connecting, crankDisk } from '../lib/linkage.js'
import { gear, meshAngle } from '../lib/gears.js'
import { groovedDisk } from '../lib/cam.js'
import { centerline, lobed } from '../lib/pitch.js'
import { band } from '../lib/bands.js'

const beam = model(
  145,
  '连杆',
  '移动支点摇梁',
  '曲柄旋转 ⇄ 摇梁摆动',
  '连杆的一端在曲柄上，另一端装在可水平移动的支座上。中间铰点带动上方摇梁。',
  '从右侧看，上下两根杆件的支点有不同的自由度。底部的支点会随曲柄左右移动，上方的支点固定在机架上。连杆把中间点的弧形轨迹传给摇梁。',
  [range('曲柄半径', 0.466, 1.029, 0.001, 0.829), range('中铰位置', 41, 67, 1, 53, '%')],
  (g, [r, f]) => {
    const A = [-1.939, -0.19],
      B = [2.017, 2.306],
      L = 3.217,
      h = -2.078
    bench(g, h, 8.172, 4.114)
    const wheel = crankDisk(g, A, r, h, -0.272, 0.942, r + 0.432, iron)
    const lower = arm(g, orange, L, 0.446, 0.183, 0.14, {
      bush: false,
      flat: true,
      holes: [
        [0, 0, bore],
        [(L * f) / 100, 0, bore],
        [L, 0, bore],
      ],
    })
    const lever = connecting(g, steel, 2.14, 0.387)
    const link = connecting(g, iron, 2.678, 0.925)
    post(g, ...B, h, -1.316, 0.61)
    pin(lower, (L * f) / 100, 0, -0.115, 0.614)
    pin(lever, 2.14, 0, -0.106, 0.677)
    const carriage = group(g)
    pin(carriage, 0, 0, 0.321, 1.424)
    box(carriage, dark, 0, -0.613, 1.596, 0.38, 1.554, 0.321)
    box(carriage, orange, 0, -1.337, 1.596, 0.9, 0.179, 0.393)
    box(g, iron, A[0] + L, -1.849, 1.596, 3.346, 0.452, 0.629)
    return {
      move(t) {
        const P = xy(...A, r, t),
          Q = [P[0] + sqrt(L ** 2 - (r * sin(t)) ** 2), A[1]]
        const U = xy(...P, (L * f) / 100, angle(P, Q)),
          V = crossing(U, B, 2.678, 2.14)
        wheel.rotation.z = t
        place(carriage, Q)
        face(lower, P, Q)
        face(link, U, V)
        face(lever, B, V)
      },
      labels: [tag('摇梁', lever, 1.076, 0, 0.11, -1), tag('移动支点', carriage, 0, 0, 1.491, 1, 1)],
    }
  },
  { angle: 81 }
)

const groove = model(
  148,
  '齿轮',
  '齿轮槽盘摇柄',
  '齿轮回转 → 摇柄摆动',
  '小齿轮带动大盘，曲槽牵引摇柄端部的滚子。摇柄在有限的角度内来回运动。',
  '从正面观察，摇柄末端既要绕右边的固定轴画圆弧，又不能离开随大轮转动的槽。本例由预设摆角反求槽形，两只轮保持固定齿数比。',
  [range('输入轮齿数', 12, 22, 1, 16, ' 齿'), range('摆动半角', 4, 11, 1, 8, '°')],
  (g, [n, a]) => {
    const N = 40,
      m = 0.087,
      D = ((n + N) * m) / 2,
      h = -2.244,
      X = 0.12,
      P = [2.399, 0],
      L = 2.086
    bench(g, h, 8.893, 3.764)
    post(g, X, 0, h, -0.812, 0.711)
    post(g, X - D, 0, h, -0.812, 0.36)
    post(g, ...P, h, -0.823, 1.252)
    const big = gear(g, X, 0, 0, N, m, iron, { window: 0, detail: false })
    const small = gear(g, X - D, 0, 0, n, m, orange)
    const motion = t => PI - 0.455 + a * deg * sin(2 * t)
    const path = Array.from({ length: 324 }, (_, j) => {
      const t = (j * TAU) / 324,
        Q = xy(...P, L, motion(-t))
      return xy(0, 0, hypot(Q[0] - X, Q[1]), atan2(Q[1], Q[0] - X) + t)
    })
    const plate = groovedDisk(big, 0, 0, 0.523, 1.593, path, 0.099, 0.239)
    const arm = connecting(g, steel, L, 1.049)
    pin(arm, L, 0, -0.632, 0.104, 0.083)
    return {
      move(t) {
        small.rotation.z = t
        const u = meshAngle(t, n, N)
        big.rotation.z = u
        place(arm, P, motion(u))
      },
      labels: [tag('摇柄', arm, L * 0.47, 0, 0.081), tag('槽盘', plate, -1, 0, 0.164, -1)],
    }
  }
)

const odd = model(
  [196, 201, 221, 222],
  '齿轮',
  '非圆轮摆架',
  '旋转运动 → 变速摇摆',
  '非圆轮在转动中改变啮合半径，迫使装在摇架上的轴朝两个方向移动。',
  '图 196 由摇架承载非圆齿轮，图 201 改为承载小齿轮并通过带轮传递转动。图 221、222 再通过一对齿轮从摇架轴端输出，分别采用椭圆轮廓和偏心圆轮。两个圆心的距离随节线变化，摇架端点同时满足连杆定长和啮合切向条件。模型用平滑的非圆轮廓近似图示。',
  [pick('摇架载轮', ['非圆轮', '带轮小齿轮', '椭圆轮系', '偏置轮系']), range('节线变化', 8, 24, 1, 16, '%')],
  (g, [k, e]) => {
    const n = 14,
      N = 32,
      line = centerline(a =>
        k === 2
          ? 1.19 * (1 - e * 0.008 * cos(2 * a))
          : k === 3
            ? 1.179
            : 1.251 * (1 + e * 0.01 * cos(a) + 0.091 * sin(2 * a))
      )
    const m = line.L / (PI * N),
      r = (m * n) / 2,
      B = [1.716, 0.324],
      C = [-1.135, -1.589],
      L = 2.889,
      h = -3.376
    bench(g, h, 6.674, 4.36)
    post(g, ...B, h, -1.758, 1.453)
    post(g, ...C, h, -1.678, k === 3 ? -0.442 : 0.373, 0.104, 0.31, 0.36, k === 3 ? 0 : 1)
    const big = lobed(g, ...C, 0, line, N, iron),
      small = gear(g, ...C, 0, n, m, orange, { add: 0.692, width: 0.177, window: 0 })
    const lever = connecting(g, steel, L, 0.569, 0.214)
    pin(lever, L, 0, k > 1 ? -1.87 : -0.84, 0.894)
    const swing = group(g, ...B, 0.986)
    let output
    if (k > 1) {
      const Z = 32,
        mm = (2 * L) / (Z + n)
      output = gear(g, ...B, -1.096, Z, mm, brass)
      gear(small, 0, 0, -1.096, n, mm, orange)
      ring(small, iron, 0, 0, -0.573, 0.163, bore, 0.764, 0.011)
      ring(output, iron, 0, 0, 0.673, 0.213, bore, 1.021, 0.01)
      if (k === 3) {
        // An off-centre rotating plate carries the otherwise round gear.
        const mount = pulley(g, ...C, -0.515, 0.597, steel, 0.191, 0, 0.116, false)
        mount.name = 'offset'
        ring(big, brass, 0, 0, -0.309, 0.154, bore, 0.226, 0.009)
      }
    } else if (k) {
      pulley(swing, 0, 0, 0, 0.78, iron, 0.292)
      pulley(swing, L, 0, 0, 0.384, brass, 0.32, 0)
      band(
        swing,
        [
          [0, 0, 0.78],
          [L, 0, 0.384],
        ],
        0,
        0.151
      )
    }
    return {
      move(t) {
        const a = t,
          q = line.at(a),
          v = xy(q.x, q.y, r, q.normal)
        if (k === 3) v[0] += e * 0.013
        const J = crossing(B, C, L, hypot(...v), -1)
        const U = k ? C : J,
          V = k ? J : C
        // Preserve turns across atan2's branch cut. A lost turn propagates
        // through the secondary belt and would jump the output wheel.
        const theta = angle(U, V) - a - atan2(v[1] * cos(a) - v[0] * sin(a), v[0] * cos(a) + v[1] * sin(a))
        place(big, k === 3 ? xy(...U, e * 0.013, theta) : U, theta)
        place(small, V, theta + q.normal + PI - PI / n + line.length(a) / r)
        if (k === 3) g.getObjectByName('offset').rotation.z = theta
        place(lever, B, mod(angle(B, J)))
        if (k > 1) output.rotation.z = meshAngle(small.rotation.z, n, 32, angle(J, B))
        else if (k) {
          const aux = small.rotation.z - lever.rotation.z
          swing.rotation.z = lever.rotation.z
          swing.children[0].rotation.z = (aux * 0.384) / 0.78
          swing.children[1].rotation.z = aux
        }
      },
      labels: [tag('非圆轮', big, 0, 0, 0.322, -1), tag('摇架', lever, L * 0.443, 0, 0.119)],
    }
  },
  {
    aliases: {
      196: '非圆轮浮动摇架',
      201: '带轮摇架传动',
      221: '椭圆轮与浮动中间轮',
      222: '偏置轮与浮动中间轮',
    },
    presets: { 201: [1, 16], 221: [2, 19], 222: [3, 16] },
  }
)
export default [beam, groove, odd]
