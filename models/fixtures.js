import {
  PI,
  atan2,
  deg,
  cos,
  sin,
  sqrt,
  xy,
  group,
  model,
  range,
  round,
  place,
  bench,
  pin,
  ball,
  box,
  ring,
  disc,
  rodY,
  rodX,
  arm,
  strut,
  orange,
  dark,
  brass,
  iron,
  paint,
  steel,
  bright,
  mat,
  tag,
} from '../lib/solid.js'

const wood = mat(0xb77c4c, 0.14, 0.527)
const mirror = model(
  382,
  '支承',
  '可调镜架',
  '升降与转向 → 改变朝向',
  '立柱可以伸缩和转动，上端的铰链还可以独立调节镜面俯仰。',
  '把旋转相位停在侧面，再单独调节高度和倾角。立柱内套与外套同轴滑动，支架的两个耳轴位于同一水平线上。镜面用抛光金属示意。',
  [
    range('伸出高度', 0.652, 1.947, 0.005, 1.327),
    range('俯仰角', -43, 43, 1, 18, '°'),
    range('左右摆角', 5, 76, 1, 42, '°'),
  ],
  (g, [y, a, b]) => {
    const h = -2.298,
      H = y + 1.177
    bench(g, h, 4.454, 3.59)
    rodY(g, dark, 0, h + 0.175, 0, 1.229, 0.35)
    ring(g, iron, 0, -1.198, 0, 0.354, 0.183, 1.657).rotation.x = PI / 2
    rodX(g, brass, 0.449, -0.627, 0, 0.096, 0.469)
    const stand = group(g)
    rodY(stand, steel, 0, H - 2.689, 0, 0.162, 2.057)
    box(stand, iron, 0, H - 1.712, 0, 3.583, 0.216, 0.23)
    const panel = group(stand, 0, H)
    panel.rotation.x = a * deg
    for (const s of [-1, 1]) {
      box(stand, dark, s * 1.706, H - 0.793, 0, 0.191, 1.983, 0.261)
      ring(stand, brass, 1.705 * s, H, 0, 0.201, 0.097, 0.217, 0.014).rotation.y = PI / 2
      rodX(panel, bright, s * 1.571, 0, 0, 0.084, 0.574)
      box(panel, orange, 0, s * 1.253, 0, 2.934, 0.131, 0.181)
      box(panel, dark, 1.471 * s, 0, 0, 0.147, 2.638, 0.178)
    }
    box(panel, bright, 0, 0, 0, 2.846, 2.463, 0.137)
    return {
      move(t) {
        stand.rotation.y = b * deg * sin(t)
      },
      labels: [tag('俯仰轴', panel, 1.812, 0, 0), tag('伸缩柱', stand, 0, -0.579, 0.363, -1)],
    }
  }
)

