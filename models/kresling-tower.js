import {
  model,
  range,
  pick,
  bench,
  xy,
  TAU,
  group,
  polygon,
  teal,
  iron,
  PI,
  box,
  orange,
  rodY,
  paint,
  brass,
  deg,
  sqrt,
  sin,
  cos,
  tag,
} from '../lib/solid.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 27,
  cat: '折展结构',
  facets: {
    motion: ['直线 → 摆动', '摆动 → 直线', '柔性变形'],
    purpose: ['折叠与展开', '行程调节'],
    scene: ['机器人', '建筑与家具'],
    also: ['弹性结构'],
  },
  title: '克雷斯林扭折筒',
  type: '直线 → 摆动',
  desc: '两层三角折纹在轴向压缩时同时扭转。只要把一层的手性反过来，顶盖就能抵消净转角。',
  detail:
    '这里用等半径多边形和一族定长斜边约束每层高度。另一族斜边及面片允许弹性形变。中环和顶盖上的色标显示层间转角如何叠加或抵消。',
  tryIt: [
    '暂停在压缩位置切换手性。保持总高度相同，比较顶盖标线的方向。',
    'Pause during compression and switch chirality. Compare the top mark at the same overall height.',
  ],
  reading: [
    {
      label: 'Topological state transfer in Kresling origami (2022)',
      url: 'https://doi.org/10.1038/s43246-022-00280-0',
    },
  ],
  english: {
    title: 'Kresling origami tower',
    summary: 'Each Kresling cell twists as it shortens. Mirroring one layer cancels the net twist at the top.',
    detail:
      'Each polygon stays at a fixed radius. One family of slant edges sets height while the other folds and panels are allowed to deform. Marks on the rings reveal how the rotations combine.',
    keywords: 'Kresling origami|twist tower',
  },
  keywords: '克雷斯林 旋转折纸 扭转耦合',
  angle: 101,
  controls: [
    range('棱边数', 6, 9, 1, 7),
    range('单层扭转量', 22, 51, 1, 42, '°'),
    pick('折纹手性', ['相反', '相同'], 0),
  ],
  build(g, [n, twist, hand]) {
    bench(g, -2.744, 5.19, 4.754)
    const R = 1.56,
      low = -2.441,
      H = 2.276
    const ringShape = Array.from({ length: n }, (_, i) => xy(0, 0, R + 0.065, (i * TAU) / n))
    const rings = Array.from({ length: 3 }, (_, i) => {
      const p = group(g)
      polygon(p, i === 2 ? teal : iron, ringShape, 0, i === 0 ? 0.183 : 0.138).rotation.x = -PI / 2
      box(p, orange, 0.923, i === 0 ? 0.104 : 0.081, 0, 1.152, 0.052, 0.167, 0.017)
      return p
    })
    rodY(g, paint, 0, -2.623, 0, 1.428, 0.205)
    const layers = [0, 1].map(i =>
      Array.from({ length: n }, (_, k) => {
        const face = gridSurface(g, (i + k) % 2 ? orange : brass, 1, 1)
        face.material.flatShading = true
        return face
      })
    )
    return measured(
      (t, u) => {
        const alpha = twist * deg * u,
          base = 12 * deg,
          theta = base + alpha
        const h = sqrt(H * H - 4 * R * R * (sin(theta / 2) ** 2 - sin(base / 2) ** 2))
        const upper = hand ? 1 : -1
        const positions = [0, theta, theta * (1 + upper)]
        rings.forEach((o, i) => {
          o.position.y = low + i * (h + 0.222)
          o.rotation.y = -positions[i]
        })
        layers.forEach((faces, i) => {
          const bottom = low + i * (h + 0.222) + 0.115
          faces.forEach((face, k) =>
            face.reshape((v, w) => {
              const s = i ? upper : 1
              const a = ((k + s * w) * TAU) / n + positions[i + v]
              return [R * cos(a), bottom + v * h, R * sin(a)]
            })
          )
        })
      },
      '双层总高度',
      () => rings[2].position.y - low,
      '',
      tag('中间扭转环', rings[1], 1.322, 0.098, 0),
      tag('顶盖标记', rings[2], 1.378, 0.137, 0, -1),
      tag('下层折纹', layers[0][1], 0.424, -1.478, 1.056, -1, 1)
    )
  },
})
