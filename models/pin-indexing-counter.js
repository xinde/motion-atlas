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
  disc,
  sector,
  iron,
  steel,
  brass,
  dark,
  orange,
  bright,
} from '../lib/solid.js'
import { floorTurn } from '../lib/motion.js'

export default model({
  refs: [65, 70, 71],
  cat: '间歇',
  facets: { motion: ['旋转 → 间歇'], purpose: ['计数与测量', '分度'], scene: ['仪器仪表', '自动化'] },
  title: '拨销分度计数器',
  type: '连续旋转 → 逐格计数',
  desc: '主动盘每转一周，拨销推过一根圆柱销。止动件在两次拨动之间限制计数盘的位置。',
  detail:
    '观察拨销进入和退出工作区的时刻。图 65 用止动臂，图 70 和 71 将止动轮缘布置在销列的不同位置。示例在接合前后加了短暂的退销行程，便于分辨接触点。',
  english: {
    title: 'Pin indexing counter',
    summary:
      'Each revolution brings the drive pin against one peg. A stop holds the counting disc between advances.',
    detail:
      'Watch where the pin enters and leaves the working arc. Fig. 65 uses a stop arm. Figs. 70 and 71 place a locking rim on different sides of the row of pegs. A brief pin retraction before and after engagement makes the contacts easier to see.',
    aliases: { 65: 'Lever stop counter', 70: 'Outer rim counter', 71: 'Inner rim counter' },
  },
  controls: [range('计数盘销数', 9, 12, 1, 12, ' 个'), pick('止动方式', ['止动臂', '外挡圈', '内挡圈'])],
  aliases: { 65: '拨杆止动计数器', 70: '外挡圈计数器', 71: '内挡圈计数器' },
  presets: { 70: [11, 1], 71: [10, 2] },
  angle: 353,
  build(g, [n, k]) {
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
})
