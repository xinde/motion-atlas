import {
  sin,
  cos,
  sqrt,
  xy,
  face,
  place,
  group,
  model,
  range,
  bench,
  pin,
  box,
  tag,
  orange,
  steel,
  iron,
} from '../lib/solid.js'
import { crankDisk, connecting } from '../lib/linkage.js'

export default model({
  refs: [175],
  cat: '连杆',
  facets: {
    motion: ['直线 → 旋转', '旋转 → 直线'],
    purpose: ['增速', '往复驱动'],
    scene: ['发动机', '工业传动'],
  },
  title: '一程一转曲柄',
  type: '直线往复 ⇄ 倍频旋转',
  desc: '滑道偏在曲柄一侧。每次连杆到达水平极限，就转到另一边，一次完整往复对应两圈曲柄。',
  detail:
    '连杆长度等于偏置与曲柄半径之和，最远位置恰好能水平伸直。模型在这个特殊位置连续切换两条装配支路，实际经过时需要惯性或额外导向。',
  english: {
    title: 'One-turn crank',
    summary:
      'The slide runs to one side of the crank. The rod changes sides at full extension, giving two turns per round trip.',
    detail:
      'The connecting rod length equals the offset plus the crank radius, so the rod can just straighten horizontally at full reach. The model switches continuously between the two possible configurations there. A real mechanism needs momentum or an extra guide to carry it through.',
  },
  controls: [range('曲柄半径', 0.427, 0.864, 0.001, 0.614), range('导轨偏距', 1.84, 2.783, 0.001, 2.32)],

  build(g, [r, d]) {
    const x = -d * 0.5,
      L = r + d,
      H = 2 * sqrt(r * (d + r)) + r + 0.435,
      h = -H - 0.173
    bench(g, h, d + 3.91, 3.308)
    const disk = crankDisk(g, [x, 0], r, h, -0.192, 0.982)
    const rod = connecting(g, steel, L, 0.586)
    const slide = group(g)
    box(slide, orange, 0, 0, 0, 0.328, 0.568, 0.361)
    pin(slide, 0, 0, 0.175, 0.793)
    for (const side of [-1, 1]) box(g, iron, -x + side * 0.283, 0, 0, 0.206, 2 * H + 0.381, 0.423)
    return {
      move(t) {
        const a = 2 * t,
          p = xy(x, 0, r, a)
        const q = [-x, p[1] + 2 * sqrt(r * (d + r * sin(t) ** 2)) * cos(t)]
        disk.rotation.z = a
        place(slide, q)
        face(rod, p, q)
      },
      labels: [tag('曲柄', disk, r, 0, 1.066, -1), tag('滑座', slide, 0, 0, 0.874)],
      metric: '每次往复 · 曲柄 2 圈',
    }
  },
})
