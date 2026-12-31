import { model, range, xy, deg, sin, crossing, between, angle } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 43,
  classicTopic: 6,
  cat: '连杆',
  facets: { motion: ['曲线轨迹', '摆动 → 摆动'], purpose: ['导向与支承'], scene: ['教学演示', '机床'] },
  title: '串接延长杆六杆导向',
  type: '曲线轨迹',
  desc: '两次越过铰点延长杆件，将第一段曲线送进第二个闭环。',
  detail: '每段都靠一根定轴摆杆定位，第二段的伸长量能改变末端横向偏移。',
  tryIt: ['比较两道弧线的弯曲方向。', 'Compare the curvature of both arcs.'],
  reading: [
    {
      label: 'Artobolevsky № 690 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=132',
    },
  ],
  english: {
    title: 'Tandem extension guide',
    summary: 'Two extensions cascade a curve through successive loops.',
    detail: 'A grounded rocker guides each stage. Extending the second rod changes lateral drift.',
    keywords: '',
  },
  keywords: 'A690 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('首级摆幅', 9, 21, 1, 15, '°'), range('末杆延伸', 0.5, 1.2, 0.01, 0.9)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        E = [2, 0],
        F = [4.31, 0.32],
        B = xy(0, 0, 1.74, 1.3 + a * deg * sin(t)),
        C = crossing(B, E, 1.78, 1.65),
        M = between(B, C, 1.53),
        D = crossing(M, F, 1.26, 1.6),
        P = xy(...D, b, angle(M, D))
      return { A, B, C, D, E, F, M, P }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BMC', 2],
        ['EC', 1],
        ['MPD', 4],
        ['FD', 3],
      ],
      {
        fixed: 'AEF',
        trace: 'MP',
        labels: [
          ['M', '中继铰点', -1],
          ['P', '终端描点'],
        ],
        readout: ['描点高度', p => p.M[1]],
      }
    )
  },
})
