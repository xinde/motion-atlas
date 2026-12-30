import {
  model,
  range,
  orange,
  teal,
  iron,
  group,
  box,
  bright,
  rodY,
  dark,
  brass,
  steel,
  paint,
  mod,
  TAU,
  floor,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, blue, copper, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 13,
  modern: true,
  cat: '间歇',
  facets: {
    motion: ['直线 → 直线', '旋转 → 间歇'],
    purpose: ['切换与联锁', '锁定与释放'],
    scene: ['办公文具'],
  },
  title: '多色笔换芯锁架',
  type: '直线 → 直线',
  desc: '一个推钮落位时，共用释放环把上一个推钮顶回。',
  detail:
    '按顺序选择不同笔芯。横向释放架先退出，再由上一根笔芯复位，下一根才能落下。此处把环形排列沿圆周展开。',
  english: {
    title: 'Multi-pen selector',
    summary: 'Pressing a selector releases the previously latched refill.',
    detail:
      'The cylindrical mechanism is unrolled into neighboring channels. The shared catch withdraws before the previous refill rises, then captures the next one.',
  },
  keywords: '笔芯数 锁止高度',
  angle: 82,
  controls: [range('笔芯数', 2, 5, 1, 4), range('锁止高度', 0.53, 1.08, 0.05, 0.88)],
  build(g, [n, depth]) {
    const step = 0.84
    panel(g, step * n + 1.381, 5.789)
    const colors = [blue, orange, teal, iron, copper]
    const rods = Array.from({ length: n }, (_, i) => {
      const x = (i - (n - 1) / 2) * step
      const o = group(g, x, 0, 0.165)
      box(o, colors[i], 0, 1.92, 0, 0.48, 0.823, 0.282)
      box(o, bright, 0, 0.124, 0, 0.181, 3.072, 0.224)
      rodY(o, dark, 0, -1.55, 0, 0.059, 0.323)
      box(o, brass, 0.162, 1.393, 0, 0.278, 0.163, 0.259)
      box(g, iron, x - 0.41, 0.59, 0.157, 0.082, 3.52, 0.291)
      return o
    })
    const catchBar = group(g)
    box(catchBar, steel, 0, 1.266 - depth, 0.411, n * step + 0.195, 0.194, 0.122)
    for (const o of rods) box(catchBar, orange, o.position.x + 0.265, 1.446 - depth, 0.411, 0.106, 0.31, 0.147)
    for (const y of [-1.15, -0.772]) box(g, paint, 0, y, 0.411, n * step + 0.118, 0.189, 0.173)
    return rig(
      t => {
        const v = (mod(t, TAU) * n) / TAU,
          k = floor(v),
          u = v - k
        catchBar.position.x = 0.239 * (smooth(phase(u, 0, 0.19)) - smooth(phase(u, 0.743, 0.957)))
        rods.forEach(
          (o, i) =>
            (o.position.y =
              -depth *
              (i === k
                ? 1 - smooth(phase(u, 0.19, 0.44))
                : i === (k + 1) % n
                  ? smooth(phase(u, 0.457, 0.743))
                  : 0))
        )
      },
      tag('释放架', catchBar, 0.14, 1.266 - depth, 0.09),
      tag('换芯滑钮', rods[0], 0, 2, 0.15, -1)
    )
  },
})
