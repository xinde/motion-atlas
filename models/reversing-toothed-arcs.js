import {
  PI,
  TAU,
  mod,
  min,
  abs,
  pick,
  model,
  group,
  bench,
  post,
  ring,
  pin,
  pulley,
  bore,
  tag,
  steel,
  orange,
  dark,
  iron,
} from '../lib/solid.js'
import { gear, annulus } from '../lib/gears.js'

export default model({
  refs: [216],
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 摆动', '旋转 → 间歇'],
    purpose: ['换向', '变速', '往复驱动'],
    scene: ['机床', '纺织与缝纫'],
    also: ['间歇'],
  },
  title: '内外缺齿轮交替传动',
  type: '单向旋转 → 慢进快退',
  desc: '中间小轮有时接触外齿，有时接触内齿。两圈齿共用输入轴，轮齿却只分布在各自的工作区。',
  detail:
    '内啮合和外啮合的转向相反。接触大齿圈时，同样的主动盘转角会扫过更多齿，因此回程更快。端部留出换向空隙，忽略交接时的惯性。',
  english: {
    title: 'Reversing toothed arcs',
    summary:
      'A pinion alternates between external and internal teeth. Both sectors share a shaft but cover different arcs.',
    detail:
      'External and internal meshes turn the pinion in opposite directions. The larger ring sweeps more teeth past the pinion for the same input angle, giving a faster return. Gaps at the ends allow for reversal. The model ignores inertia during the handoff.',
  },
  controls: [pick('快慢比', ['3 ∶ 1', '2 ∶ 1'])],

  build(g, [k]) {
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
  },
})
