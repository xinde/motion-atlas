import {
  PI,
  TAU,
  sin,
  cos,
  hypot,
  atan2,
  round,
  mod,
  xy,
  face,
  place,
  model,
  range,
  pick,
  bench,
  post,
  group,
  slotted,
  pin,
  bore,
  ring,
  disc,
  turned,
  box,
  tag,
  steel,
  dark,
  orange,
  iron,
  brass,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'
import { gearbox } from '../lib/bevel.js'

const cones = model(
  37,
  '齿轮',
  '锥面螺旋销轮',
  '匀速旋转 → 渐变转速',
  '右轮上的销沿锥面螺旋排列，每只销在不同的高度接触左轮的长齿。',
  '沿着一圈销钉观察啮合点从小端向大端移动。锥面在不同高度有不同的传动半径。本例按逐渐变化的瞬时半径安排销距，循环末端回到起始高度，省略换销时的冲击。',
  [range('变速幅度', 8, 28, 1, 24, '%'), range('销钉数', 13, 19, 1, 16, ' 个')],
  (g, [v, n]) => {
    const D = 2.351,
      a = v * 0.01,
      w = 1.733,
      b = -2.361,
      taper = (D * a) / 4
    bench(g, b, 6.481, 3.906)
    const L = gearbox(g, -D / 2),
      R = gearbox(g, D / 2)
    for (const o of [L, R]) {
      pin(o, 0, 0, b, 2.095)
      ring(o, dark, 0, 0, -2.063, 0.346, bore, 0.597, 0.012)
    }
    const rotor = group(R),
      shaft = group(L)
    const rad = q => D / 2 + taper * q
    turned(rotor, orange, 0, 0, 0, [
      [-w, rad(-1) - 0.129],
      [w, rad(1) - 0.129],
    ])
    turned(shaft, iron, 0, 0, 0, [
      [-w, rad(1) - 0.131],
      [w, rad(-1) - 0.131],
    ])
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        q = 1 + 0.77 * a * (1 - 2 * u),
        h = (2 * (1 - q)) / (1 + q) / a,
        P = rad(h)
      const phi = PI - TAU * (u + 0.77 * a * u * (1 - u))
      const stud = disc(rotor, brass, (P - 0.041) * cos(phi), (P - 0.041) * sin(phi), h * w, 0.049, 0.211, 18)
      stud.rotation.y = PI / 2
      stud.rotation.order = 'ZYX'
      stud.rotation.z = phi
      const tooth = group(shaft)
      tooth.rotation.z = (i * TAU) / n
      const bar = box(tooth, steel, D / 2 - 0.045, 0, 0, 0.207, 0.121, 2 * hypot(taper, w), 0.009)
      bar.rotation.y = -atan2(taper, w)
    }
    for (const p of [rotor, shaft]) {
      ring(p, dark, 0, 0, w + 0.071, 0.37, bore, 0.142, 0.014)
      disc(p, p === rotor ? steel : orange, 0.528, 0, w + 0.013, 0.065, 0.029)
    }
    return {
      move(t) {
        const u = mod(t) / TAU
        shaft.rotation.z = -t
        rotor.rotation.z = t + TAU * a * 0.77 * u * (1 - u)
      },
      labels: [tag('锥面销钉', rotor, 0.778, 0, 1.512), tag('纵齿轮', shaft, 0, 0, w + 0.233, -1)],
      metric: '每圈换接 ' + n + ' 根销钉',
    }
  },
  { angle: 46 }
)

