import { model, range, xy, PI, sin, crossing } from '../lib/solid.js'
import { sum, difference, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 39,
  classicTopic: 2,
  cat: '连杆',
  facets: { motion: ['摆动 → 摆动', '曲线轨迹'], purpose: ['导向与支承'], scene: ['教学演示', '机床'] },
  title: '科斯季津双长杆导向',
  type: '摆动 → 摆动',
  desc: '平行四边形同步转动两臂，两根长杆在下方交出近直线。',
  detail: '左臂向支点后方等距延伸。两根等长杆的交点沿两端铰点的垂直平分线移动。',
  tryIt: ['增大导向杆长，观察下端描点的曲率。', 'Lengthen the rods to see the effect on curvature.'],
  reading: [
    {
      label: 'Artobolevsky № 700 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=134',
    },
  ],
  english: {
    title: 'Kostitsin paired guide',
    summary: 'A parallelogram synchronizes the arms while two long rods guide a point below.',
    detail:
      'A counterarm projects behind the left pivot. The lower joint stays on the moving perpendicular bisector of the two tips.',
    keywords: '',
  },
  keywords: 'A700 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('双臂半长', 0.64, 0.92, 0.01, 0.76), range('导向长杆', 2.42, 3.03, 0.01, 2.72)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [-1.3, 0],
        D = [1.3, 0],
        v = xy(0, 0, a, PI / 2 + 0.49 * sin(t)),
        B = sum(A, v),
        C = sum(D, v),
        F = difference(A, v),
        E = crossing(F, C, b, b, -1)
      return { A, B, C, D, E, F }
    }
    return diagram(
      g,
      solve,
      [
        ['BFA', 0],
        ['BC', 2],
        ['DC', 1],
        ['FE', 3],
        ['CE', 4],
      ],
      {
        fixed: 'AD',
        trace: 'E',
        labels: [
          ['F', '反向臂', -1],
          ['E', '下交点'],
        ],
        readout: ['描点高度', p => p.E[1]],
      }
    )
  },
})
