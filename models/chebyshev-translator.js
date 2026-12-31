import {
  model,
  pick,
  range,
  xy,
  deg,
  sin,
  sqrt,
  dist,
  atan2,
  PI,
  teal,
  brass,
  steel,
  orange,
} from '../lib/solid.js'
import { sum, difference, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 3,
  classicTopic: 1,
  cat: '连杆',
  facets: { motion: ['摆动 → 摆动', '曲线轨迹'], purpose: ['导向与支承'], scene: ['教学演示', '机床'] },
  title: '切比雪夫平移导杆',
  type: '摆动 → 摆动',
  desc: '交叉臂让中点走出一段近似直线，加上平行杆就能让一整根杆保持方向。',
  detail: '两臂等长，中间短杆的中点在工作段内高度变化很小。追加的两组平行四边形把固定边的方向传递给输出杆。',
  tryIt: [
    '切到追加平行杆，比较两条轨迹，再从侧面看交叉臂的间距。',
    'Add the parallel links, compare both traces, then inspect the crossed arms from the side.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 653 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=121',
    },
    {
      label: 'Artobolevsky № 718 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16527023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Chebyshev translating link',
    summary: 'Crossed arms guide a midpoint. Parallel links extend the motion to a whole bar.',
    detail:
      'Equal arms keep midpoint height nearly constant over the working stroke. Two parallelograms transfer the orientation of a fixed side to the output.',
    keywords: 'parallel motion',
  },
  keywords: '交叉四杆 近似直线 A653 A718 阿尔托博列夫斯基 Artobolevsky',
  angle: 35,
  controls: [pick('导向演变', ['交叉四杆', '追加平行杆'], 1), range('摆幅', 21, 38, 1, 33, '°')],
  build(g, [mode, span]) {
    function solve(t) {
      const A = [-1.2, 0],
        D = [1.2, 0],
        v = xy(0, 0, 0.6, span * deg * sin(t)),
        w = sum(D, v)
      const E = xy(0, 0, sqrt(9 - dist([0, 0], w) ** 2), atan2(w[1], w[0]) + PI / 2),
        B = sum(E, v),
        C = difference(E, v)
      const delta = [0, 1.19]
      return { A, D, B, C, E, ...(mode ? { H: sum(A, delta), G: sum(B, delta), F: sum(E, delta) } : {}) }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BCE', 2],
        ['DC', 1],
        ...(mode
          ? [
              ['HG', 4, teal],
              ['BG', 5, brass],
              ['GF', 6, steel],
              ['EF', 3, orange],
            ]
          : []),
      ],
      {
        fixed: mode ? 'ADH' : 'AD',
        trace: mode ? 'EF' : 'E',
        labels: [
          ['E', '引导中点', -1],
          ['B', '交叉臂端', 1, 1],
        ],
        readout: ['中点高度', p => p.E[1]],
      }
    )
  },
})
