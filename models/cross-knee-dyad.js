import { model, range, xy, sin, crossing, between } from '../lib/solid.js'
import { localPoint, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 41,
  classicTopic: 6,
  cat: '连杆',
  facets: { motion: ['曲线轨迹', '摆动 → 摆动'], purpose: ['运动合成', '轨迹绘制'], scene: ['教学演示'] },
  title: '折臂三角板六杆',
  type: '曲线轨迹',
  desc: '从摇臂和连架三角板的活动端引出一组肘杆。',
  detail: '驱动臂只摆过工作区间，三角板上的延伸点和另一端短臂共同决定外膝点位置。',
  tryIt: ['改变短臂偏距，对比内外拐点。', 'Vary the tab offset and compare the two turning points.'],
  reading: [
    {
      label: 'Artobolevsky № 593 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=113',
    },
  ],
  english: {
    title: 'Moving-knee six-bar',
    summary: 'A rocker tab and a floating plate carry an auxiliary elbow.',
    detail:
      'Within the operating swing the extended plate and side tab determine the outer knee by circle intersection.',
    keywords: '',
  },
  keywords: 'A593 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('膝点偏距', 0.41, 0.85, 0.01, 0.58), range('副杆长度', 1.32, 1.72, 0.01, 1.5)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        D = [2.76, 0],
        B = xy(0, 0, 2.45, 1.23 + 0.39 * sin(t)),
        C = crossing(B, D, 2.17, 1.94, 1),
        E = localPoint(B, C, 0.45, 0.43),
        G = localPoint(D, C, 1.18, -a / 1.94),
        F = crossing(E, G, b, 1.55),
        P = between(G, F, 1.34)
      return { A, B, C, D, E, G, F, P }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BCE', 2],
        ['DCG', 1],
        ['EF', 3],
        ['GPF', 4],
      ],
      {
        fixed: 'AD',
        trace: 'EP',
        labels: [
          ['E', '中间描点', -1],
          ['P', '外伸描点'],
        ],
        readout: ['描点高度', p => p.E[1]],
      }
    )
  },
})
