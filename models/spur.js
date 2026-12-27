import {
  PI,
  TAU,
  cos,
  sin,
  max,
  deg,
  model,
  pick,
  range,
  round,
  bench,
  post,
  arm,
  group,
  pin,
  pulley,
  ring,
  disc,
  box,
  tag,
  steel,
  orange,
  brass,
  iron,
  dark,
  bore,
} from '../lib/solid.js'
import { gear, rack, annulus, meshAngle } from '../lib/gears.js'

const teeth = [range('主动轮齿数', 14, 28, 1, 16, ' 齿'), range('从动轮齿数', 16, 36, 1, 24, ' 齿')]
const pair = model(
  [24, 40, 41, 44],
  '齿轮',
  '圆柱齿轮传动',
  '旋转运动 → 反向旋转',
  '橙色齿轮带动第二只齿轮反转。试着改变齿数，观察定位点多久转回原处。',
  '两个外齿轮啮合时，转速与各自齿数成反比。切到俯视图，比较平行的直齿、单向倾斜的斜齿、两侧旋向相反的人字齿和四片错开的叠齿。改变齿形会改变接触顺序，传动比仍由齿数决定。',
  [...teeth, pick('齿形', ['直齿', '斜齿', '人字齿', '错齿'])],
  (g, [n, N, mode]) => {
    const m = 6.24 / (n + N),
      r = (n * m) / 2,
      R = (N * m) / 2,
      h = -max(r, R) - 0.349
    const depth = mode ? 1.1 : 0.471
    bench(g, h, 7.166, 3.4)
    const wheels = [-R, r].map((x, k) => {
      post(g, x, 0, h, -1.047, depth / 2 + 0.084)
      const wheel = group(g, x, 0, 0),
        z = k ? N : n,
        sign = k ? -1 : 1
      const c = mode === 3 ? 4 : 1
      for (let i = 0; i < c; i++) {
        const a = gear(wheel, 0, 0, depth * ((i + 0.5) / c - 0.5), z, m, k ? iron : orange, {
          d: depth / c - 0.008,
          detail: i === c - 1,
          helix: c === 1 && mode ? (sign * 6.93) / z : 0,
          chevron: mode === 2,
        })
        a.rotation.z = (((sign * TAU) / z) * i) / c
      }
      return wheel
    })
    return {
      move(t) {
        wheels[0].rotation.z = t
        wheels[1].rotation.z = meshAngle(t, n, N)
      },
      labels: [
        tag('主动轮', wheels[0], 0, 0, depth / 2 + 0.15, -1),
        tag('从动轮', wheels[1], 0, 0, depth / 2 + 0.15),
      ],
      metric: '输出转速为输入的 ' + round(n / N, 3) + ' 倍',
    }
  },
  {
    legacy: 2,
    angle: 25,
    aliases: { 24: '直齿轮传动', 40: '人字齿轮', 41: '斜齿轮', 44: '多片错齿齿轮' },
    presets: { 40: [18, 24, 2], 41: [18, 24, 1], 44: [18, 24, 3] },
    keywords: '直齿轮 斜齿 人字 圆柱齿轮 变速箱',
  }
)

const idler = model(
  null,
  '齿轮',
  '惰轮传动',
  '旋转运动 → 同向旋转',
  '两只外齿轮中间加一只惰轮，经过两次反向，输出轮与输入轮同向。',
  '改变中间轮的齿数，它的转速随之改变，输入与输出的速比却保持不变。试着固定两端齿数，从正面比较三个定位点。',
  [range('中间轮齿数', 12, 24, 1, 14, ' 齿'), range('输出轮齿数', 14, 30, 1, 20, ' 齿')],
  (g, [n, N]) => {
    const m = 8 / (20 + n + N),
      a = (n * m) / 2,
      L = 10 * m,
      R = (N * m) / 2,
      h = -max(a, L, R) - 0.26
    bench(g, h, 8.64)
    const [l, c, r] = [-4 + L, L - R, 4 - R].map((x, i) => {
      post(g, x, 0, h, -0.76, 0.271)
      return gear(g, x, 0, 0, [20, n, N][i], m, [orange, steel, iron][i])
    })
    return {
      move(t) {
        l.rotation.z = t
        c.rotation.z = meshAngle(t, 20, n)
        r.rotation.z = meshAngle(c.rotation.z, n, N)
      },
      labels: [
        tag('主动轮', l, 0, 0, 0.35, -1),
        tag('惰轮', c, 0, 0, 0.35),
        tag('输出轮', r, 0, 0, 0.35, 1, 1),
      ],
      metric: '输出转速为输入的 ' + round(20 / N, 3) + ' 倍',
    }
  },
  { legacy: 12 }
)

