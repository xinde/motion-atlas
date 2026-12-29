import {
  PI,
  TAU,
  cos,
  floor,
  xy,
  range,
  pick,
  model,
  bench,
  post,
  arm,
  disc,
  bore,
  sector,
  tag,
  steel,
  orange,
  dark,
  iron,
  brass,
} from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'

export default model({
  refs: [213, 214],
  cat: '间歇',
  facets: {
    motion: ['旋转 → 旋转', '触发 → 启停'],
    purpose: ['锁定与释放'],
    scene: ['钟表', '仪器仪表'],
    also: ['齿轮'],
  },
  title: '齿轮限圈器',
  type: '多圈输入 → 转角限位',
  desc: '两只齿轮上的挡销起初错开。齿数相差很小，转过多圈以后，挡销才会再次接近。',
  detail:
    '两轮齿数不同时，相邻两次转到啮合线的相位逐圈错开。图 213 是有限齿段的止动，图 214 是齿数差止动。本例把限位范围内的传动合为一组，并在两端自动回转。',
  english: {
    title: 'Geared rotation stop',
    summary:
      'The stop pins on two gears start out of line. A small tooth count difference delays their next encounter.',
    detail:
      'The tooth count difference shifts the relative phase of the pins at the mesh line from one turn to the next. Fig. 213 limits travel with a toothed sector and Fig. 214 uses the difference in tooth counts. Both demonstrations reverse automatically at the stops.',
    aliases: { 213: 'Sector stop', 214: 'Differential gear stop' },
  },
  controls: [
    range('输入齿数', 14, 24, 2, 18, ' 齿'),
    range('齿数差', 1, 3, 1, 1, ' 齿'),
    pick('止动形式', ['挡臂', '半轮缘']),
  ],
  presets: { 213: [16, 2, 1], 214: [18, 1, 0] },
  aliases: { 213: '齿段止动', 214: '差齿限圈器' },
  build(g, [n, d, k]) {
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
})
