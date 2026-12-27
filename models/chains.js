import {
  PI,
  TAU,
  sin,
  cos,
  mod,
  floor,
  xy,
  crossing,
  place,
  face,
  ring,
  disc,
  group,
  plate,
  path,
  hole,
  pin,
  bore,
  arm,
  bench,
  post,
  rodX,
  tag,
  model,
  pick,
  range,
  steel,
  dark,
  bright,
  orange,
  brass,
  iron,
} from '../lib/solid.js'
import { bevelAngle } from '../lib/bevel.js'
import { trio, bearing } from '../lib/transmission.js'
import { connecting } from '../lib/linkage.js'

const six = model(
  226,
  '轮系',
  '六锥轮合成传动',
  '同齿数输入 → 差动增速',
  '右边的三轮产生两路反向输入。左边的行星架和侧轮再把这两个转动合成到输出轴。',
  '沿水平轴的同一正方向计数。行星架转一圈，右侧轮反转一圈，左输出轮相对行星架前进两圈。按等齿差速约束，左轮相对机架前进三圈。原图所称的两圈在这里标作相对转数，便于区分参考系。',
  [range('每轮齿数', 14, 24, 2, 18, ' 齿'), pick('观察基准', ['机架', '左行星架'])],
  (g, [n, k]) => {
    const h = -1.891,
      d = 1.316,
      m = 1.491 / n
    bench(g, h, 8.128, 3.441)
    const assembly = group(g)
    const drive = trio(assembly, n, m, { x: d }),
      ep = trio(assembly, n, m, { x: -d, carrier: true })
    for (const x of [-3.328, 3.328]) bearing(g, x, 0, h)
    rodX(assembly, bright, 0, 0, 0, 0.104, 7.524)
    const tube = ring(assembly, iron, 0, 0, 0, 0.233, 0.119, 0.46, 0.012)
    tube.rotation.y = PI / 2
    for (const [o, m] of [
      [drive.r, steel],
      [ep.l, orange],
    ]) {
      ring(o, m, 0, 0, 1.379, 0.227, bore, 0.694, 0.012)
      ring(o, m, 0, 0, 2.377, 0.327, bore, 0.134, 0.011)
      disc(o, dark, 0.217, 0, 2.453, 0.059, 0.023)
    }
    return {
      move(t) {
        drive.turn(-t)
        ep.fork.rotation.x = t
        ep.r.rotation.z = bevelAngle(0, n, n, 1) - t
        ep.l.rotation.z = bevelAngle(0, n, n, -1) - 3 * t
        ep.upright.rotation.z = 2 * t
        assembly.rotation.x = k ? -t : 0
      },
      labels: [tag('输入轮', drive.upright, 0, 0, 1.071), tag('输出轮', ep.l, 0, 0, 2.491, -1)],
      metric: k ? '相对行星架 2 圈' : '相对机架 3 圈',
    }
  }
)

const chain = model(
  [227, 228, 229, 254],
  '带传动',
  '铰链与链轮',
  '链轮转动 → 链条循环',
  '每一节链板长度固定，销轴依次进入链轮缺口。两根平行轴被一条闭合链联在一起。',
  '切换侧视，比较交错链板、滚子和带导向挡边的链条。三幅原图展示局部，本例将链条闭合在等大的两只轮上。直线段的高度会略微波动，这是链条的多边形效应。',
  [
    range('每轮齿数', 8, 16, 2, 12, ' 齿'),
    range('直线链节', 6, 12, 1, 8, ' 节'),
    pick('链节形式', ['交错链板', '带侧挡边', '滚子链']),
  ],
  (g, [n, N, k]) => {
    const d = 0.546,
      r = d / (2 * sin(PI / n)),
      D = N * d,
      h = -r - 0.697,
      a = TAU / n,
      L = 2 * N + n
    bench(g, h, 2 * r + D + 1.139, 3.36)
    const wheels = [-D / 2, D / 2].map((x, i) => {
      post(g, x, 0, h, -1.19, 0.838)
      const w = group(g, x)
      const pts = []
      for (let j = 0; j < n; j++)
        for (const [v, R] of [
          [0, r - 0.142],
          [0.236, r - 0.13],
          [0.417, r + 0.082],
          [0.583, r + 0.082],
          [0.764, r - 0.13],
        ]) {
          pts.push(xy(0, 0, R, (j + v) * a - PI / 2))
        }
      const s = path(pts)
      hole(s, 0, 0, bore)
      for (let j = 0; j < 5; j++)
        hole(s, 0.547 * r * cos((TAU * j) / 5), 0.547 * r * sin((TAU * j) / 5), 0.158 * r)
      plate(w, i ? iron : orange, s, 0, 0, 0, 0.363, 0)
      ring(w, steel, 0, 0, 0, 0.247, bore, 0.454)
      if (k === 1) {
        ring(w, steel, 0, 0, -0.588, r + 0.167, r - 0.232, 0.147)
        ring(w, dark, 0, 0, -0.345, r - 0.208, r - 0.288, 0.362)
      }
      return w
    })
    const parts = Array.from({ length: L }, (_, i) => {
      const q = group(g),
        z = i % 2 ? 0.363 : 0.241
      for (const s of [-1, 1]) {
        arm(q, i === 0 ? orange : i % 2 ? iron : steel, d, z * s, 0.109, 0.089, {
          holes: [
            [0, 0, 0.06],
            [d, 0, 0.06],
          ],
          bush: false,
          flat: true,
        })
      }
      pin(q, 0, 0, -0.431, 0.418, 0.048)
      if (k === 2) ring(q, brass, 0, 0, 0, 0.091, 0.059, 0.352, 0.005)
      return q
    })
    function point(i, s) {
      if (i < N) return [-D / 2 + r * sin(s) + i * d, -r * cos(s)]
      if (i < N + n / 2) return xy(D / 2, 0, r, -PI / 2 + s + (i - N) * a)
      if (i < L - n / 2) return [D / 2 - r * sin(s) - (i - N - n / 2) * d, r * cos(s)]
      return xy(-D / 2, 0, r, PI / 2 + s + (i - L + n / 2) * a)
    }
    return {
      move(t) {
        const steps = floor(t / a + 0.5),
          s = t - a * steps
        for (const w of wheels) w.rotation.z = t
        for (let i = 0; i < L; i++) {
          const id = mod(i + steps, L)
          face(parts[i], point(id, s), point((id + 1) % L, s))
        }
      },
      labels: [tag('主动链轮', wheels[0], 0, 0, 0.936, -1), tag('链节', parts[2], 0.218, 0, 0.41, 1, 1)],
      metric: '闭环 ' + L + ' 节 · 节距 ' + d,
    }
  },
  {
    aliases: { 227: '交错链板', 228: '挡边链轮', 229: '滚子链轮', 254: '链传动链轮' },
    presets: { 228: [10, 8, 1], 229: [14, 8, 2], 254: [12, 10, 2] },
    keywords: '自行车 链轮链条',
  }
)

