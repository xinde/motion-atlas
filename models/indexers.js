import {
  PI,
  TAU,
  cos,
  sin,
  asin,
  acos,
  hypot,
  mod,
  max,
  min,
  abs,
  floor,
  dist,
  clamp,
  smooth,
  xy,
  angle,
  place,
  range,
  pick,
  model,
  group,
  bench,
  post,
  arm,
  ring,
  disc,
  pin,
  pulley,
  bore,
  box,
  sector,
  tag,
  round,
  steel,
  orange,
  dark,
  iron,
  bright,
  brass,
} from '../lib/solid.js'
import { gear, annulus, meshAngle } from '../lib/gears.js'
import { polar, groovedDisk } from '../lib/cam.js'
import { connecting } from '../lib/linkage.js'

const doubleCam = model(
  205,
  '间歇',
  '双面交替拨销轮',
  '两次拨动 → 步进两格',
  '轮盘两面的销钉相互错开半个间距。小轴上的两只拨头也相差半圈，一只退出，另一只接着拨动。',
  '从侧面看两条传动路径，它们各用独立的拨头和一排销。两路合计每一转步进两格。这里为拨销增加了轴向退让，避免空行程带动另一面。',
  [range('每面销数', 6, 12, 1, 8, ' 个'), range('销圆半径', 1.319, 1.919, 0.01, 1.579)],
  (g, [N, R]) => {
    const h = -2.412,
      r = 1.053,
      x = -1.904,
      D = R + r - 0.071,
      X = x + D,
      n = N * 2
    bench(g, h, 7.097, 3.859)
    post(g, x, 0, h, -1.44, 1.329)
    post(g, X, 0, h, -1.43, 0.693)
    const w = pulley(g, X, 0, 0, R + 0.116, iron, 0.274, 6)
    for (let i = 0; i < n; i++) {
      const p = xy(0, 0, R, (TAU * i) / n)
      disc(w, i % 2 ? brass : bright, ...p, (i % 2 ? 1 : -1) * 0.439, 0.079, 0.687)
    }
    const drives = [-1, 1].map((i, k) => {
      const p = group(g, x, 0, i * 1.086)
      arm(p, orange, r, 0, 0.189, 0.16, {
        holes: [
          [0, 0, bore],
          [r, 0, 0.12],
        ],
        bush: false,
      })
      const pin = disc(p, brass, r, 0, 0, 0.108, 0.422)
      return { p, pin, k, i }
    })
    const a = PI / n,
      b = asin((D * sin(a)) / r) - a
    function contact(u) {
      const d = hypot(D - r * cos(u), r * sin(u))
      return (
        PI -
        Math.atan2(r * sin(u), D - r * cos(u)) -
        acos(clamp((d * d + R * R - 0.198 ** 2) / (2 * d * R), -1, 1))
      )
    }
    return {
      move(t) {
        const c = floor((t + PI / 2) / PI),
          u = mod(t + PI / 2, PI) - PI / 2
        const phi =
          abs(u) <= b
            ? u
            : Math.sign(u) * (b + (max(0, abs(u) - b - 0.16) * (PI / 2 - b)) / (PI / 2 - b - 0.16))
        w.rotation.z = contact(clamp(u, -b, b)) - c * 2 * a
        drives.forEach(({ p, pin, k, i }) => {
          p.rotation.z = phi + (c - k) * PI
          pin.position.z = -i * (0.071 + 0.202 * clamp(1 - (abs(u) - b) / 0.16, 0, 1))
        })
      },
      labels: [tag('拨头', drives[1].p, r, 0, 0.169, -1), tag('交错销列', w, 0, 0, 0.722)],
      metric: '每圈前进 ' + round(360 / N, 1) + '°',
    }
  }
)

