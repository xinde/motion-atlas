import {
  model,
  range,
  bench,
  group,
  PI,
  path,
  xy,
  disc,
  dark,
  hole,
  plate,
  teal,
  orange,
  brass,
  strut,
  mix,
  deg,
  cos,
  sin,
  place,
  rotate,
  tag,
} from '../lib/solid.js'
import { visual } from '../lib/flow.js'
import { laser, cyan } from '../lib/assemblies/optics.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 28,
  cat: '折展结构',
  facets: {
    motion: ['柔性变形', '摆动 → 摆动'],
    purpose: ['折叠与展开', '行程调节'],
    scene: ['微机电', '教学演示'],
    also: ['弹性结构'],
  },
  title: '负泊松比旋转方格',
  type: '柔性变形',
  desc: '把一排方片向两边拉开，垂直方向也一起变宽。每片方片都保持原来的尺寸。',
  detail:
    '相邻方片反向转动，在角点通过转轴连接。阵列的行距和列距由同一个几何投影决定，变化比例相同。模型取理想旋转单元，省去微结构中的细小弹性铰链和失稳过程。',
  tryIt: [
    '切到俯视图，同时观察左右、前后两组标记。展开到最大时，看面积增加了多少。',
    'In Top view, follow both pairs of edge markers. Compare the area gain at full extension with the folded state.',
  ],
  reading: [
    {
      label: 'Deployable 3D architectures · Nature Communications (2026)',
      url: 'https://doi.org/10.1038/s41467-026-76052-y',
    },
  ],
  english: {
    title: 'Rotating-square auxetic',
    summary: 'Pulling this square lattice apart also makes it wider in the perpendicular direction.',
    detail:
      'Neighboring rigid tiles counter-rotate about shared corners. The row and column pitches are the same projection and grow together. The ideal hinge model omits microscale buckling and elastic necks.',
    keywords: 'auxetic lattice|negative Poisson ratio',
  },
  keywords: '负泊松比 拉胀材料 超材料',
  angle: 104,
  viewDirection: [2, 15, 7],
  controls: [
    range('方格排数', 3, 5, 1, 4),
    range('小方片边长', 0.78, 1.06, 0.02, 0.94),
    range('展开转角', 26, 44, 1, 38, '°'),
  ],
  build(g, [n, side, limit]) {
    const size = n * side * 1.512 + 0.682
    bench(g, -0.462, size, size)
    const rack = group(g, 0, -0.462, 0)
    rack.rotation.x = -PI / 2
    const tiles = []
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const s = (i + j) % 2 ? 1 : -1,
          z = s > 0 ? 0.265 : 0.097
        const square = group(rack, 0, 0, z)
        const a = side * 0.5
        const outline = path([
          [-a, -a],
          [a, -a],
          [a, a],
          [-a, a],
        ])
        for (let k = 0; k < 4; k++) {
          const p = xy(0, 0, side * 0.707106781, PI / 4 + (k * PI) / 2)
          // Solid corner pads carry the offset pin above the plate.
          disc(square, dark, p[0] * 0.741, p[1] * 0.741, s * 0.066, 0.046, 0.013, 16)
        }
        hole(outline, 0, 0, 0.172 * side)
        plate(square, s > 0 ? teal : orange, outline, 0, 0, 0, 0.108, 0)
        const pins = []
        if (i + 1 < n) pins.push({ dx: a, dy: -s * a, o: disc(rack, brass, 0, 0, 0.181, 0.048, 0.044, 18) })
        if (j + 1 < n) pins.push({ dx: s * a, dy: a, o: disc(rack, brass, 0, 0, 0.181, 0.048, 0.044, 18) })
        tiles.push({ i, j, s, square, pins })
      }
    const marks = [0, 1].map(i => visual(strut(rack, i ? laser : cyan, [0, 0, 0], [1, 0, 0], 0.014)))
    const start = 0.09
    let gain
    return measured(
      (t, u) => {
        const a = mix(start, limit * deg, u),
          D = side * (cos(a) + sin(a))
        gain = ((D / (side * (cos(start) + sin(start)))) ** 2 - 1) * 100
        for (const { i, j, s, square, pins } of tiles) {
          const x = D * (i - (n - 1) / 2),
            y = D * (j - (n - 1) / 2)
          place(square, [x, y], s * a)
          for (const { dx, dy, o } of pins) {
            const [px, py] = rotate([dx, dy], s * a)
            o.position.set(x + px, y + py, 0.181)
          }
        }
        const L = 0.5 * n * D
        marks[0].join([-L, -L - 0.105, 0.032], [L, -L - 0.105, 0.032])
        marks[1].join([-L - 0.105, -L, 0.032], [-L - 0.105, L, 0.032])
      },
      '单元面积增幅',
      () => gain,
      '%',
      tag('转动方片', tiles[n - 1].square, 0.227, 0.163, 0.088, -1),
      tag('共用角点', tiles[n * (n - 2)].pins[0].o, 0, 0, 0.115),
      tag('横向增幅', marks[0], 0, 0, 0.041, 1, 1)
    )
  },
})
