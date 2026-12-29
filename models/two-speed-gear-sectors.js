import {
  PI,
  TAU,
  round,
  mod,
  model,
  pick,
  bench,
  post,
  group,
  bore,
  ring,
  tag,
  steel,
  orange,
  iron,
  brass,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'

export default model({
  refs: [223],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速'], scene: ['工业传动', '机床'] },
  title: '双层扇齿变速',
  type: '连续旋转 → 分段变速',
  desc: '两个不同半径的齿段分置前后平面。慢速段退出时，另一层的大齿段接替它。',
  detail:
    '每层的两只齿轮各有自己的齿数比。调节快慢档的比例，观察每个齿段工作的时间。交接端留出退齿间隙，用理想角位移表示切换，未模拟惯性冲击。',
  english: {
    title: 'Two-speed gear sectors',
    summary:
      'Two gear sectors work in separate planes. The larger sector takes over as the slow stage disengages.',
    detail:
      'The sectors differ in radius and each layer has its own tooth ratio. Change the balance between fast and slow drive and compare how long each sector works. The model leaves clearance at the transition and uses ideal angular positions, omitting impact from inertia.',
  },
  controls: [pick('档位组合', ['1∶2 与 2∶1', '2∶3 与 3∶2', '3∶4 与 4∶3'])],
  angle: 101,
  build(g, [k]) {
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
})
