import { model, range, xy, crossing, angle, deg } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 47,
  classicTopic: 6,
  cat: '连杆',
  facets: { motion: ['旋转 → 摆动'], purpose: ['行程调节'], scene: ['教学演示', '机床'] },
  title: '移支点六杆调幅器',
  type: '旋转 → 摆动',
  desc: '移动左边支座，改变右边摇杆的摆幅。',
  detail: '曲柄先拉动双杆的公共膝点，长连杆再把膝点运动传到右端。支座调好后锁定。',
  tryIt: ['比较支座最高和最低时的摆幅。', 'Compare the two limits of anchor adjustment.'],
  reading: [
    {
      label: 'Artobolevsky № 598 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=114',
    },
  ],
  english: {
    title: 'Movable-anchor six-bar',
    summary: 'Shifting the left anchor changes the swing at the right.',
    detail: 'The crank drives a knuckle and a long link relays the motion. The anchor locks after adjustment.',
    keywords: '',
  },
  keywords: 'A598 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('支座高度', 0.35, 1.02, 0.01, 0.72), range('短曲柄', 0.39, 0.65, 0.01, 0.53)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        H = [-1.94, a],
        D = [2.37, 0],
        B = xy(0, 0, b, t),
        E = crossing(B, H, 1.59, 1.52, -1),
        C = crossing(E, D, 3.33, 1.71)
      return { A, B, C, D, E, H }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BE', 2],
        ['HE', 1],
        ['EC', 3],
        ['DC', 1],
      ],
      {
        fixed: 'AHD',
        trace: 'C',
        labels: [
          ['H', '可调支座', -1],
          ['C', '从动臂端'],
        ],
        readout: ['输出摆角', p => angle(p.D, p.C) / deg],
        unit: '°',
      }
    )
  },
})
