import {
  PI,
  cos,
  sin,
  atan2,
  mod,
  hypot,
  xy,
  angle,
  crossing,
  place,
  group,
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
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { gear, meshAngle } from '../lib/gears.js'
import { centerline, lobed } from '../lib/pitch.js'
import { band } from '../lib/bands.js'

export default model({
  refs: [196, 201, 221, 222],
  cat: '齿轮',
  facets: { motion: ['旋转 → 摆动'], purpose: ['往复驱动', '变速'], scene: ['自动化', '机床'] },
  title: '非圆轮摆架',
  type: '旋转运动 → 变速摇摆',
  desc: '非圆轮在转动中改变啮合半径，迫使装在摇架上的轴朝两个方向移动。',
  detail:
    '图 196 由摇架承载非圆齿轮，图 201 改为承载小齿轮并通过带轮传递转动。图 221、222 再通过一对齿轮从摇架轴端输出，分别采用椭圆轮廓和偏心圆轮。两个圆心的距离随节线变化，摇架端点同时满足连杆定长和啮合切向条件。模型用平滑的非圆轮廓近似图示。',
  english: {
    title: 'Noncircular gear rocker',
    summary:
      'As the noncircular wheel turns, its changing contact radius swings a shaft back and forth on a rocking frame.',
    detail:
      'The frame carries the noncircular gear in Fig. 196 and a pinion with a belt drive in Fig. 201. Figs. 221 and 222 add output gears at the pivot and use elliptical and eccentric circular profiles, respectively. The model uses smooth approximations to the drawings. As the fixed-length arm swings, the center distance varies and the pitch curves stay tangent.',
    aliases: {
      196: 'Floating gear rocker',
      201: 'Belt-driven rocker',
      221: 'Elliptical gear and idler',
      222: 'Offset gear and idler',
    },
  },
  controls: [
    pick('摇架载轮', ['非圆轮', '带轮小齿轮', '椭圆轮系', '偏置轮系']),
    range('节线变化', 8, 24, 1, 16, '%'),
  ],
  aliases: {
    196: '非圆轮浮动摇架',
    201: '带轮摇架传动',
    221: '椭圆轮与浮动中间轮',
    222: '偏置轮与浮动中间轮',
  },
  presets: { 201: [1, 16], 221: [2, 19], 222: [3, 16] },
  build(g, [k, e]) {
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
})
