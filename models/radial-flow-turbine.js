import {
  PI,
  TAU,
  sin,
  xy,
  model,
  range,
  pick,
  group,
  post,
  bench,
  box,
  ring,
  bore,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { flow } from '../lib/flow.js'
import { wheel, vanes } from '../lib/runner.js'

export default model({
  refs: [434, 435],
  cat: '水轮',
  facets: { motion: ['流体 → 机械运动'], purpose: ['动力转换'], scene: ['风能与水能'] },
  title: '径流式水轮机',
  type: '径向导流 → 转轮旋转',
  desc: '一圈导叶固定，另一圈随轴转动。水从内向外流叫外流式，从外向内流叫内流式。',
  detail:
    '先看橙色转轮在哪里，再沿蓝色流点观察水的路径。外流式把固定导叶放在中心，内流式在外围整流、中心排水。这里把静止件和旋转件在轴向稍微错开，便于看清支承。',
  english: {
    title: 'Radial-flow turbine',
    summary:
      'One ring of vanes stays fixed while the other turns with the shaft. Water flows either outward or inward.',
    detail:
      'Find the orange runner, then follow the blue dots. In outward flow, fixed vanes guide water from the center. In inward flow, the outer vanes direct water toward a central outlet. A small axial offset makes the stationary and rotating supports easier to see.',
    aliases: { 434: 'Fourneyron turbine', 435: 'Warren turbine' },
    keywords: 'radial turbine|water turbine',
  },
  controls: [
    pick('过流方向', ['中心向外', '外缘向内']),
    range('导叶数量', 7, 16, 1, 12, ' 片'),
    range('转轮叶片数', 10, 24, 1, 18, ' 片'),
  ],
  aliases: { 434: '富尔内龙外流水轮机', 435: '沃伦内流水轮机' },
  presets: { 435: [1, 12, 18] },
  keywords: '径流 涡轮 水轮机',
  build(g, [inward, n, m]) {
    const h = -2.513
    bench(g, h, 5.639, 3.416)
    post(g, 0, 0, h, -1.193, 1.044)
    const fixed = group(g),
      p = group(g)
    const inner = inward ? p : fixed,
      outer = inward ? fixed : p
    vanes(inner, 0.511, 1.298, inward ? m : n, -0.445, 0, 0.572, inward ? orange : steel, 0.06)
    vanes(outer, 1.354, 2.067, inward ? n : m, 0.301, 0, 0.574, inward ? steel : orange, 0.064)
    ring(inner, inward ? brass : iron, 0, 0, 0, 0.53, bore, 0.741)
    ring(outer, inward ? iron : orange, 0, 0, 0.055, 2.17, 2.051, 0.74)
    ring(inner, dark, 0, 0, -0.294, 1.311, 1.229, 0.077)
    if (inward) {
      for (const i of [-1, 1]) box(g, dark, 0.932 * i, h + 0.344, 0, 0.268, 0.688, 0.647)
    } else {
      wheel(p, 2.156, 5, 0.521, 0.1, orange, 0.127)
      ring(p, brass, 0, 0, 0.67, 0.267, bore, 0.376)
    }
    const streams = Array.from({ length: 5 }, (_, i) =>
      flow(
        g,
        u => {
          const t = inward ? 1 - u : u
          return [...xy(0, 0, 0.62 + 1.426 * t, (i * TAU) / 5 - 0.5 * sin(PI * t)), 0.346]
        },
        { count: 5, r: 0.043 }
      )
    )
    return {
      move(t) {
        p.rotation.z = -t
        for (const f of streams) f(t * 3)
      },
      labels: [
        tag('转轮', p, inward ? 1.07 : 1.73, 0, 0.354),
        tag('导叶', fixed, inward ? -1.67 : -0.847, 0.277, 0.355, -1),
      ],
    }
  },
})
