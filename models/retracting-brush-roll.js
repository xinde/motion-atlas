import {
  model,
  range,
  bench,
  disc,
  steel,
  group,
  TAU,
  sector,
  teal,
  iron,
  xy,
  bright,
  orange,
  dark,
  brass,
  box,
  paint,
  atan2,
  sin,
  cos,
  place,
  tag,
} from '../lib/solid.js'
import { pillar, blade, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 29,
  modern: true,
  cat: '凸轮',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 旋转'],
    purpose: ['导向与支承', '往复驱动'],
    scene: ['清洁护理', '家用电器'],
  },
  title: '吸尘器退齿式防缠刷辊',
  type: '旋转 → 直线',
  desc: '偏置内轴使梳齿在清扫侧伸出，在刮板侧退回。',
  detail:
    '刷筒沿中心转动，每根梳齿的一端套在偏置芯上，另一端穿过筒壁的导孔。在清扫侧露得更长，转向刮板后缩回。剖面将导孔与齿根分层显示。',
  english: {
    title: 'Retracting brush roll',
    summary: 'A rotating shell guides teeth around an offset core.',
    detail:
      'Each tooth points from a pivot on the eccentric core to a port on the shell. It projects on the cleaning side and retracts at the scraper. The cutaway separates the port and pivot layers.',
  },
  keywords: '内轴偏距 齿长',
  angle: 23,
  controls: [range('内轴偏距', 0.22, 0.54, 0.02, 0.4), range('梳齿长度', 1.57, 1.81, 0.02, 1.71)],
  build(g, [offset, length]) {
    bench(g, -2.588, 5.625, 3.627)
    pillar(g, 0, -2.588, 0, -0.936, 0.606, 0.661)
    disc(g, steel, 0, 0, -0.433, 1.611, 0.289)
    const roll = group(g)
    const R = 1.57,
      arms = []
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10
      sector(roll, i % 2 ? teal : iron, 0, 0, -0.143, 1.668, 1.449, a + 0.083, a + TAU / 10 - 0.083, 0.241)
      const [x, y] = xy(0, 0, R, a)
      disc(roll, bright, x, y, -0.119, 0.129, 0.289)
      const finger = blade(g, orange, 0, -offset, 0.156, length - 0.249, 0.099, 0.152, false)
      disc(finger, steel, 0, 0, 0.101, 0.048, 0.041)
      arms.push([a, finger])
    }
    disc(g, dark, 0, -offset, -0.102, 0.313, 0.341)
    disc(g, brass, 0, -offset, 0.326, 0.273, 0.067)
    box(g, paint, 0, 1.768, -0.122, 2.217, 0.135, 0.731)
    box(g, iron, 0, 1.983, -0.357, 2.116, 0.294, 0.403)
    return rig(
      t => {
        roll.rotation.z = t
        for (const [a, f] of arms) {
          const b = atan2(R * sin(a + t) + offset, R * cos(a + t))
          place(f, xy(0, -offset, 0.249, b), b)
        }
      },
      tag('偏心芯轴', g, 0, -offset, 0.334, -1),
      tag('回缩梳齿', arms[0][1], length - 0.35, 0, 0.121),
      tag('刮板', g, 0.322, 1.761, 0.255)
    )
  },
})
