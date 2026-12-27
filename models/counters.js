import {
  T,
  hole,
  plate,
  PI,
  TAU,
  cos,
  sin,
  asin,
  atan2,
  acos,
  max,
  abs,
  hypot,
  xy,
  clamp,
  mod,
  place,
  deg,
  group,
  bench,
  post,
  pin,
  model,
  range,
  pick,
  round,
  tag,
  arm,
  pulley,
  ring,
  disc,
  box,
  sector,
  coil,
  bore,
  iron,
  steel,
  brass,
  dark,
  orange,
  bright,
  paint,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { screw } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'

const counter = model(
  [65, 70, 71],
  '间歇',
  '拨销分度计数器',
  '连续旋转 → 逐格计数',
  '主动盘每转一周，拨销推过一根圆柱销。止动件在两次拨动之间限制计数盘的位置。',
  '观察拨销进入和退出工作区的时刻。图 65 用止动臂，图 70 和 71 将止动轮缘布置在销列的不同位置。示例在接合前后加了短暂的退销行程，便于分辨接触点。',
  [range('计数盘销数', 9, 12, 1, 12, ' 个'), pick('止动方式', ['止动臂', '外挡圈', '内挡圈'])],
  (g, [n, k]) => {
    const R = 1.231,
      r = 1.694,
      D = r + R - 0.069,
      x = -D * 0.5,
      X = D * 0.5,
      h = -2.27,
      a = PI / n
    const beta = asin((D * sin(a)) / r) - a,
      e = 0.209
    function contact(t) {
      const b = r * sin(t),
        c = D - r * cos(t),
        d = hypot(b, c)
      return PI - atan2(b, c) - acos(clamp((d * d + R * R - e * e) / (2 * d * R), -1, 1))
    }
    bench(g, h, 7.491, 3.521)
    post(g, x, 0, h, -1.344, -0.331)
    post(g, X, 0, h, -1.28, 0.654)
    const A = group(g, x, 0, -0.641),
      plateA = new T.Shape()
    plateA.absarc(0, 0, r + 0.218, 0, TAU)
    hole(plateA, 0, 0, 0.141)
    hole(plateA, r, 0, 0.168)
    for (let i = 0; i < 6; i++) hole(plateA, 1.008 * cos((i * PI) / 3), 1.008 * sin((i * PI) / 3), 0.358)
    plate(A, orange, plateA, 0, 0, 0, 0.36, 0.016)
    const B = pulley(g, X, 0, 0.417, R + 0.209, steel, 0.297)
    const peg = group(A, r, 0, 0)
    disc(peg, bright, 0, 0, 0, 0.133, 0.513)
    for (let i = 0; i < n; i++) {
      const p = xy(0, 0, R, (TAU * i) / n)
      disc(B, brass, ...p, -0.361, 0.068, 0.516)
      disc(B, dark, ...p, -0.623, 0.064, 0.013, 18)
    }
    const atRest = Array.from({ length: n }, (_, i) => {
      const a = contact(-beta) + (TAU * i) / n
      return hypot(D + R * cos(a), R * sin(a))
    }).sort((a, b) => a - b)
    const lock = k === 2 ? atRest[0] + 0.091 : atRest[0] - 0.092
    if (k) {
      sector(A, dark, 0, 0, 0.407, lock + 0.013, lock - 0.013, 1.392, TAU - 1.392, 0.467, 0.003)
    }
    const L = arm(g, iron, 1.24, 0.921, 0.163, 0.127, { bush: false })
    place(L, [-0.374, -1.951], 0.68)
    if (k === 0) {
      post(g, -0.374, -1.951, h, 0.479, 1.053, 0.104, 0.198, 0.218)
      pin(L, 1.24, 0, -0.147, 0.106, 0.09)
    } else g.remove(L)
    return {
      move(t) {
        const u = mod(t + PI) - PI,
          N = floorTurn(t + PI),
          ab = abs(u),
          live = ab <= beta
        const w = live
          ? u
          : Math.sign(u) * (beta + (max(0, ab - beta - 0.154) * (PI - beta)) / (PI - beta - 0.154))
        A.rotation.z = w
        peg.position.z = 0.099 + 0.362 * clamp(1 - (ab - beta) / 0.154, 0, 1)
        B.rotation.z = contact(clamp(w, -beta, beta)) - N * 2 * a
        L.rotation.z = 0.701 - 0.594 * clamp((beta + 0.53 - ab) * 4, 0, 1)
      },
      labels: [tag('拨销', peg, 0, 0, 0.271, -1), tag('计数盘', B, 0, 0, 0.364)],
      metric: '每圈计数 1 格 · ' + round(360 / n, 2) + '°',
    }
  },
  {
    aliases: { 65: '拨杆止动计数器', 70: '外挡圈计数器', 71: '内挡圈计数器' },
    presets: { 70: [11, 1], 71: [10, 2] },
    angle: 353,
  }
)
const floorTurn = t => Math.floor(t / TAU)

const jump = model(
  [64, 66, 67],
  '间歇',
  '越心跳动机构',
  '蜗轮慢转 → 突跳停歇',
  '蜗轮缓慢带动套筒。压簧或配重越过临界位置，套筒便向前跳转，在原地等待拨销追上。',
  '缓慢转动相位，留意蜗轮与跳动件角度之差。图 64 用凸轮和弹力，66 与 67 分别利用摆臂配重和偏重块。为了看清蓄力与释放，进度条表示蜗轮转过的一周，跳转时长采用设定的比例。',
  [
    pick('越心件', ['弹簧凸轮', '摆臂配重', '半圆配重']),
    range('跳转角度', 64, 147, 1, 104, '°'),
    range('释放时间', 4, 19, 1, 9, '%'),
  ],
  (g, [k, jump, d]) => {
    const R = 1.423,
      n = 26,
      m = (2 * R) / n,
      r = 0.441,
      y = 0.172,
      h = -2.558
    bench(g, h, 5.966, 3.775)
    post(g, 0, y, h, -1.327, 1.116)
    const wheel = gear(g, 0, y, -0.458, n, m, iron, {
      helix: (-0.371 * m) / (2 * r * R),
      width: 0.196,
      add: 0.711,
    })
    const axis = lateral(g)
    const worm = screw(axis, brass, 0, y - R - r, -0.0, r - 1.184 * m, r + 0.657 * m, m * PI, 3.35, {
      phase: PI / 2,
      h: bore,
      width: 0.222,
      top: 0.08,
    })
    axis.position.z = -0.458
    pin(axis, 0, y - R - r, -2.746, 2.746)
    for (const i of [-1, 1]) {
      const p = group(g, 0, 0, -0.458)
      bearing(p, 2.309 * i, y - R - r, h)
    }
    const out = group(g, 0, y, 0.553)
    const A = jump * deg,
      f = d * 0.01
    sector(out, dark, 0, 0, -0.357, 0.711, 0.314, 0, TAU - A - 0.341, 0.317, 0.009)
    disc(wheel, brass, 0.51 * cos(0.157), -0.51 * sin(0.157), 0.517, 0.069, 0.614)
    ring(out, iron, 0, 0, -0.105, 0.313, bore, 0.242)
    if (k === 1) {
      const a = arm(out, orange, 1.359, 0, 0.231, 0.18, { holes: [[0, 0, bore]] })
      ballEnd(a)
    } else if (k === 2) {
      sector(out, orange, 0, 0, 0, 1.365, 0.226, -PI / 2, PI / 2, 0.239)
    } else {
      const s = new T.Shape()
      s.absarc(0.396, 0, 0.745, 0, TAU)
      hole(s, 0, 0, 0.129)
      hole(s, 0.396, 0, 0.129)
      plate(out, orange, s, 0, 0, 0, 0.215, 0.008)
      arm(out, orange, 0.396, 0.291, 0.18, 0.118, { bush: false })
      pin(out, 0.396, 0, -0.138, 0.423)
    }
    const shoe = group(g, 0, 0, 0.553)
    const spring = coil(g, brass, [0, 0.74, 0.553], [0, 1.859, 0.553], 0.092, 0.019)
    if (!k) {
      box(g, dark, -1.864, -0.161, 0.558, 0.251, 4.779, 0.221)
      box(g, steel, -0.875, 2.101, 0.558, 2.03, 0.229, 0.247)
      box(shoe, steel, 0, 0.061, 0, 1.501, 0.122, 0.242)
    } else g.remove(spring)
    return {
      move(t) {
        const u = mod(t) / TAU,
          p = 1 - f - A / TAU,
          beta = u <= p ? t : u <= p + f ? t + (A * (u - p)) / f : t + TAU * (1 - u)
        wheel.rotation.z = t + PI / 2 + PI / n
        worm.rotation.z = -t * n
        out.rotation.z = beta + PI / 2 + PI / n
        if (!k) {
          shoe.position.y = y + 0.762 + 0.396 * sin(out.rotation.z)
          spring.join([0, shoe.position.y + 0.165, 0.553], [0, 1.951, 0.553])
        }
      },
      labels: [
        tag('蜗杆', worm, 0, 0, 0, -1, 1),
        tag(k ? '配重' : '跳动凸轮', out, k ? 0.876 : 0.631, 0, 0.137),
      ],
      metric: '突跳角 ' + jump + '° · 停歇 ' + round(jump / 3.6, 1) + '%',
    }
  },
  {
    aliases: { 64: '压簧凸轮跳动', 66: '摆臂配重跳动', 67: '偏重块跳动' },
    presets: { 66: [1, 116, 7], 67: [2, 125, 8] },
  }
)
function ballEnd(a) {
  disc(a, brass, 1.359, 0, 0, 0.331, 0.389)
}

const drop = model(
  [63, 76],
  '间歇',
  '拨钉跳齿计数器',
  '拨钉经过 → 棘轮步进',
  '右盘上的拨钉依次抬起拨杆。拨钉离开后，回位机构使棘轮向前跳一齿。',
  '主动盘可以安装多根拨钉，计数轮每次只推进一个齿距。图 63 用弹簧快速释放，图 76 依靠自重回落。为展示传动次序，把弹性回弹和自由下落换成两种规定的回程曲线。',
  [range('拨钉数', 1, 4, 1, 3, ' 根'), range('棘轮齿数', 14, 23, 1, 18, ' 齿'), pick('回位', ['弹簧', '配重'])],
  (g, [k, n, mode]) => {
    const x = -1.595,
      X = 1.606,
      h = -2.181,
      R = 1.394,
      s = TAU / n
    bench(g, h, 7.206, 3.086)
    post(g, x, 0, h, -0.779, 0.751)
    post(g, X, 0, h, -0.899, -0.011)
    const w = ratchet(g, x, 0, 0, R, n, iron)
    const wheel = pulley(g, X, 0, -0.338, 1.221, orange, 0.402, 4)
    for (let j = 0; j < k; j++) {
      const a = (TAU * j) / k
      disc(wheel, brass, 1.029 * cos(a), 1.029 * sin(a), 0.347, 0.108, 0.321)
    }
    const p = ratchetPawl(g, w, 0, brass)
    const bar = arm(g, steel, 2.406, 0.519, 0.188, 0.154, { bush: false })
    bar.position.x = x
    disc(bar, iron, R + 0.164, 0, -0.13, 0.08, 0.318)
    disc(bar, dark, 2.406, 0, -0.134, 0.173, 0.232)
    const stand = group(g, x, 0, 0.555)
    const back = arm(bar, iron, 0.917, 0.007, 0.164, 0.139, { bush: false })
    back.rotation.z = PI
    if (mode) disc(back, brass, 0.917, 0, 0, 0.266, 0.274)
    else {
      box(stand, paint, -0.887, -1.762, -0.028, 0.278, 0.83, 0.241)
    }
    const spring = mode
      ? null
      : coil(g, brass, [x - 0.915, -1.31, 0.554], [x - 0.915, 0.103, 0.554], 0.104, 0.014, 10)
    return {
      move(t) {
        const u = mod(k * (t - PI)) / TAU,
          whole = floorTurn(k * (t - PI)),
          end = mode ? 0.423 : 0.245
        const rise = u < 0.109 ? 0 : u < end ? 0.5 - 0.5 * cos((PI * (u - 0.109)) / (end - 0.109)) : 1
        const fall = u > 0.793 ? 0.5 - 0.5 * cos((PI * (u - 0.793)) / 0.207) : 0
        const a = s * (rise - fall),
          out = s * (whole + rise)
        wheel.rotation.z = t
        p.set(a, out)
        w.rotation.z = out
        bar.rotation.z = p.rotation.z
        if (spring)
          spring.join(
            [x - 0.887, -1.312, 0.554],
            [x - 0.917 * cos(bar.rotation.z), -0.917 * sin(bar.rotation.z) - 0.211, 0.554]
          )
      },
      labels: [tag('拨钉盘', wheel, 0, 0, 0.36), tag('计数棘轮', w, 0, 0, 0.211, -1)],
      metric: '主动盘每转计 ' + k + ' 次',
    }
  },
  { angle: 49, aliases: { 63: '弹簧跳齿计数器', 76: '重力拨杆计数器' }, presets: { 76: [1, 18, 1] } }
)
export default [jump, counter, drop]