const segment = model(
  211,
  '间歇',
  '扇齿整周分度',
  '输入一圈 → 间歇一圈',
  '主动轮只保留一段齿，经过小轮时让它快速转过一整圈，接着进入停歇。',
  '改变小轮齿数，比较啮合时长和瞬时速比。交接端留出两侧退齿余量，模型按理想分度角定位，省略附加导钩和锁止曲面。',
  [range('小轮齿数', 12, 22, 2, 16, ' 齿'), range('大轮分度齿数', 30, 44, 2, 36, ' 齿')],
  (g, [n, N]) => {
    const m = 3.792 / N,
      r = (m * n) / 2,
      R = (m * N) / 2,
      h = -2.263
    bench(g, h, 7.861, 3.024)
    for (const x of [-R, r]) post(g, x, 0, h, -0.881, 0.547)
    const large = gear(g, r, 0, 0, N, m, orange, { cut: i => abs(i - N / 2) < n / 2 - 1.72 })
    const small = gear(g, -R, 0, 0, n, m, iron)
    sector(
      large,
      brass,
      0,
      0,
      0.291,
      R - 0.176,
      R - 0.313,
      PI + (n * PI) / N,
      3 * PI - (n * PI) / N,
      0.137,
      0.006
    )
    disc(small, orange, r * 0.509, 0, 0.31, 0.087, 0.172)
    return {
      move(t) {
        const phi = mod(t + PI) - PI,
          j = floor((t + PI) / TAU)
        large.rotation.z = t
        small.rotation.z = PI / n - TAU * j - clamp((phi * N) / n, -PI, PI)
      },
      labels: [tag('缺齿轮', large, 0, 0, 0.633), tag('分度轮', small, 0, 0, 0.622, -1)],
      metric: '停歇 ' + round(100 * (1 - n / N), 1) + '%',
    }
  },
  { angle: 327 }
)

const alternating = model(
  216,
  '齿轮',
  '内外缺齿轮交替传动',
  '单向旋转 → 慢进快退',
  '中间小轮有时接触外齿，有时接触内齿。两圈齿共用输入轴，轮齿却只分布在各自的工作区。',
  '内啮合和外啮合的转向相反。接触大齿圈时，同样的主动盘转角会扫过更多齿，因此回程更快。端部留出换向空隙，忽略交接时的惯性。',
  [pick('快慢比', ['3 ∶ 1', '2 ∶ 1'])],
  (g, [k]) => {
    const N = k ? 64 : 48,
      p = 16,
      n = N - 2 * p,
      m = 4.182 / N,
      R = (N * m) / 2,
      X = ((n + p) * m) / 2
    const a = (N / (N + n)) * PI,
      h = -2.687
    bench(g, h, 5.96, 3.818)
    post(g, 0, 0, h, -1.341, 0.382)
    post(g, X, 0, h, 0.967, 1.317)
    const carrier = group(g)
    pulley(carrier, 0, 0, -0.737, 2.247, dark, 0.162, 6)
    ring(carrier, iron, 0, 0, -0.431, R + 0.222, R + 0.109, 0.46)
    const outer = annulus(carrier, 0, 0, 0, N, m, iron, {
      cut: j => abs(j - N / 2) < ((PI - a) * N) / TAU - 1.812,
    })
    gear(carrier, 0, 0, 0, n, m, orange, { cut: j => min(j, n - j) < (a * n) / TAU - 1.812 })
    ring(carrier, iron, 0, 0, -0.393, 0.173, bore, 0.535, 0.008)
    const wheel = gear(g, X, 0, 0, p, m, steel)
    pin(g, X, 0, -0.232, 0.836, bore - 0.015, 0)
    return {
      move(t) {
        const u = mod(t + a) - a
        carrier.rotation.z = t
        wheel.rotation.z = PI / p + (u < a ? (-u * n) / p : (-a * n) / p + ((u - a) * N) / p)
      },
      labels: [tag('小齿轮', wheel, 0, 0, 0.328), tag('内齿圈', outer, -R - 0.164, 0, 0.228, -1)],
      metric: '快慢比 ' + N / n + ' ∶ 1',
    }
  }
)

