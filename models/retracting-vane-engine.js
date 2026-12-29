import {
  T,
  PI,
  TAU,
  cos,
  asin,
  xy,
  model,
  range,
  group,
  post,
  bench,
  box,
  ring,
  bore,
  path,
  plate,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { apertures } from '../lib/assemblies/rotor-housing.js'

export default model({
  refs: [426],
  cat: '活塞',
  facets: { motion: ['流体 → 机械运动', '旋转 → 直线'], purpose: ['动力转换'], scene: ['发动机'] },
  title: '双挡块伸缩叶片机',
  type: '径向伸缩 → 连续回转',
  desc: '两片滑板在转子槽里伸缩，经过左右两处突起时缩回。转到较宽的腔体，叶片又同时伸出。',
  detail:
    '外壳内缘用光滑的双峰曲线表示。每片滑板的行程随当前方位变化，叶片端面距缸壁留有小间隙，避免在过渡段刮碰。',
  english: {
    title: 'Retracting vane engine',
    summary:
      'Two vanes retract into slots in the rotor to pass the side projections. They extend together in the wider spaces.',
    detail:
      'A smooth two-lobed curve represents the inner wall of the casing. Each vane slides according to its angular position, leaving a small clearance at the tip to avoid scraping during the transition.',
  },
  controls: [range('收缩深度', 0.333, 0.69, 0.003, 0.621), range('叶片宽度', 0.084, 0.156, 0.003, 0.126)],

  build(g, [d, w]) {
    const h = -2.439,
      R = 1.984,
      r = R - d - 0.084
    bench(g, h, 5.756)
    post(g, 0, 0, h, -0.904, 0.442)
    ring(g, dark, 0, 0, -0.5, 2.094, bore, 0.112)
    const radius = u => R - d * cos(u) ** 4
    const s = new T.Shape()
    s.absarc(0, 0, R + 0.139, 0, TAU)
    s.holes.push(
      path(
        Array.from({ length: 180 }, (_, i) => xy(0, 0, radius((i * TAU) / 180), (i * TAU) / 180)),
        true
      )
    )
    plate(g, iron, s, 0, 0, 0, 0.694, 0.013)
    for (const x of [-0.961, 0.961]) box(g, paint, x, h + 0.263, 0, 0.371, 0.526, 0.529)
    apertures(g, 1.295, 0.914, -0.442)
    const p = group(g)
    ring(p, dark, 0, 0, -0.308, r, bore, 0.112)
    const slot = asin((w / 2 + 0.026) / 0.345)
    for (const b of [0, PI]) {
      const a = asin((w / 2 + 0.026) / (r - 0.009))
      const q = new T.Shape()
      q.absarc(0, 0, r - 0.009, b + a, b + PI - a)
      q.absarc(0, 0, 0.345, b + PI - slot, b + slot, true)
      q.closePath()
      plate(p, steel, q, 0, 0, 0, 0.429, 0.009)
    }
    ring(p, brass, 0, 0, 0, 0.313, bore, 0.586)
    const blades = [-1, 1].map(() => box(p, orange, 0, 0, 0, 0.907, w, 0.422, 0.029))
    return {
      move(t) {
        p.rotation.z = t
        blades.forEach((o, i) => (o.position.x = (2 * i - 1) * (radius(t) - 0.517)))
      },
      labels: [tag('固定挡块', g, -R + 0.077, 0, 0.35, -1), tag('滑板', blades[1], 0.233, 0, 0.228)],
      metric: '每转经过两处挡块',
    }
  },
})
