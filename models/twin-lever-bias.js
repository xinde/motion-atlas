import { model, range, xy, crossing, angle, deg, brass } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 48,
  classicTopic: 6,
  cat: '连杆',
  facets: { motion: ['旋转 → 摆动'], purpose: ['行程调节'], scene: ['教学演示', '机床'] },
  title: '三臂摆件调幅六杆',
  type: '旋转 → 摆动',
  desc: '中间摇件用两条方向不同的臂分开输入与输出。',
  detail: '将调节结构简化为可锁定的夹角。两侧闭环共享这个刚性摇件，运动范围随夹角改变。',
  tryIt: ['只改短臂偏角，观察输出行程中心。', 'Change the bias and compare midstroke positions.'],
  reading: [
    {
      label: 'Artobolevsky № 599 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=115',
    },
    {
      label: 'Artobolevsky № 600 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=115',
    },
  ],
  english: {
    title: 'Adjustable ternary rocker',
    summary: 'An adjustable bell crank separates the input and output loops.',
    detail: 'The setting is a locked included angle. Both loops share the same rigid rocker.',
    keywords: '',
  },
  keywords: 'A599 A600 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('短臂偏角', 21, 47, 1, 34, '°'), range('驱动半径', 0.41, 0.6, 0.01, 0.55)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        H = [2.42, 0.28],
        D = [4.93, 0],
        B = xy(0, 0, b, t),
        C = crossing(B, H, 2.32, 1.5),
        E = xy(...H, 1.14, angle(H, C) - a * deg),
        F = crossing(E, D, 2.18, 1.73)
      return { A, B, C, H, D, E, F }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BC', 2],
        ['HCE', 1, brass],
        ['EF', 3],
        ['DF', 0, blue],
      ],
      {
        fixed: 'AHD',
        trace: 'CF',
        labels: [
          ['E', '可调肘臂', -1],
          ['F', '从动臂端'],
        ],
        readout: ['描点高度', p => p.C[1]],
      }
    )
  },
})
