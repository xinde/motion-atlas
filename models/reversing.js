import {
  PI,
  TAU,
  deg,
  sin,
  cos,
  asin,
  acos,
  mod,
  round,
  tag,
  range,
  pick,
  model,
  group,
  bench,
  post,
  pin,
  pulley,
  arm,
  rodX,
  slotted,
  place,
  ring,
  disc,
  box,
  turned,
  sector,
  steel,
  orange,
  dark,
  bright,
  brass,
  iron,
  bore,
  belt,
} from '../lib/solid.js'
import { gear, annulus, meshAngle } from '../lib/gears.js'
import { band, cord } from '../lib/bands.js'
import { lateral } from '../lib/bevel.js'

const faceWheel = model(
  [54, 371],
  '齿轮',
  '双面换向星轮',
  '连续旋转 → 往复旋转',
  '横轴小齿轮在轮盘两侧交替啮合。到达开口处，它绕过末端销齿，从正面转到背面。',
  '切换俯视图观察小轮的滑移方向。正面与背面的切向运动相反，所以小齿轮不必反转，大轮仍能往返。本例将轮缘两面共用的牙齿表示成径向销列，一周期展示一次完整往复。',
  [range('工作齿距', 17, 28, 1, 24, ' 齿'), pick('轮缘结构', ['封边', '开口'])],
  (g, [N, k]) => {
    const R = 1.965,
      n = 10,
      M = 38,
      m = (2 * R) / M,
      r = (n * m) / 2,
      x = -0.619,
      h = -2.765
    bench(g, h, 7.046, 3.661)
    post(g, x, 0, h, -0.91, 0.253)
    const w = pulley(g, x, 0, 0, R - 0.351, iron, 0.323, 5)
    const A = (N * TAU) / M,
      L = (N * TAU) / n,
      S = 2 * L + TAU
    for (let j = 0; j <= N; j++) {
      const p = group(w)
      p.rotation.z = (-j * TAU) / M
      rodX(p, k ? bright : brass, R - 0.022, 0, 0, m * 0.334, 0.703)
    }
    if (!k) sector(w, dark, 0, 0, 0, R + 0.47, R + 0.284, -A - 0.024, 0.024, 0.174)
    const ax = lateral(g),
      seat = group(ax, 0, 0, x + R)
    const wheel = gear(seat, 0, 0, 0, n, m, orange, { d: 0.318, width: 0.168, add: 0.788, detail: false })
    pin(seat, 0, 0, -0.185, 1.458, 0.087)
    const bracket = slotted(
      ax,
      iron,
      2 * r + 0.342,
      x + R + 1.023,
      0.208,
      0.21,
      0.116,
      2 * r + 0.226,
      0.102,
      []
    )
    place(bracket, [-r - 0.171, 0])
    box(g, dark, x + R + 1.023, h / 2 - 0.075, 0, 0.247, -h - 0.149, 1.427)
    return {
      move(t) {
        const f = (mod(t) * S) / TAU
        let a, z
        if (f < L) {
          a = (f * n) / M
          z = r
        } else if (f < L + PI) {
          a = A + asin((r * sin(f - L)) / R)
          z = r * cos(f - L)
        } else if (f < 2 * L + PI) {
          a = A - ((f - L - PI) * n) / M
          z = -r
        } else {
          a = asin((r * sin(f - S)) / R)
          z = r * cos(f - S)
        }
        w.rotation.z = a
        seat.position.x = -z
        wheel.rotation.z = PI / n + (t * S) / TAU
      },
      labels: [tag('星轮', w, 0, 0, 0.34, -1), tag('滑移轴', seat, 0, 0, 1.227)],
      metric: '齿段圆心角 ' + round(A / deg) + '°',
    }
  },
  { aliases: { 54: '换向星轮', 371: '开口双面换向轮' }, presets: { 371: [28, 1] } }
)

