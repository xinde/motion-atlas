import {
  T,
  PI,
  TAU,
  sin,
  cos,
  hypot,
  atan2,
  mod,
  xy,
  group,
  model,
  range,
  pick,
  round,
  bench,
  post,
  sector,
  slotted,
  bore,
  pin,
  place,
  capsule,
  hole,
  plate,
  box,
  guide,
  ring,
  disc,
  steel,
  orange,
  iron,
  dark,
  brass,
  bright,
  paint,
  tag,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'
function rollerDrive(g, n, m, x = 0, y = 0) {
  const p = group(g, x, y, 0)
  const wheel = gear(p, 0, 0, 0, n, m, orange, { d: 0.32, add: 0.883, width: 0.18, window: 0 })
  pin(p, 0, 0, -0.443, 0.715, 0.086)
  return { p, wheel }
}
function stud(g, x, y, m, z = -0.376) {
  disc(g, brass, x, y, z + 0.281, m * 0.361, 0.563, 18)
  disc(g, dark, x, y, z + 0.57, m * 0.269, 0.017, 14)
}

const mangle = model(
  [36, 192, 193, 194],
  '齿轮',
  '内外换向销轮',
  '连续旋转 → 往复转动',
  '小齿轮沿一圈未闭合的销齿传动，越过末端的销轴，便从外啮合切换到内啮合。',
  '图 192 把整列销齿偏置，193 在内外两侧安排齿段，194 共用一列齿。本例统一用销列示意换边。小齿轮的轴只允许沿竖槽移动。从正面观察它在两端如何绕着最后一根销换边。以一整次往返作为驱动周期，销轮的方向随啮合侧改变。',
  [
    range('圆周销数', 14, 26, 1, 21, ' 个'),
    range('小轮齿数', 10, 14, 2, 12, ' 齿'),
    range('槽心偏置', 0, 0.32, 0.01, 0),
  ],
  (g, [N, n, e]) => {
    const R = 1.926,
      M = 36,
      m = (2 * R) / M,
      q = (n * m) / 2,
      a = (TAU * (N - 1)) / M,
      H = R + q + 0.258,
      h = -H - 0.748 - e
    bench(g, h, 2 * H + 0.461)
    post(g, 0, 0, h, -1.014, -0.268)
    const drive = group(g),
      disk = group(drive, e)
    const backing = new T.Shape()
    backing.absarc(0, 0, H - 0.012, 0, TAU)
    hole(backing, -e, 0, bore + 0.012)
    plate(disk, iron, backing, 0, 0, -0.607, 0.242, 0.012)
    ring(disk, dark, 0, 0, -0.45, H - 0.037, H - 0.119, 0.181, 0.011)
    sector(disk, steel, 0, 0, -0.41, R + 0.154, R - 0.154, 0, a, 0.156, 0.006)
    for (let i = 0; i < N; i++) stud(disk, ...xy(0, 0, R, (i * TAU) / M), m, -0.367)
    function inset(s) {
      const p = new T.Path()
      p.absarc(0, 0, R + s, 0, a)
      p.absarc(R * cos(a), R * sin(a), s, a, a + PI)
      p.absarc(0, 0, R - s, a, 0, true)
      p.absarc(R, 0, s, PI, TAU)
      p.closePath()
      return p
    }
    const rim = new T.Shape()
    rim.absarc(0, 0, H - 0.135, 0, TAU)
    rim.holes.push(inset(q + 0.114))
    hole(rim, -e, 0, bore + 0.005)
    plate(disk, dark, rim, 0, 0, -0.395, 0.191, 0.004)
    const web = inset(q - 0.114)
    plate(disk, steel, new T.Shape(web.getPoints(54)), 0, 0, -0.397, 0.189, 0.005)
    const { p, wheel } = rollerDrive(g, n, m)
    const slider = slotted(
      g,
      brass,
      2 * (q + e) + 0.32,
      0.474,
      0.199,
      0.145,
      0.132,
      2 * (q + e) + 0.188,
      0.105,
      []
    )
    place(slider, [0, -R - q - 0.16 - e], PI / 2)
    box(g, dark, 0, h + 0.376, 0.478, 0.332, 0.752, 0.15)
    const out = (a * (R + q)) / q,
      inn = (a * (R - q)) / q,
      S = out + inn + TAU
    // Offset curve is made of two pitch arcs and two semicircles, one
    // centered on each end pin. The subtraction changes to world angle.
    function pathAngle(u) {
      const [phi, v] = track(u)
      return [phi + atan2(-e * sin(phi), v + e * cos(phi)), hypot(v * cos(phi) + e, v * sin(phi))]
    }
    function track(u) {
      if (u < out) return [(u * q) / (R + q), R + q]
      if (u < out + PI) {
        const v = u - out
        return [a + atan2(q * sin(v), R + q * cos(v)), hypot(R + q * cos(v), q * sin(v))]
      }
      if (u < out + PI + inn) return [a - ((u - out - PI) * q) / (R - q), R - q]
      const v = u - S
      return [atan2(q * sin(v), R + q * cos(v)), hypot(R + q * cos(v), q * sin(v))]
    }
    return {
      move(t) {
        const target = (mod(t) * S) / TAU
        let l = 0,
          b = S
        for (let i = 0; i < 25; i++) {
          const u = (l + b) / 2
          if (u - pathAngle(u)[0] < target) l = u
          else b = u
        }
        const [phi, v] = pathAngle(l)
        drive.rotation.z = -PI / 2 - phi
        p.position.y = -v
        wheel.rotation.z = PI / 2 + PI / n + (t * S) / TAU
      },
      labels: [tag('小齿轮', p, 0, 0, 0.814, 1, 1), tag('换向销', disk, R, 0, 0.229, -1)],
      metric: '每周期小轮转 ' + round(S / TAU) + ' 圈',
    }
  },
  {
    keywords: '轧布机 换向齿轮 mangle wheel',
    aliases: { 36: '内外换向销轮', 192: '偏心换向销轮', 193: '双圈换向轮', 194: '单列换向销轮' },
    presets: { 192: [21, 10, 0.29], 193: [24, 14, 0], 194: [26, 10, 0] },
  }
)

const endless = model(
  [119, 139, 394, 197, 198],
  '齿轮',
  '环形往复齿条',
  '连续旋转 → 往复平移',
  '小轮沿上下两排齿交替行走，经过端部时绕到另一边。切换结构，观察哪个零件承担升降。',
  '上边和下边与小齿轮接触时，切向速度正好相反。图 119、197 是小轮升降，图 139、198 把升降让给内齿框，图 394 用不同直径的挡边导向。这里用圆柱销列示意两侧共用的齿，省去了外部联动装置。',
  [range('直线齿距数', 6, 10, 1, 8, ' 齿'), pick('换边方式', ['小轮升降', '齿框升降', '双挡边'])],
  (g, [N, k]) => {
    const n = 12,
      m = 0.117,
      r = (n * m) / 2,
      L = N * PI * m,
      A = L / r,
      S = 2 * A + TAU,
      h = -2.142
    bench(g, h, 8.98, 3.336)
    const body = group(g),
      carrier = group(g)
    const rack = group(body, -L / 2, 0, -0.466)
    const frame = capsule(L, r + 0.25)
    frame.holes.push(capsule(L, r + 0.118, 0, 0, true))
    plate(rack, iron, frame, 0, 0, 0.034, 0.226, 0.009)
    plate(rack, dark, capsule(L, r - 0.107), 0, 0, 0.028, 0.189, 0.006)
    plate(rack, iron, capsule(L, r + 0.252), 0, 0, -0.173, 0.204, 0.011)
    for (let i = 0; i <= N; i++) stud(rack, (L * i) / N, 0, m, 0.045)
    const { p, wheel } = rollerDrive(g, n, m)
    if (k === 2) {
      ring(wheel, dark, 0, 0, 0.272, r + 0.135, 0.197, 0.057, 0.006)
      ring(wheel, brass, 0, 0, -0.227, r - 0.073, 0.184, 0.057, 0.006)
    }
    if (k !== 1) {
      const rail = slotted(g, steel, 2 * r + 0.326, 0.519, 0.188, 0.143, 0.132, 2 * r + 0.194, 0.107, [])
      place(rail, [0, -r - 0.163], PI / 2)
      box(g, paint, 0, -1.525, 0.519, 0.236, 1.218, 0.152)
    } else {
      post(g, 0, 0, h, 1.09, 1.429)
      disc(g, bright, 0, 0, 0.793, 0.078, 0.344)
      for (const x of [-1, 1]) {
        const u = x * (L / 2 + 0.483)
        box(carrier, iron, u, -0.353, -1.17, 0.142, 2.987, 0.187)
        guide(body, u, 0, -1.17, 0.397, 0.166, 0.215, 'y')
        box(body, dark, u, 0, -0.829, 0.104, 0.135, 0.327)
      }
    }
    box(carrier, steel, 0, -1.819, -0.556, L + 2.323, 0.236, 1.735)
    for (const x of [-1, 1]) {
      const X = x * (L / 2 + 0.693)
      box(carrier, iron, X, k === 1 ? -1.535 : -1.037, -0.972, 0.207, k === 1 ? 0.475 : 1.496, 0.224)
      if (k !== 1) box(carrier, dark, X, -0.434, -0.744, 0.24, 0.381, 0.508)
    }
    box(g, dark, 0, -2.038, -0.545, 8.701, 0.197, 1.971)
    return {
      move(t) {
        const u = (mod(t) * S) / TAU
        let x, y
        if (u < A) {
          x = -L / 2 + r * u
          y = r
        } else if (u < A + PI) {
          x = L / 2 + r * sin(u - A)
          y = r * cos(u - A)
        } else if (u < 2 * A + PI) {
          x = L / 2 - r * (u - A - PI)
          y = -r
        } else {
          x = r * sin(u - S) - L / 2
          y = r * cos(u - S)
        }
        p.position.y = k === 1 ? 0 : y
        body.position.y = k === 1 ? -y : 0
        body.position.x = carrier.position.x = -x
        wheel.rotation.z = PI / 2 + PI / n - (t * S) / TAU
      },
      labels: [tag('主动轮', p, 0, 0, 0.794), tag('移动框', body, -L / 2, 0, -0.25, -1)],
      metric: '总行程 ' + round(L + 2 * r),
    }
  },
  {
    aliases: {
      119: '升降小轮与环形齿条',
      139: '浮动内齿框',
      394: '双挡边往复齿条',
      197: '升降轴轧布齿条',
      198: '浮动轧布齿条',
    },
    presets: { 139: [7, 1], 394: [8, 2], 197: [10, 0], 198: [10, 1] },
  }
)
export default [mangle, endless]
