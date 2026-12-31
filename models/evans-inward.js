import { model, range, xy, sin, crossing, between } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 38,
  classicTopic: 2,
  cat: '连杆',
  facets: { motion: ['曲线轨迹', '摆动 → 摆动'], purpose: ['导向与支承'], scene: ['教学演示'] },
  title: '埃文斯内伸导杆',
  type: '曲线轨迹',
  desc: '两根近似垂直的摆杆把内伸点约束在狭窄竖带内。',
  detail: '一端近似水平运动，另一端近似竖直运动。连杆从中间铰点向内延伸，部分抵消横向误差。',
  tryIt: ['调反向延伸，观察轨迹向哪一边弯。', 'Adjust the extension and watch which way the trace bends.'],
  reading: [
    {
      label: 'Artobolevsky № 663 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=126',
    },
    {
      label: 'Artobolevsky № 664 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=126',
    },
  ],
  english: {
    title: 'Evans inward extension',
    summary: 'Nearly perpendicular rockers guide an inward extension along a narrow vertical strip.',
    detail:
      'One tip moves mostly sideways and the other vertically. Extending through the middle joint compensates lateral error.',
    keywords: '',
  },
  keywords: 'A663 A664 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('摇臂长度', 2, 2.6, 0.01, 2.3), range('反向延伸', 0.86, 1.26, 0.01, 1.04)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        D = [3.08, -a],
        B = xy(0, 0, 1.32, 0.39 * sin(t)),
        C = crossing(B, D, 1.76, a)
      return { A, B, C, D, P: between(B, C, -b / 1.76) }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['PCB', 2],
        ['DC', 1],
      ],
      {
        fixed: 'AD',
        trace: 'P',
        labels: [
          ['A', '横臂支点', -1],
          ['P', '内伸端'],
        ],
        readout: ['横向偏差', p => p.P[0] - (1.32 - b)],
      }
    )
  },
})
