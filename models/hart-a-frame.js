import { model, range, xy, sin, deg, crossing, between, teal } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 6,
  classicTopic: 2,
  cat: '连杆',
  facets: {
    motion: ['摆动 → 直线', '曲线轨迹'],
    purpose: ['导向与支承', '轨迹绘制'],
    scene: ['教学演示', '测绘制图'],
  },
  title: '哈特 A 型直线机构',
  type: '摆动 → 直线',
  desc: '用风筝形四杆和一对延长臂，同时生成两条互相垂直的精确直线。',
  detail: '两组等长杆闭合后，描杆两端分别落在机架线上和它的垂线上。为避开共线分支，仅演示一段工作行程。',
  tryIt: [
    '沿底板侧边看两支描针，比较各自轨迹与固定轴连线。',
    'View along the base and compare the two pen paths with the ground line.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 708 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16503023&mainNaviState=browsen.images.viewer',
    },
    {
      label: 'Artobolevsky № 708 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=138',
    },
  ],
  english: {
    title: 'Hart’s A-frame',
    summary: 'A kite linkage with extended arms produces two perpendicular exact lines.',
    detail:
      'Equal pairs constrain the tracer ends to the ground line and its normal. The working arc avoids the collinear branch.',
    keywords: 'hart exact straight line',
  },
  keywords: '哈特六杆 A708 A708 阿尔托博列夫斯基 Artobolevsky',
  angle: 146,
  controls: [range('内杆长度', 1.23, 1.42, 0.01, 1.34), range('工作摆幅', 12, 24, 1, 21, '°')],
  build(g, [b, stroke]) {
    const d = 2.49,
      k = (d * d) / (d * d - b * b)
    function solve(t) {
      const A = [0, 0],
        D = [d, 0],
        B = xy(0, 0, b, (62 + stroke * sin(t)) * deg)
      const C = crossing(B, D, b, d, 1),
        E = between(A, B, k),
        G = between(D, C, k)
      return { A, B, C, D, E, G, F: [0, 2 * E[1]], H: [2 * E[0], 0] }
    }
    return diagram(
      g,
      solve,
      [
        ['AEB', 2],
        ['BC', 0],
        ['DGC', 1, blue],
        ['GF', 3],
        ['FHE', 4, teal],
      ],
      {
        fixed: 'AD',
        trace: 'FH',
        labels: [
          ['F', '垂直描针', -1],
          ['H', '水平描针'],
        ],
        readout: ['纵向行程', p => p.F[1]],
      }
    )
  },
})
