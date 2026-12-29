import {
  PI,
  TAU,
  sin,
  cos,
  mod,
  floor,
  xy,
  face,
  ring,
  group,
  plate,
  path,
  hole,
  pin,
  bore,
  arm,
  bench,
  post,
  tag,
  model,
  pick,
  range,
  steel,
  dark,
  orange,
  brass,
  iron,
} from '../lib/solid.js'

export default model({
  refs: [227, 228, 229, 254],
  cat: '带传动',
  facets: {
    motion: ['旋转 → 旋转', '旋转 → 直线'],
    purpose: ['动力传递', '进给'],
    scene: ['输送设备', '农业机械', '工业传动'],
    also: ['传动轮'],
  },
  title: '铰链与链轮',
  type: '链轮转动 → 链条循环',
  desc: '每一节链板长度固定，销轴依次进入链轮缺口。两根平行轴被一条闭合链联在一起。',
  detail:
    '切换侧视，比较交错链板、滚子和带导向挡边的链条。三幅原图展示局部，本例将链条闭合在等大的两只轮上。直线段的高度会略微波动，这是链条的多边形效应。',
  english: {
    title: 'Chain and sprockets',
    summary:
      'Fixed-length links form a loop between parallel shafts. The pins enter the sprocket gaps one by one.',
    detail:
      'Use the side view to compare staggered plates, rollers and guide flanges. The model extends the partial original drawings into a full loop around equal sprockets. The straight runs rise and fall slightly because the links form a polygon around each sprocket.',
    aliases: {
      227: 'Alternating link plates',
      228: 'Flanged sprocket',
      229: 'Roller chain',
      254: 'Drive sprocket',
    },
    keywords: 'bicycle|roller chain|chain drive',
  },
  controls: [
    range('每轮齿数', 8, 16, 2, 12, ' 齿'),
    range('直线链节', 6, 12, 1, 8, ' 节'),
    pick('链节形式', ['交错链板', '带侧挡边', '滚子链']),
  ],
  aliases: { 227: '交错链板', 228: '挡边链轮', 229: '滚子链轮', 254: '链传动链轮' },
  presets: { 228: [10, 8, 1], 229: [14, 8, 2], 254: [12, 10, 2] },
  keywords: '自行车 链轮链条',
  build(g, [n, N, k]) {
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
})