const door = model(
  385,
  '连杆',
  '重锤闭门机构',
  '开门转动 → 配重升降',
  '开门时，两端的铰点靠近，中间关节连着配重上升。关门时，配重落下，推动两端分开。',
  '从上方观察固定点和门扇端点的间距，再从侧面看关节高度。两根杆保持等长，重锤走过的高度由这段距离决定。这里按相位展示开闭，不计算阻尼。',
  [range('开门角度', 31, 64, 1, 61, '°'), range('连杆长度', 1.946, 2.247, 0.001, 1.956)],
  (g, [a, L]) => {
    const x = -1.23,
      z = -1.202,
      h = -2.681,
      y = 0.93,
      P = [x, y, z + 2.847]
    bench(g, h, 5.775, 5.64)
    box(g, paint, x - 0.272, -0.947, z, 0.218, 3.477, 0.311)
    rodY(g, dark, x, -0.939, z, 0.087, 3.459)
    box(g, iron, P[0], (h + y - 0.116) / 2, P[2], 0.269, y - h - 0.116, 0.26)
    ball(g, brass, ...P, 0.108)
    const panel = group(g, x, 0, z)
    box(panel, wood, 1.411, -0.934, 0, 2.478, 3.143, 0.129)
    box(panel, orange, 1.411, 0.519, 0, 2.469, 0.128, 0.142)
    ball(panel, brass, 2.357, -0.829, 0.16, 0.106)
    for (const j of [-1, 1]) {
      const y = -0.936 + j * 1.204
      ring(panel, iron, 0, y, 0, 0.135, 0.096, 0.313, 0.009).rotation.x = PI / 2
      box(panel, iron, 0.153, y, 0, 0.088, 0.267, 0.118)
    }
    rodY(panel, steel, 2.471, 0.701, 0, 0.086, 0.309)
    ball(panel, brass, 2.471, y, 0, 0.108)
    const weight = group(g)
    ball(weight, orange, 0, -0.631, 0.457, 0.253)
    rodY(weight, dark, 0, -0.288, 0.457, 0.05, 0.552)
    disc(weight, brass, 0, 0, 0.332, 0.053, 0.258)
    ball(weight, brass, 0, 0, 0, 0.234)
    const rods = [0, 1].map(() => strut(g, steel, [0, 0, 0], [0, 1, 0], 0.05))
    function lift(u) {
      return sqrt(L * L - (2.847 ** 2 + 2.471 ** 2 - 2 * 2.847 * 2.471 * sin(u)) / 4)
    }
    return {
      move(t) {
        const u = a * deg * (0.5 - 0.5 * cos(t))
        panel.rotation.y = -u
        const q = [x + 2.471 * cos(u), y, z + 2.471 * sin(u)],
          v = [(P[0] + q[0]) / 2, y + lift(u), (P[2] + q[2]) / 2]
        weight.position.set(...v)
        weight.rotation.y = -atan2(q[2] - P[2], q[0] - P[0])
        rods.forEach((o, i) => {
          const start = i ? q : P
          o.join(
            start.map((s, j) => s + (v[j] - s) * 0.06),
            v.map((s, j) => s + (start[j] - s) * (0.243 / L))
          )
        })
      },
      labels: [tag('关节配重', weight, 0, -0.621, 0.649, -1), tag('门扇', panel, 2.139, -0.933, 0.111, 1, 1)],
      metric: '提升高度 ' + round(lift(a * deg) - lift(0)),
    }
  }
)

const folding = model(
  386,
  '连杆',
  '折叠藏书梯',
  '横档转动 → 梯架收拢',
  '横档两端用销铰接在梯梁上。提起一边，所有横档一起转动，两根梁就逐渐靠近。',
  '原图将横档收入两侧空腔。示例把横档布置在交替的两个工作面，展示接近折叠时两根相邻横档怎样错开。横档两端的轴距始终不变。',
  [range('横档数量', 3, 6, 1, 5, ' 级'), range('最大折角', 41, 77, 1, 71, '°')],
  (g, [n, a]) => {
    const H = 5.197,
      x = -1.098,
      y = -2.419,
      L = 2.043
    bench(g, y - 0.347, 4.349, 2.684)
    const beam = [-1, 1].map(() => {
      const p = group(g)
      box(p, iron, 0, H / 2, 0, 0.237, H, 0.28)
      for (const j of [0, H]) box(p, dark, 0, j, 0, 0.271, 0.234, 0.308)
      return p
    })
    const links = Array.from({ length: n }, (_, i) => {
      const v = 0.519 + ((H - 1.022) * i) / (n - 1),
        s = i % 2 ? -1 : 1
      for (const b of beam) pin(b, 0, v, s > 0 ? 0.14 : -0.554, s > 0 ? 0.554 : -0.14, 0.087, s)
      return {
        v,
        o: arm(g, s < 0 ? brass : orange, L, s * 0.36, 0.138, 0.127, {
          bush: false,
          holes: [
            [0, 0, 0.098],
            [L, 0, 0.098],
          ],
        }),
      }
    })
    box(g, dark, x - 0.236, y - 0.179, 0, 0.594, 0.321, 0.416)
    return {
      move(t) {
        const u = a * deg * (0.5 - 0.5 * cos(t))
        place(beam[0], [x, y])
        place(beam[1], xy(x, y, L, u))
        links.forEach(({ v, o }) => place(o, [x, y + v], u))
      },
      labels: [tag('活动梯梁', beam[1], 0, 3.732, 0.149), tag('横档', links[0].o, L * 0.5, 0, 0.083, -1)],
      metric: '收拢后轴距 ' + round(L * cos(a * deg)),
    }
  },
  { angle: 81 }
)