const epi = model(
  [55, 57],
  '轮系',
  '同心双轮差动',
  '内外啮合 → 反向旋转',
  '中间小轮同时啮合内外两轮。固定小轮轴，两只同心轮会反向转动。加上两条带，小轮还会公转。',
  '图 55 固定中间轴。图 57 用开口带拖动外齿圈，用交叉带反向驱动中心轮。齿圈和中心轮的转速共同决定中间轴的公转速度。切换俯视图可以分清两条带各自的位置。',
  [pick('驱动方式', ['定轴小轮', '双带差动']), range('中心轮齿数', 16, 30, 2, 22, ' 齿')],
  (g, [dual, n]) => {
    const p = 14,
      N = n + 2 * p,
      m = (dual ? 3.48 : 4.058) / N,
      r = (m * N) / 2,
      d = (m * (p + n)) / 2,
      y = dual ? -0.963 : 0,
      h = y - r - 0.554,
      H = 2.016 - y
    bench(g, h, 5.362, 4.054)
    post(g, 0, y, h, -1.471, 1.433)
    const hub = group(g, 0, y)
    const rim = annulus(hub, 0, 0, 0, N, m)
    const sun = gear(hub, 0, 0, 0, n, m, dual ? orange : steel)
    const carrier = group(hub)
    const planet = gear(carrier, d, 0, 0, p, m, dual ? bright : orange)
    arm(carrier, brass, d, -0.441, 0.178, 0.176, { bush: false, flat: true })
    pin(carrier, d, 0, -0.536, 0.307)
    ring(rim, dark, 0, 0, -0.439, r + 0.259, r + 0.085, 0.465, 0.012)
    pulley(rim, 0, 0, -0.736, r + 0.206, iron, 0.19, 6, bore, false)
    const R = r + 0.259,
      u = 0.621
    let main
    if (dual) {
      const input = group(hub, 0, H, 0)
      post(g, 0, H + y, h, -1.482, 1.453)
      main = pulley(input, 0, 0, -0.34, 0.493, orange, 0.477, 0)
      pulley(sun, 0, 0, 0.895, u, iron, 0.497, 4)
      ring(sun, iron, 0, 0, 0.448, 0.151, bore, 0.516, 0.009)
      ring(main, brass, 0, 0, 0.626, 0.155, bore, 1.149, 0.008)
      pulley(main, 0, 0, 1.235, 0.417, orange, 0.432, 3)
      band(
        hub,
        [
          [0, 0, R],
          [0, H, 0.493],
        ],
        -0.34,
        0.226
      )
      band(
        hub,
        [
          [0, 0, u],
          [0, H, -0.417],
        ],
        0.895,
        0.177,
        0.049,
        (i, t) => (i ? 1 : -1) * 0.187 * sin(t * PI) ** 2
      )
    }
    return {
      move(t) {
        const s = dual ? (-t * 0.417) / u : (-t * p) / n,
          b = dual ? (t * 0.493) / R : (t * p) / N,
          c = (n * s + N * b) / (N + n)
        sun.rotation.z = s
        rim.rotation.z = b
        carrier.rotation.z = c
        planet.rotation.z = meshAngle(s - c, n, p)
        if (main) main.rotation.z = t
      },
      labels: [tag('中间轮', planet, 0, 0, 0.383), tag('内齿圈', rim, -r - 0.127, 0, 0.199, -1)],
      metric: '内齿圈 ' + N + ' 齿 · 中间轮 ' + p + ' 齿',
    }
  },
  { presets: { 57: [1, 22] }, aliases: { 55: '同心内外齿轮', 57: '双带行星轮系' } }
)

const fusee = model(
  46,
  '钟表',
  '芝麻链均力器',
  '发条释能 → 变力臂传动',
  '链条在发条盒和锥形塔轮之间转移。发条松弛时，拉力作用在塔轮更大的半径上。',
  '从上方看链条沿着塔轮逐层换位。较小的拉力借助较大的力臂，补偿部分输出转矩的下降。模型用连续锥面代替阶梯轮槽，往返展示放链和收链两个过程。',
  [range('塔轮锥度', 0.25, 0.59, 0.01, 0.44), range('卷绕圈数', 3, 6, 1, 4, ' 圈')],
  (g, [delta, n]) => {
    const x = 2.041,
      R = 1.053,
      h = -2.026,
      z0 = -1.348,
      w = 2.553
    bench(g, h, 7.942, 3.904)
    const drum = group(g, -x),
      cone = group(g, x)
    drum.rotation.x = cone.rotation.x = -PI / 2
    const a = group(drum),
      b = group(cone)
    for (const p of [drum, cone]) {
      pin(p, 0, 0, h, 1.781)
      ring(p, dark, 0, 0, -1.79, 0.367, 0.121, 0.46)
    }
    const base = R - delta
    turned(a, steel, 0, 0, 0, [
      [z0 - 0.086, R - 0.046],
      [z0 + w + 0.084, R - 0.046],
    ])
    turned(b, orange, 0, 0, 0, [
      [z0 - 0.084, R - 0.046 + (delta * 0.084) / w],
      [z0 + w + 0.084, base - 0.046 - (delta * 0.084) / w],
    ])
    for (const [o, r] of [
      [a, R],
      [b, base],
    ]) {
      ring(o, iron, 0, 0, z0 + w + 0.155, r + 0.053, bore, 0.141)
      disc(o, brass, 0.372, 0, z0 + w + 0.243, 0.074, 0.031)
      ring(o, dark, 0, 0, z0 - 0.136, R + 0.064, bore, 0.101)
    }
    const chain = cord(g, belt, 0.038, 496)
    return {
      move(t) {
        const f = 0.5 - 0.49 * cos(t),
          z = z0 + w * f,
          r = R - delta * f
        const phi = acos((R - r) / (2 * x)),
          F = TAU * n * (f - (delta * f * f) / (2 * R)),
          G = TAU * n * (1 - f)
        a.rotation.z = phi + F
        b.rotation.z = phi - G
        chain.setPath(u => {
          const l = u * (F + G + 3.8)
          if (l < F) {
            const v = (F - l) / F,
              q = phi + F - l
            return [-x + R * cos(q), z - w * f * v, -R * sin(q)]
          }
          if (l < F + 3.8) {
            const v = (l - F) / 3.8,
              rho = R * (1 - v) + r * v
            return [x * (2 * v - 1) + rho * cos(phi), z, -rho * sin(phi)]
          }
          const e = l - F - 3.8,
            q = phi - e,
            rho = r - (delta * (1 - f) * e) / G
          return [x + rho * cos(q), z + (w * (1 - f) * e) / G, -rho * sin(q)]
        })
      },
      labels: [tag('发条盒', a, 0, 0, 1.493, -1), tag('塔轮', b, 0, 0, 1.473)],
      metric: '力臂范围 ' + round(base) + ' ~ ' + round(R),
    }
  },
  { keywords: '均力圆锥轮 宝塔轮 怀表' }
)
export default [faceWheel, epi, fusee]
