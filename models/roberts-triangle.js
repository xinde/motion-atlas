import { model, range, xy, sin, sqrt, dist, atan2, PI, angle } from '../lib/solid.js'
import { difference, sum, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 37,
  classicTopic: 2,
  cat: '连杆',
  facets: { motion: ['曲线轨迹', '摆动 → 摆动'], purpose: ['导向与支承'], scene: ['教学演示'] },
  title: '罗伯茨倒三角导向',
  type: '曲线轨迹',
  desc: '两侧摆杆托着一块倒三角板，底尖几乎平移。',
  detail: '对称摆杆等长，短边和机架平行时描针处于行程中央。改变下伸量可比较两种直线误差。',
  tryIt: [
    '拖到行程端点，试着消除描点高度差。',
    'Compare the endpoint height with the middle and trim the pen depth.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 659 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=124',
    },
    {
      label: 'Artobolevsky № 660 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=124',
    },
  ],
  english: {
    title: 'Roberts triangular guide',
    summary: 'Twin rockers carry an inverted triangle whose tip moves almost horizontally.',
    detail: 'The short edge parallels the base at midstroke. Pen depth controls the residual curvature.',
    keywords: '',
  },
  keywords: 'A659 A660 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('底杆半长', 1.3, 1.6, 0.01, 1.5), range('描针下伸', 1.39, 2.05, 0.01, 1.77)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [-a, 0],
        D = [a, 0],
        v = xy(0, 0, 0.74, 0.24 * sin(t)),
        w = difference(D, v),
        M = xy(0, 0, sqrt(4 - dist([0, 0], w) ** 2), atan2(w[1], w[0]) + PI / 2)
      return { A, D, B: difference(M, v), C: sum(M, v), P: xy(...M, b, angle([0, 0], v) - PI / 2) }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BCP', 2],
        ['DC', 1],
      ],
      {
        fixed: 'AD',
        trace: 'P',
        labels: [
          ['B', '左上铰点', -1],
          ['P', '三角板尖'],
        ],
        readout: ['描点高度', p => p.P[1]],
      }
    )
  },
})
