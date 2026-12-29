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
  round,
  bench,
  post,
  sector,
  slotted,
  bore,
  place,
  hole,
  plate,
  box,
  ring,
  steel,
  iron,
  dark,
  brass,
  tag,
} from '../lib/solid.js'
import { stud, rollerDrive } from '../lib/assemblies/mangle-gearing.js'

export default model({
  refs: [36, 192, 193, 194],
  cat: '齿轮',
  facets: { motion: ['旋转 → 摆动'], purpose: ['换向', '往复驱动'], scene: ['纺织与缝纫', '机床'] },
  title: '内外换向销轮',
  type: '连续旋转 → 往复转动',
  desc: '小齿轮沿一圈未闭合的销齿传动，越过末端的销轴，便从外啮合切换到内啮合。',
  detail:
    '图 192 把整列销齿偏置，193 在内外两侧安排齿段，194 共用一列齿。本例统一用销列示意换边。小齿轮的轴只允许沿竖槽移动。从正面观察它在两端如何绕着最后一根销换边。以一整次往返作为驱动周期，销轮的方向随啮合侧改变。',
  english: {
    title: 'Reversing pin wheel',
    summary:
      'The pinion follows an open ring of pins. It rounds each end pin and switches sides to reverse the drive.',
    detail:
      'Fig. 192 offsets the pin row, 193 uses separate inner and outer tooth sectors, and 194 uses a shared row. Pins represent all three layouts here. From the front, watch the pinion shaft slide vertically as the pinion rounds each end pin. The wheel reverses as contact changes sides. One cycle covers a round trip.',
    aliases: {
      36: 'Reversing pin wheel',
      192: 'Eccentric mangle wheel',
      193: 'Double-ring reverser',
      194: 'Single-row mangle wheel',
    },
    keywords: 'mangle wheel|reversing gear',
  },
  controls: [
    range('圆周销数', 14, 26, 1, 21, ' 个'),
    range('小轮齿数', 10, 14, 2, 12, ' 齿'),
    range('槽心偏置', 0, 0.32, 0.01, 0),
  ],
  keywords: '轧布机 换向齿轮 mangle wheel',
  aliases: { 36: '内外换向销轮', 192: '偏心换向销轮', 193: '双圈换向轮', 194: '单列换向销轮' },
  presets: { 192: [21, 10, 0.29], 193: [24, 14, 0], 194: [26, 10, 0] },
  build(g, [N, n, e]) {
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
})