const link = model(
  38,
  '齿轮',
  '齿段连杆变速轮',
  '分段传动 → 周期变速',
  '有齿区按固定速比啮合，转到无齿区后，连杆接替齿轮，改变输出角速度。',
  '为便于观察原图的分段约束，模型用带短槽的连杆表示接替关系。齿轮啮合时，销可在槽中移动，空缺区间由四杆的交叉支路约束，转速随曲柄角度变化。',
  [range('连杆销半径', 0.35, 1.04, 0.01, 0.8), range('分度圆齿数', 20, 32, 2, 26, ' 齿')],
  (g, [r, n]) => {
    const D = 3.21,
      m = D / n,
      x = -D * 0.5
    bench(g, -2.096, 7.192)
    for (const X of [x, -x]) post(g, X, 0, -2.096, -0.784, 0.279)
    const wheels = [x, -x].map((X, k) =>
      gear(g, X, 0, 0, n, m, k ? iron : orange, {
        window: 0,
        cut: i => (k ? i > 0 && i < n / 2 - 1 : i > n / 2 + 1 && i < n - 1),
      })
    )
    const end = hypot(D, 2 * r)
    const rod = slotted(g, steel, end, 0.542, 0.188, 0.16, D, end, 0.106, [[0, 0, 0.11]])
    const joints = [x, -x].map(() => pin(g, 0, 0, 0.191, 0.692, 0.094))
    return {
      move(t) {
        const u = mod(t),
          q = -t - (u < PI ? 0 : 2 * atan2(r * sin(t), D - r * cos(t)))
        const a = xy(x, 0, r, t),
          b = xy(-x, 0, r, q)
        wheels[0].rotation.z = t
        wheels[1].rotation.z = PI / n + q
        place(joints[0], a, t)
        place(joints[1], b, q)
        face(rod, a, b)
      },
      labels: [tag('输入轮', wheels[0], 0, 0, 0.353, -1), tag('短槽', rod, D, 0, 0.12)],
      metric: '半周啮合 · 半周连杆传动',
    }
  },
  { angle: 205 }
)

const stages = model(
  223,
  '齿轮',
  '双层扇齿变速',
  '连续旋转 → 分段变速',
  '两个不同半径的齿段分置前后平面。慢速段退出时，另一层的大齿段接替它。',
  '每层的两只齿轮各有自己的齿数比。调节快慢档的比例，观察每个齿段工作的时间。交接端留出退齿间隙，用理想角位移表示切换，未模拟惯性冲击。',
  [pick('档位组合', ['1∶2 与 2∶1', '2∶3 与 3∶2', '3∶4 与 4∶3'])],
  (g, [k]) => {
    const a = k + 1,
      b = k + 2,
      unit = 2 * (7 - k),
      N = (a + b) * unit,
      m = 6.315 / N,
      d = (N * m) / 4,
      h = (-b * m * unit) / 2 - 0.34
    bench(g, h, 8.24, 3.896)
    for (const x of [-d, d]) {
      post(g, x, 0, h, -1.213, 0.664)
      ring(g, iron, x, 0, -0.013, 0.223, bore, 1.173)
    }
    const A = group(g, -d),
      B = group(g, d)
    for (const [i, p] of [0, 1].map(i => [i, i ? b : a])) {
      const q = a + b - p,
        n = p * unit,
        r = q * unit,
        z = i ? 0.334 : -0.334
      const u = i ? b / (a + b) : 0,
        v = i ? a / (a + b) : 0
      const inside = (f, start, width) => mod(f - start, 1) > 0.041 && mod(f - start, 1) < width - 0.041
      gear(A, 0, 0, z, n, m, i ? orange : brass, {
        h: 0.232,
        cut: j => inside(-j / n, u, q / (a + b)),
        detail: false,
        window: 0,
      })
      gear(B, 0, 0, z, r, m, i ? steel : iron, {
        h: 0.232,
        cut: j => inside((j + 0.5) / r, v, p / (a + b)),
        detail: false,
        window: 0,
      }).rotation.z = PI + PI / r + TAU * (v - (u * n) / r)
    }
    return {
      move(t) {
        const f = mod(t, TAU) / TAU,
          slow = b / (a + b)
        A.rotation.z = t
        B.rotation.z = -t + TAU * (f - (f <= slow ? (f * a) / b : a / (a + b) + ((f - slow) * b) / a))
      },
      labels: [tag('双层主动轮', A, 0, 0, 0.77, -1), tag('输出轮', B, 0, 0, 0.77)],
      metric: '两段转速相差 ' + round((b / a) ** 2) + ' 倍',
    }
  },
  { angle: 101 }
)
export default [cones, link, stages]