const internal = model(
  34,
  '齿轮',
  '内啮合齿轮',
  '旋转运动 → 同向旋转',
  '小齿轮沿着大齿圈内侧咬合，两轮绕各自固定的轴同向旋转。',
  '从背面可以看到大齿圈通过端盘连接到中心轴。中心距等于两个节圆半径之差。注意改变齿数时，小齿轮轴的位置也必须跟着改变。',
  [range('内齿圈齿数', 46, 60, 2, 48, ' 齿'), range('小齿轮齿数', 14, 20, 1, 16, ' 齿')],
  (g, [N, n]) => {
    const R = 2.04,
      m = (2 * R) / N,
      d = R - (m * n) / 2
    bench(g, -2.54, 5.46, 3.618)
    post(g, 0, 0, -2.54, -1.232, 0.385)
    post(g, d, 0, -2.54, 1.014, 1.283)
    const rear = group(g)
    const big = annulus(rear, 0, 0, 0, N, m, iron)
    pulley(rear, 0, 0, -0.553, 2.237, iron, 0.16, 6)
    ring(rear, dark, 0, 0, -0.333, 2.272, 2.194, 0.291, 0.009)
    const small = gear(g, d, 0, 0, n, m, orange)
    pin(g, d, 0, -0.245, 0.844, bore - 0.012, 0)
    return {
      move(t) {
        rear.rotation.z = (t * n) / N - PI / N
        small.rotation.z = t
      },
      labels: [tag('内齿圈', big, -1.6, 1.509, 0.216, -1), tag('小齿轮', small, 0, 0, 0.31)],
      metric: '转速比 ' + n + ' ∶ ' + N,
    }
  }
)

