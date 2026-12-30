import {
  model,
  range,
  bench,
  group,
  steel,
  orange,
  teal,
  sin,
  min,
  TAU,
  xy,
  deg,
  max,
  mix,
  PI,
  tag,
} from '../lib/solid.js'
import { gridSurface, ribbon } from '../lib/assemblies/flexible.js'
import { rubber, drum, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 187,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['旋转 → 旋转', '柔性变形'],
    purpose: ['减振与缓冲', '导向与支承'],
    scene: ['汽车', '骑行与代步'],
    also: ['传动轮'],
  },
  title: '免充气蜂窝车轮',
  type: '旋转 → 旋转',
  desc: '弹性辐片随轮转动依次进入接地区，观察局部屈曲。',
  detail:
    '弹性辐片随着轮毂依次进入接地带，局部弯曲后离开接地区复原。外胎在地面附近压平，轮毂随载荷降低。轮子在固定观察位置转动，弯曲曲线为几何近似。',
  english: {
    title: 'Airless cellular wheel',
    summary: 'Flexible webs buckle as they enter a flattened tire contact patch.',
    detail:
      'Individual spokes deform and recover as they pass the ground. The hub settles with increasing load. The axis is held in view and local bending is prescribed geometrically.',
  },
  keywords: '辐片倾角 轮载',
  angle: 59,
  controls: [range('辐片倾角', 3, 13, 1, 9, '°'), range('轮载', 0.09, 0.31, 0.01, 0.21)],
  build(g, [incline, load]) {
    bench(g, -2.041, 6.322, 3.325)
    const R = 2.024
    const center = group(g, 0, -load, 0)
    const rim = gridSurface(center, rubber, 161, 4)
    const hub = drum(center, steel, 0, 0, 0, 0.893, 0.866)
    const webs = Array.from({ length: 20 }, (_, i) =>
      ribbon(center, i % 2 ? orange : teal, 0, 0.068, 0.779, 22)
    )
    const radius = (a, r) => (sin(a) < -0.2 ? min(r, (r - load) / -sin(a)) : r)
    rim.reshape((v, w, i, j) => {
      const a = v * TAU,
        r = radius(a, j === 1 || j === 2 ? R : R - 0.176)
      return [...xy(0, 0, r, a), j === 2 || j === 3 ? 0.553 : -0.553]
    })
    return rig(
      t => {
        hub.rotation.z = t
        webs.forEach((o, i) => {
          const a = t + (i * TAU) / webs.length,
            b = a + incline * deg
          const r = radius(b, R - 0.219)
          const buckle = max(0, R - 0.219 - r)
          o.bend(v => xy(0, 0, mix(0.936, r, v), mix(a, b, v) + (0.024 + 0.232 * buckle) * sin(PI * v)))
        })
      },
      tag('柔性辐片', webs[1], 0.191, 1.324, 0.388),
      tag('胎面', rim, -1.739, 0.661, 0.538, -1),
      tag('车轮中心毂', hub, 0, 0, 0.504)
    )
  },
})
