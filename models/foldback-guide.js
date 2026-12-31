import { model, range, xy, sin, crossing, between, angle } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 44,
  classicTopic: 6,
  cat: '连杆',
  facets: { motion: ['曲线轨迹', '摆动 → 摆动'], purpose: ['导向与支承'], scene: ['教学演示', '机床'] },
  title: '折返共杆直线近似器',
  type: '曲线轨迹',
  desc: '在两铰点之间分出驱动杆，把运动折回输入侧。',
  detail: '中接点随主连杆起伏，左边的短摇臂约束返程杆，使描针从输入端外侧扫过。',
  tryIt: ['移动右支点，查看轨迹的横向偏移。', 'Move the right anchor and compare horizontal drift.'],
  reading: [
    {
      label: 'Artobolevsky № 691 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=132',
    },
  ],
  english: {
    title: 'Folded-back guide',
    summary: 'An internal takeoff folds the drive back toward the input.',
    detail: 'A short rocker on the left controls the return rod as the middle pivot rises and falls.',
    keywords: '',
  },
  keywords: 'A691 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('支点横距', 2.49, 2.81, 0.01, 2.66), range('描杆延伸', 0.66, 1.15, 0.01, 0.88)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        E = [a, 0],
        F = [-1.73, 0.32],
        B = xy(0, 0, 2.04, 1.48 + 0.25 * sin(t)),
        C = crossing(B, E, 2.24, 1.8),
        M = between(B, C, 0.4),
        D = crossing(M, F, 2.11, 1.79, 1),
        H = xy(...D, b, angle(M, D))
      return { A, B, C, D, E, F, M, H }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BCM', 2],
        ['EC', 1],
        ['MHD', 3],
        ['FD', 1],
      ],
      {
        fixed: 'AEF',
        trace: 'H',
        labels: [
          ['M', '内接点', -1],
          ['H', '折返描点'],
        ],
        readout: ['描点高度', p => p.H[1]],
      }
    )
  },
})
