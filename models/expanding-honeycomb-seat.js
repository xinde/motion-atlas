import { model, range, bench, box, teal, deg, sin, cos, tag } from '../lib/solid.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { copper, pine, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 189,
  modern: true,
  cat: '折展结构',
  facets: {
    motion: ['柔性变形', '空间复合运动'],
    purpose: ['折叠与展开', '导向与支承'],
    scene: ['日用器具', '运动器材'],
  },
  title: '承重折叠蜂窝凳',
  type: '柔性变形',
  desc: '粘接纸带拉开形成蜂窝单元，比较张开角与面积变化。',
  detail:
    '相邻纸带交错粘接，拉开后自由段成对张开。每条粘接边在网格中只建一次，节点位置由节距和开角推得。俯看可比较蜂窝宽度以及前后尺寸的变化。',
  english: {
    title: 'Expanding honeycomb seat',
    summary: 'Staggered bonds let paper strips expand into a honeycomb.',
    detail:
      'Each bonded wall is shared by the neighboring cells. Constant strip lengths determine the moving vertices. From above, compare expansion in width with contraction in depth.',
  },
  keywords: '粘接节距 展开角',
  angle: 117,
  controls: [range('粘接节距', 0.43, 0.67, 0.01, 0.55), range('展开角', 32, 69, 1, 58, '°')],
  build(g, [pitch, angle]) {
    bench(g, -1.461, 7.176, 6.655)
    const sides = [],
      seen = new Set()
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 4; col++) {
        const x = 2 * col + (row % 2) - 3.5
        const v = [
          [x, 0, 1],
          [x + 1, 0, 0],
          [x + 1, -1, 0],
          [x, -1, -1],
          [x - 1, -1, 0],
          [x - 1, 0, 0],
        ]
        const p = v.map(([i, k, l]) => [i, k + row - 1, l + row - 1.5])
        for (let i = 0; i < 6; i++) {
          const a = p[i],
            b = p[(i + 1) % 6],
            key = [a.join(), b.join()].sort().join('|')
          if (seen.has(key)) continue
          seen.add(key)
          sides.push({ a, b, o: gridSurface(g, i % 3 === 1 ? copper : pine, 1, 1) })
        }
      }
    const slabs = [-1, 1].map(s => [s, box(g, teal, 0, 0.012, 0, 0.166, 2.891, 3.953, 0.073)])
    return rig(
      (t, u) => {
        const phi = deg * (10 + (angle - 10) * u),
          w = pitch * sin(phi),
          d = pitch * cos(phi)
        function pt([x, z, k], v) {
          return [x * w, 2.853 * v - 1.426, z * pitch + k * d]
        }
        for (const { a, b, o } of sides) o.reshape((v, q) => pt(v ? b : a, q))
        for (const [s, o] of slabs) o.position.x = s * (4.5 * w + 0.107)
      },
      tag('蜂窝芯', sides[12].o, 0, 1.451, 0.117),
      tag('拉伸端板', slabs[1][1], 0, 0.785, 0.387)
    )
  },
})