const stops = model(
  [213, 214],
  '间歇',
  '齿轮限圈器',
  '多圈输入 → 转角限位',
  '两只齿轮上的挡销起初错开。齿数相差很小，转过多圈以后，挡销才会再次接近。',
  '两轮齿数不同时，相邻两次转到啮合线的相位逐圈错开。图 213 是有限齿段的止动，图 214 是齿数差止动。本例把限位范围内的传动合为一组，并在两端自动回转。',
  [
    range('输入齿数', 14, 24, 2, 18, ' 齿'),
    range('齿数差', 1, 3, 1, 1, ' 齿'),
    pick('止动形式', ['挡臂', '半轮缘']),
  ],
  (g, [n, d, k]) => {
    const N = n + d,
      m = 5.824 / (n + N),
      r = (m * n) / 2,
      R = (m * N) / 2,
      h = -2.178
    bench(g, h, 7.526)
    for (const x of [-R, r]) post(g, x, 0, h, -0.806, 0.737)
    const a = gear(g, -R, 0, 0, n, m, orange),
      b = gear(g, r, 0, 0, N, m, iron)
    const A = arm(a, dark, r, 0.4, 0.169, 0.116, { holes: [[0, 0, bore]], bush: false, flat: true })
    const B = arm(b, brass, R, 0.668, 0.163, 0.115, { holes: [[0, 0, bore]], bush: false, flat: true })
    B.rotation.z = PI - PI / N - (N % 2 ? PI : 0)
    if (k) {
      sector(a, dark, 0, 0, 0.413, r - 0.036, r - 0.231, PI * 0.48, PI * 1.52, 0.146)
      for (const sign of [-1, 1]) disc(a, steel, ...xy(0, 0, r - 0.211, PI + sign * 0.974), 0.268, 0.075, 0.143)
    }
    for (const [p, q] of [
      [A, r],
      [B, R],
    ])
      disc(p, steel, q, 0, 0.051, 0.115, 0.124)
    const limit = floor((N - 1) / d)
    return {
      move(t) {
        const u = (limit * TAU - 0.88) * (0.5 - 0.5 * cos(t)) + 0.44
        a.rotation.z = u
        b.rotation.z = meshAngle(u, n, N)
      },
      labels: [tag('挡销', A, r, 0, 0.176, -1), tag('限位臂', B, R * 0.738, 0, 0.083)],
      metric: '演示范围约 ' + limit + ' 圈',
    }
  },
  { presets: { 213: [16, 2, 1], 214: [18, 1, 0] }, aliases: { 213: '齿段止动', 214: '差齿限圈器' } }
)

const comb = model(
  [217, 218],
  '凸轮',
  '精梳机间歇送辊',
  '凸轮往复 → 退回与进给',
  '心形槽驱动摆杆。送辊先后退三分之一圈，再前进三分之二圈，随后停下等待下一次送入。',
  '图 217 是输入凸轮，218 是同一机构的输出轮和拨钩。橙色盘上的槽分三段，最后一段让拨杆回到初始位置而滚筒保持不动。模型把拨钩和中间连杆展开在正面便于观察。',
  [range('停歇占比', 16, 42, 1, 26, '%'), range('辊径', 1.338, 2.591, 0.001, 2.123)],
  (g, [v, D]) => {
    const x = -1.83,
      X = 1.986,
      H = -2.347
    bench(g, H, 7.984, 3.824)
    for (const q of [x, X]) post(g, q, 0, H, -1.217, 0.926)
    const stop = 1 - v / 100
    const law = u =>
      u < stop / 3
        ? -smooth((u * 3) / stop)
        : u < stop
          ? -1 + 2 * smooth(((u - stop / 3) * 1.5) / stop)
          : 1 - smooth((u - stop) / (1 - stop))
    const curve = polar(t => 1.15 + 0.442 * law(mod(-t) / TAU), 500)
    const cam = groovedDisk(g, x, 0, 0, 1.9, curve, 0.102)
    const roller = pulley(g, X, 0, -0.216, D / 2, iron, 0.831, 6)
    for (let j = 0; j < 6; j++)
      disc(roller, brass, D * 0.409 * cos((j * PI) / 3), D * 0.409 * sin((j * PI) / 3), 0.465, 0.082, 0.11)
    const lever = connecting(g, orange, 1.004, 0.598)
    lever.position.x = X
    const tie = group(g)
    const stem = box(tie, steel, 0, 0, 0.442, 1, 0.154, 0.137)
    disc(lever, brass, 1.004, 0, -0.16, 0.088, 0.237)
    const stud = pin(g, 0, 0, -0.126, 0.548, 0.074)
    return {
      move(t) {
        const u = mod(t) / TAU,
          f = law(u)
        cam.rotation.z = t
        lever.rotation.z = PI + (f * TAU) / 3
        roller.rotation.z = ((floor(t / TAU) + (u < stop ? f : 1)) * TAU) / 3
        const p = [x + 1.15 + 0.442 * f, 0],
          q = xy(X, 0, 1.004, lever.rotation.z)
        place(stud, p)
        place(tie, p, angle(p, q))
        stem.scale.x = dist(p, q) - 0.201
        stem.position.x = dist(p, q) / 2
      },
      labels: [tag('心形槽', cam, -1.16, 0.784, 0.152, -1), tag('送辊', roller, 0, 0, 0.417)],
      metric: '每周期净进给 120°',
    }
  },
  {
    views: { 217: '正面', 218: '立体' },
    angles: { 218: 190 },
    aliases: { 217: '精梳心形凸轮', 218: '精梳槽轮拨钩' },
  }
)
export default [doubleCam, segment, alternating, stops, comb]
