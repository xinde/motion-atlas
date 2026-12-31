import { model, range, xy, deg, sin, crossing, between } from '../lib/solid.js'
import { sum, difference, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 45,
  classicTopic: 6,
  cat: '连杆',
  facets: { motion: ['曲线轨迹', '摆动 → 摆动'], purpose: ['导向与支承'], scene: ['教学演示', '机床'] },
  title: '瓦特复梁平行运动',
  type: '曲线轨迹',
  desc: '在对置摇梁外加平行四边形，把运动引向远端。',
  detail: '外侧短边始终跟内侧连杆平行，改变主梁延长比就能放大外端位移。',
  tryIt: ['比较内外两处的竖直行程。', 'Compare vertical travel inside and outside the beam.'],
  reading: [
    {
      label: 'Artobolevsky № 694 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=133',
    },
  ],
  english: {
    title: 'Watt parallel beam',
    summary: 'A parallelogram carries the motion of opposing beams to an outboard joint.',
    detail: 'The outer edge stays parallel to the inner coupler. Extend the top beam for more travel.',
    keywords: '',
  },
  keywords: 'A694 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('梁端倍率', 1.48, 1.97, 0.01, 1.76), range('摆幅', 6, 10, 1, 8, '°')],
  build(g, [a, b]) {
    function solve(t) {
      const A = [-2, 0],
        F = [2, 0.96],
        B = xy(...A, 2, b * deg * sin(t)),
        C = crossing(B, F, 0.96, 2, 1),
        D = between(A, B, a),
        E = sum(D, difference(C, B)),
        P = between(D, E, 0.5)
      return { A, B, C, D, E, F, P }
    }
    return diagram(
      g,
      solve,
      [
        ['ADB', 0],
        ['BC', 2],
        ['FC', 1],
        ['CE', 3],
        ['DEP', 4],
      ],
      {
        fixed: 'AF',
        trace: 'P',
        labels: [
          ['B', '主梁铰点', -1],
          ['P', '副梁中点'],
        ],
        readout: ['描点高度', p => p.P[1]],
      }
    )
  },
})