const gangway = model(
  387,
  '连杆',
  '自调平码头梯',
  '坡度变化 → 踏板保持水平',
  '一侧码头固定，另一侧随潮位升降。每一级踏板的一端铰接在斜梁上，另一端由扶手连杆托住。',
  '主梁和扶手组成平行四边形。斜梁摆动时，上下两个连接点的高度差保持不变，因此每级踏板始终水平。注意观察船侧支点在水平方向的移动。',
  [range('级数', 4, 8, 1, 6, ' 级'), range('最大倾角', 14, 38, 1, 29, '°')],
  (g, [n, a]) => {
    const X = 2.824,
      y = 1.138,
      L = 5.743,
      h = -3.331
    bench(g, h, 8.67, 3.299)
    box(g, paint, X + 0.708, (h + y) / 2, 0, 1.047, y - h, 2.226)
    const beams = [],
      w = (L / n) * 0.643
    for (const s of [-1, 1]) {
      const z = s * 0.946
      strut(g, iron, [X, y, z + s * 0.192], [X - w, y + 1.314, z + s * 0.192], 0.069)
      for (const j of [0, 1]) {
        const ref = group(g, X - j * w, y + 1.314 * j, z)
        arm(ref, j ? steel : dark, L, 0, 0.151, 0.126, {
          holes: [
            [0, 0, 0.082],
            [L, 0, 0.082],
            ...Array.from({ length: n }, (_, l) => [((l + 0.329) * L) / n, 0, 0.074]),
          ],
          flat: true,
          bush: false,
        })
        beams.push(ref)
        pin(g, X - j * w, y + j * 1.314, z - 0.218, z + 0.226, 0.061, 0)
      }
    }
    const units = Array.from({ length: n }, () => {
      const p = group(g)
      const w = (L / n) * 0.643
      box(p, orange, -w / 2, 0, 0, w, 0.097, 1.722)
      for (const s of [-1, 1]) {
        rodY(p, steel, -w, 0.651, s * 0.821, 0.037, 1.318)
        disc(p, brass, 0, 0, s * 0.91, 0.058, 0.259)
        disc(p, brass, -w, 1.314, s * 0.91, 0.058, 0.259)
      }
      return p
    })
    const base = group(g)
    for (const i of [-1, 1])
      for (const j of [0, 1]) pin(base, -w * j, 1.314 * j, i * 1.089 - 0.102, i * 1.089 + 0.102, 0.063, 0)
    for (const i of [-1, 1]) strut(base, dark, [0, -0.382, i * 1.145], [-w, 1.389, i * 1.145], 0.078)
    box(base, iron, 0, -0.474, 0, 1.189, 0.35, 2.241)
    return {
      move(t) {
        const u = (a * deg * (1 + sin(t))) / 2
        beams.forEach(b => (b.rotation.z = PI + u))
        units.forEach((p, i) => place(p, xy(X, y, ((i + 0.329) * L) / n, PI + u)))
        place(base, xy(X, y, L, PI + u))
      },
      labels: [tag('随动端', base, 0, -0.318, 0.956, -1), tag('水平踏板', units[1], -0.359, 0.054, 0.729)],
    }
  }
)
export default [mirror, door, folding, gangway]
