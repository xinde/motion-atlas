import {
  PI,
  TAU,
  sin,
  cos,
  asin,
  xy,
  angle,
  place,
  arm,
  bench,
  post,
  pin,
  bore,
  box,
  pulley,
  coil,
  orange,
  steel,
  brass,
  iron,
  dark,
  paint,
  tag,
  model,
  pick,
  range,
} from '../lib/solid.js'
import { crankDisk } from '../lib/linkage.js'
import { cord, routing } from '../lib/bands.js'
import { sheave } from '../lib/hoist.js'

export default model({
  refs: [159, 160],
  cat: '带传动',
  facets: { motion: ['摆动 → 旋转'], purpose: ['动力转换', '动力传递'], scene: ['机床', '手动工具', '木工'] },
  title: '绳索踏板',
  type: '踏板摆动 → 绳轮转动',
  desc: '踩动踏板，绳索经过上方导轮牵动另一侧的曲柄。也可用弹性回位方式让绳轮来回转动。',
  detail:
    '图 159 用定滑轮改变拉力方向。图 160 用上方的弹性件保持张力，绳子绕轴并随踏板收放。拖动相位比较两种结构的回程。',
  english: {
    title: 'Cord treadle',
    summary:
      'A treadle pulls a cord over a pulley to drive a crank. With a spring return, the pulley rocks back and forth.',
    detail:
      'In Fig. 159 a fixed pulley redirects the pull. In Fig. 160 the upper spring keeps the cord taut as the treadle winds and unwinds it around the shaft. Scrub the phase to compare the two return strokes.',
    aliases: { 159: 'Cord-driven treadle', 160: 'Spring return treadle' },
  },
  controls: [pick('连接方式', ['曲柄牵绳', '弹性回位']), range('输入幅度', 0.293, 0.647, 0.003, 0.491)],
  presets: { 160: [1, 0.491] },
  aliases: { 159: '牵绳式踏板', 160: '弹性回位踏板' },
  build(g, [k, a]) {
    const h = -3.092,
      P = [2.39, -1.692],
      A = [-1.819, 0.147],
      D = 2.759,
      x = -0.997,
      y = 1.912,
      r = 0.579
    bench(g, h, 7.053, 3.496)
    post(g, ...P, h, -1.196, 0.816)
    const pedal = arm(g, orange, D + 1.087, 0.463, 0.174, 0.148, {
      holes: [
        [0, 0, bore],
        [D, 0, bore],
      ],
      bush: false,
      flat: true,
    })
    box(pedal, dark, D + 0.854, 0, 0, 0.537, 0.201, 0.76)
    pin(pedal, D, 0, -0.117, 0.571)
    const ribbon = cord(g, brass, 0.035, 196)
    let crank, roll, spring
    if (!k) {
      crank = crankDisk(g, A, a, h, -0.512, 1.554, 1.066, iron)
      post(g, x, y, h, -1.272, 1.238)
      roll = sheave(g, x, y, 0.84, r)
    } else {
      post(g, x, 0, h, -0.919, 1.234)
      roll = pulley(g, x, 0, 0.813, r, steel, 0.598, 5)
      box(g, paint, -2.161, -0.316, 0.13, 0.246, 5.552, 0.343)
      box(g, iron, -1.254, 2.329, 0.44, 2.064, 0.238, 1.021)
      spring = coil(g, brass, [-0.38, 1.003, 0.944], [-0.38, 2.167, 0.944], 0.115, 0.016)
    }
    function path(A0, u) {
      const Q = xy(...P, D, u)
      return [
        [...A0, 0],
        [x, y, -r - 0.044],
        [...Q, 0],
      ]
    }
    const target = routing(path(A, PI), false).L
    return {
      move(t) {
        if (!k) {
          crank.rotation.z = t
          const pt = xy(...A, a, t)
          let l = PI - 0.52,
            b = PI + 0.52
          for (let i = 0; i < 19; i++) {
            const u = (l + b) / 2
            if (routing(path(pt, u), false).L > target) b = u
            else l = u
          }
          const points = path(pt, l)
          const P0 = xy(...pt, 0.126, angle(pt, [x - r, y])),
            Q0 = xy(...points[2].slice(0, 2), 0.122, PI / 2)
          ribbon.wrap(
            [
              [...P0, 0],
              [x, y, -r],
              [...Q0, 0],
            ],
            0.84
          )
          place(pedal, P, l)
          roll.rotation.z = (-D * (l - PI)) / r
        } else {
          const u = asin((a * sin(t)) / D),
            q = xy(...P, D, PI + u),
            R = r + 0.046
          place(pedal, P, PI + u)
          const Y = 1.166 - a * sin(t)
          roll.rotation.z = (-a * sin(t)) / R
          ribbon.setPath(f =>
            f < 0.25
              ? [q[0] + (x + R - q[0]) * 4 * f, (q[1] + 0.119) * (1 - 4 * f), 0.693]
              : f > 0.75
                ? [x + R, (f - 0.75) * 4 * Y, 0.941]
                : [x + R * cos((f - 0.25) * TAU * 2), R * sin((f - 0.25) * TAU * 2), 0.693 + (f - 0.25) * 0.496]
          )
          spring.join([x + R, Y + 0.044, 0.946], [x + R, 2.187, 0.946])
        }
      },
      labels: [tag('绳轮', roll, 0, 0, 0.397, -1), tag('踏板', pedal, D + 0.627, 0, 0.26, 1, 1)],
    }
  },
})
