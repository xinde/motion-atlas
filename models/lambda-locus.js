import { model, range, xy, crossing, between } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 8,
  classicTopic: 2,
  cat: '连杆',
  facets: { motion: ['曲线轨迹', '旋转 → 摆动'], purpose: ['导向与支承'], scene: ['教学演示'] },
  title: '切比雪夫 λ 导向',
  type: '曲线轨迹',
  desc: '将连杆越过摇杆端延长，描针在闭合曲线的一侧走出近似直线。',
  detail: '曲柄整周回转，两条等长杆相交确定摇杆端。描针的直线度取决于延伸比例，回程会明显抬高。',
  tryIt: [
    '把延伸比例调到两端，对比青色轨迹的平坦区。',
    'Try both extension limits. Compare the flat section of the cyan trace.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 652 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=121',
    },
    {
      label: 'Artobolevsky № 712 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16515023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Chebyshev lambda guide',
    summary: 'Extending the coupler beyond the rocker gives a nearly straight working stroke.',
    detail:
      'Two equal rods locate the rocker tip. The extension sets the straightness of the working section and the lift on return.',
    keywords: 'lambda linkage',
  },
  keywords: '近似直线 A652 A712 阿尔托博列夫斯基 Artobolevsky',
  angle: 147,
  controls: [range('连杆比', 2.35, 2.65, 0.01, 2.5), range('延伸比例', 0.86, 1.14, 0.01, 1)],
  build(g, [scale, ratio]) {
    function solve(t) {
      const A = [0, 0],
        D = [1.6, 0],
        B = xy(0, 0, 0.8, t),
        C = crossing(B, D, 0.8 * scale, 0.8 * scale)
      return { A, B, C, D, E: between(B, C, 1 + ratio) }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BEC', 2],
        ['DC', 1],
      ],
      {
        fixed: 'AD',
        trace: 'E',
        labels: [
          ['E', '延长杆描针'],
          ['B', '短曲柄销', -1],
        ],
        readout: ['描点高度', p => p.E[1]],
      }
    )
  },
})
