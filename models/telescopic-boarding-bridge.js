import {
  model,
  range,
  bench,
  rodY,
  dark,
  group,
  steel,
  box,
  iron,
  disc,
  brass,
  glass,
  teal,
  strut,
  orange,
  mix,
  deg,
  atan2,
  hypot,
  V,
  tag,
} from '../lib/solid.js'
import { roadWheel } from '../lib/assemblies/road.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 166,
  modern: true,
  cat: '折展结构',
  facets: {
    motion: ['空间复合运动', '直线 → 直线'],
    purpose: ['升降', '导向与支承'],
    scene: ['公共交通', '建筑与家具'],
  },
  title: '伸缩登机桥',
  type: '空间复合运动',
  desc: '套筒式廊桥在固定回转厅和可转向行走架之间伸缩俯仰。',
  detail:
    '固定回转厅是廊桥的空间支点，行走架沿弧线转向。根据终点的水平距离和高度差求出俯仰角及套筒伸长量，内节始终保留一段搭接长度。',
  english: {
    title: 'Telescopic boarding bridge',
    summary: 'The bridge slews, telescopes and pitches toward a dock.',
    detail:
      'The terminal pivot is fixed. Horizontal reach and rise determine pitch and sleeve extension, while a steering carriage supports the outer end and the sleeves retain overlap.',
  },
  keywords: '停靠点 高差',
  angle: 127,
  controls: [
    range('停靠距离', 4.56, 6.44, 0.04, 5.84),
    range('停靠高差', -0.83, 1.06, 0.03, 0.55),
    range('停靠方向', -17, 17, 1, 13, '°'),
  ],
  build(g, [reach, level, azimuth]) {
    bench(g, -2.784, 9.917, 6.311)
    const x = -3.302
    rodY(g, dark, x, -2.129, 0, 0.796, 1.246)
    const hub = group(g, x, 0, 0)
    rodY(hub, steel, 0, -1.427, 0, 1.247, 0.113)
    for (const s of [-1, 1]) {
      box(hub, iron, 0, -0.671, 1.092 * s, 0.419, 1.407, 0.227)
      disc(hub, brass, 0, 0, s * 0.949, 0.154, 0.078)
    }
    const bridge = group(g, x, 0, 0)
    const tube = (m, L, w, h) => {
      const o = group(bridge)
      for (const s of [-1, 1]) {
        box(o, m, L / 2, s * h, 0, L, 0.103, 2 * w + 0.136)
        box(o, glass, L / 2, 0, s * w, L, 2 * h, 0.108)
        for (let i = 0; i <= 6; i++) box(o, m, (i * L) / 6, 0, s * w, 0.068, 2 * h, 0.131)
      }
      return o
    }
    const outer = tube(iron, 3.324, 0.841, 0.864),
      inner = tube(teal, 3.727, 0.647, 0.722)
    const truck = group(g)
    for (const z of [-0.706, 0.706]) roadWheel(truck, 0, -2.386, z, 0.381, 0.379)
    box(truck, dark, 0, -2.092, 0, 0.811, 0.151, 1.446)
    const post = strut(g, orange, [0, 0, 0], [0, 1, 0], 0.198)
    return rig(
      (t, u) => {
        const y = level * u,
          D = mix(4.241, reach, u),
          a = azimuth * deg * (2 * u - 1),
          b = atan2(y, D)
        hub.rotation.y = a
        bridge.rotation.set(0, a, b, 'YXZ')
        inner.position.x = hypot(y, D) - 3.727
        const p = V(hypot(y, D) - 0.174, -0.824, 0).applyQuaternion(bridge.quaternion)
        const X = x + p.x,
          Z = p.z
        truck.position.set(X, 0, Z)
        truck.rotation.y = a
        post.join([X, -1.984, Z], [X, p.y, Z])
      },
      tag('外廊筒', outer, 1.633, 0.477, 0.88, -1),
      tag('伸缩内节', inner, 2.826, 0.791, 0.467),
      tag('行走架', truck, 0, -2.173, 0.775, 1, 1)
    )
  },
})