const planet = model(
  [505, 412],
  '齿轮',
  '行星齿轮机构',
  '旋转运动 → 公转与自转',
  '中心的太阳轮、外围的内齿圈和带着行星轮的转臂，三者中固定一个就能确定速比。',
  '从背面看行星架的角速度。内齿圈固定时，行星架转得比太阳轮慢。固定太阳轮改由齿圈输入时，行星架和齿圈同向。图 412 在此基础上演示绞盘直连和反向减速，18 齿太阳轮配 54 齿内圈时得到 3∶1。装一颗行星轮最接近原图，装三颗时齿相必须同时满足两处啮合。',
  [
    range('太阳轮齿数', 12, 30, 3, 18, ' 齿'),
    range('行星轮数', 1, 3, 1, 3, ' 个'),
    pick('固定件', ['内齿圈', '太阳轮', '行星架', '绞盘直连', '绞盘减速']),
  ],
  (g, [n, k, lock]) => {
    const p = 18,
      N = n + 2 * p,
      m = 4.27 / N,
      d = (n + p) * m * 0.5,
      h = -2.532
    bench(g, h, 5.182, 3.517)
    post(g, 0, 0, h, -1.229, 0.288)
    const outer = annulus(g, 0, 0, 0, N, m)
    const sun = gear(g, 0, 0, 0, n, m, lock === 1 ? iron : orange)
    const holder = group(g, 0, 0, -0.558)
    for (let i = 0; i < k; i++) {
      const u = (i * TAU) / k
      const bar = arm(holder, lock === 1 ? iron : brass, d, 0, 0.182, 0.146, { bush: false, flat: true })
      bar.rotation.z = u
      pin(holder, d * cos(u), d * sin(u), -0.084, 0.839)
    }
    // The journal is coaxial with the sun. Rear spokes and ring lie behind
    // the carrier, with a radial skirt outside its sweep.
    ring(outer, dark, 0, 0, -0.578, 2.379, 2.296, 0.779, 0.009)
    pulley(outer, 0, 0, -0.944, 2.337, iron, 0.107, 6, bore, false)
    if (lock >= 3) {
      ring(outer, iron, 0, 0, 0.293, 2.358, 2.141, 0.152, 0.009)
      for (let i = 0; i < 6; i++)
        disc(outer, brass, 2.236 * cos((i * PI) / 3), 2.236 * sin((i * PI) / 3), 0.433, 0.062, 0.181)
    }
    const wheels = Array.from({ length: k }, (_, i) =>
      gear(holder, d * cos((i * TAU) / k), d * sin((i * TAU) / k), 0.558, p, m, steel)
    )
    return {
      move(t) {
        const s = lock === 1 ? 0 : t,
          b = lock === 1 ? t : lock === 3 ? t : lock >= 2 ? (-t * n) / N : 0,
          c = (n * s + N * b) / (N + n)
        sun.rotation.z = s
        outer.rotation.z = b
        holder.rotation.z = c
        wheels.forEach((w, i) => (w.rotation.z = meshAngle(s - c, n, p, (i * TAU) / k)))
      },
      labels: [tag('太阳轮', sun, 0, 0, 0.37, -1), tag('行星轮', wheels[0], 0, 0, 0.38, 1, 1)],
      metric:
        '齿圈 ' +
        N +
        ' 齿 · ' +
        (lock === 3
          ? '同步直连'
          : lock >= 2
            ? '反转比 ' + round(n / N, 3)
            : '行星架转速比 ' + round((lock === 1 ? N : n) / (n + N), 3)),
    }
  },
  {
    legacy: 7,
    angle: 33,
    aliases: { 505: '行星齿轮机构', 412: '绞盘底座轮系' },
    presets: { 412: [18, 3, 4] },
    keywords: '太阳轮 内齿圈 周转轮系',
  }
)

const pinion = model(
  113,
  '齿轮',
  '齿轮齿条机构',
  '往复转动 → 直线往复',
  '齿轮每转过一个齿，齿条就平移一个齿距。改变齿数可比较相同摆角下的行程。',
  '进度条代表一次往复的相位。齿轮在所选角度内往复摆动，转角乘以节圆半径就是齿条位移。将视角切到正面，观察定位点与齿条的换向时刻。',
  [range('齿轮齿数', 14, 26, 1, 20, ' 齿'), range('转动半角', 18, 60, 1, 54, '°')],
  (g, [n, a]) => {
    const r = n * 0.057,
      y = 0.245,
      Y = y - r,
      H = Y - 0.365
    bench(g, H - 0.742, 7.64)
    post(g, 0, y, H - 0.742, -0.935, 0.28)
    const w = gear(g, 0, y, 0, n, 0.114, orange)
    const bar = rack(g, 0, Y, 0, 24, 0.114, steel, 0.554, 0.379)
    for (const x of [-2.065, 2.065]) {
      box(g, dark, x, H - 0.546, 0, 0.846, 0.397, 0.996)
      box(g, iron, x, Y - 0.587, 0, 0.745, 0.113, 0.84, 0.02)
      for (const side of [-1, 1]) box(g, iron, x, Y - 0.369, side * 0.353, 0.745, 0.371, 0.118, 0.022)
    }
    return {
      move(t) {
        const u = sin(t) * a * deg
        w.rotation.z = u - nudge(n)
        bar.position.x = r * u
      },
      labels: [tag('齿轮', w, 0, 0, 0.38, -1), tag('齿条', bar, 1.18, -0.287, 0.28, 1, 1)],
      metric: '全行程 ' + round(2 * r * a * deg),
    }
  },
  { legacy: 8, keywords: '小齿轮 机床进给' }
)
function nudge(n) {
  return (TAU * ((n % 4) / 4)) / n
}

export default [pair, idler, internal, planet, pinion]
