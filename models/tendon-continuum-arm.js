import {
  model,
  range,
  bench,
  rodY,
  dark,
  xy,
  PI,
  group,
  T,
  TAU,
  hole,
  plate,
  steel,
  orange,
  brass,
  teal,
  V,
  deg,
  sin,
  tag,
} from '../lib/solid.js'
import { cord } from '../lib/bands.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 86,
  modern: true,
  cat: '索传动',
  facets: {
    motion: ['柔性变形', '空间复合运动'],
    purpose: ['导向与支承', '推进与操舵'],
    scene: ['机器人'],
    also: ['弹性结构'],
  },
  title: '多段连续体机械臂',
  type: '柔性变形',
  desc: '环形导向片上的多根拉索改变长度差，形成可弯曲的脊柱。',
  detail:
    '两段脊柱各按恒定曲率弯曲。导向片沿中心线法面布置，外侧拉索走过的长度大于内侧。转动远端拉索方位，可以观察不共面的弯曲。',
  english: {
    title: 'Tendon continuum arm',
    summary: 'Two constant-curvature sections bend in independently oriented planes.',
    detail:
      'Guide discs follow the normal planes of the backbone. Outside tendons travel farther than inside tendons. Rotate the distal pulling direction to create a spatial bend.',
  },
  keywords: '各段曲率 拉索差',
  angle: 87,
  controls: [
    range('近端弯角', -54, 54, 3, 39, '°'),
    range('远端弯角', -63, 63, 3, -48, '°'),
    range('拉索方位', 0, 90, 5, 35, '°'),
  ],
  build(g, [lower, upper, plane]) {
    bench(g, -2.755, 6.029, 4.818)
    rodY(g, dark, 0, -2.597, 0, 0.822, 0.284)
    const discs = [],
      cables = []
    const holes = Array.from({ length: 4 }, (_, i) => xy(0, 0, 0.364, (i * PI) / 2))
    for (let i = 0; i <= 12; i++) {
      const node = group(g)
      const plateShape = new T.Shape()
      plateShape.absarc(0, 0, 0.518, 0, TAU)
      for (const [x, y] of holes) hole(plateShape, x, y, 0.057)
      hole(plateShape, 0, 0, 0.153)
      plate(node, i % 6 ? steel : orange, plateShape, 0, 0, 0, 0.086, 0.006)
      discs.push(node)
    }
    for (const [x, y] of [...holes, [0, 0]])
      cables.push({ x, y, o: cord(g, x || y ? brass : teal, x || y ? 0.026 : 0.123, 72, 8) })
    const Z = V(0, 0, 1),
      Y = V(0, 1, 0)
    const hinge = Y.clone().applyAxisAngle(Z, plane * deg)
    return rig(
      t => {
        const nodes = []
        let p = V(0, -2.384, 0),
          q = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -PI / 2)
        for (let k = 0; k <= 72; k++) {
          nodes.push([p, q])
          if (k % 6 === 0) {
            discs[k / 6].position.copy(p)
            discs[k / 6].quaternion.copy(q)
          }
          const angle = ((k < 36 ? lower : upper) * deg * sin(t)) / 36
          const half = new T.Quaternion().setFromAxisAngle(k < 36 ? Y : hinge, angle / 2)
          q = q.clone().multiply(half)
          p = p.clone().addScaledVector(Z.clone().applyQuaternion(q), 4.862 / 72)
          q = q.clone().multiply(half)
        }
        for (const { x, y, o } of cables)
          o.setPath(v => {
            const [p, q] = nodes[Math.round(72 * v)]
            return V(x, y, 0).applyQuaternion(q).add(p).toArray()
          })
      },
      tag('近端导向片', discs[3], 0.39, 0, 0.041, -1),
      tag('远端导向片', discs[10], 0.39, 0, 0.041),
      tag('柔性脊柱', discs[6], 0, 0, 0.136)
    )
  },
})