const paired = model(
  230,
  '连杆',
  '错相双连杆',
  '平行轴 → 同速转动',
  '前后两组曲柄错开安装。一组通过死点的时候，另一组仍有足够的力臂。',
  '从侧面看两套曲柄共用同一对轴。把相差角调到 90°，一组连杆与曲柄共线时，另一组的曲柄恰好与连杆垂直。',
  [range('相位差', 32, 148, 1, 90, '°'), range('曲柄半径', 0.462, 1.134, 0.004, 0.81)],
  (g, [delta, r]) => {
    const h = -2.147,
      D = 3.851
    bench(g, h, 7.157, 4.232)
    const ends = [-1, 1].map(i => {
      const x = (i * D) / 2
      post(g, x, 0, h, -0.096, 0.847)
      pin(g, x, 0, -0.856, -0.236, 0.095, -1)
      const p = group(g, x)
      for (const s of [-1, 1]) {
        const q = connecting(p, s < 0 ? iron : orange, r, s * 0.684)
        q.rotation.z = s < 0 ? (delta * PI) / 180 : 0
        pin(q, r, 0, s === 1 ? -0.085 : -0.546, s === 1 ? 0.546 : 0.085, 0.104, s)
      }
      return p
    })
    const links = [-1, 1].map(i => connecting(g, steel, D, 1.051 * i))
    return {
      move(t) {
        ends.forEach(p => (p.rotation.z = t))
        links.forEach((p, i) => place(p, xy(-D / 2, 0, r, t + (i ? 0 : (delta * PI) / 180))))
      },
      labels: [tag('前连杆', links[1], D * 0.68, 0, 0.088), tag('后连杆', links[0], D * 0.26, 0, 0.088, -1)],
    }
  }
)

const drag = model(
  231,
  '连杆',
  '双曲柄拖杆机构',
  '整周输入 → 变速整周输出',
  '两根曲柄都可以完整旋转，中间的拖杆在前后方向传递运动。',
  '让最短的一杆作为机架，两侧长杆就能绕相邻的固定点整周转动。观察两端销轴，它们的转速会周期性地一快一慢。杆长范围受四杆闭合条件限制。',
  [range('固定轴距', 0.574, 1.017, 0.001, 0.88), range('拖杆长度', 1.423, 2.116, 0.003, 1.729)],
  (g, [d, L]) => {
    const h = -2.548,
      A = [-d / 2, 0],
      B = [d / 2, 0],
      l = 1.757,
      r = 2.026
    bench(g, h, 5.847, 3.462)
    post(g, ...A, h, -0.952, -0.182, 0.104, 0.213, 0.242)
    post(g, ...B, h, 1.323, 1.597, 0.104, 0.213, 0.242)
    pin(g, ...B, 0.107, 1.205, 0.102, -1)
    const a = connecting(g, orange, l, -0.476),
      b = connecting(g, iron, r, 0.239),
      c = connecting(g, steel, L, 0.823)
    pin(a, l, 0, -0.113, 1.424)
    pin(b, r, 0, -0.116, 0.698)
    return {
      move(t) {
        const p = xy(...A, l, t),
          q = crossing(p, B, L, r)
        place(a, A, t)
        face(b, B, q)
        face(c, p, q)
      },
      labels: [tag('输入曲柄', a, 0.939, 0, 0.092, -1), tag('拖杆', c, 0.814, 0, 0.101)],
    }
  },
  { keywords: '双曲柄 四杆机构' }
)
export default [six, chain, paired, drag]
