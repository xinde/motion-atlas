import {
  model,
  range,
  sin,
  crossing,
  between,
  iron,
  dist,
  disc,
  steel,
  coil,
  brass,
  place,
} from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 42,
  classicTopic: 6,
  cat: '连杆',
  facets: {
    motion: ['摆动 → 摆动', '柔性变形'],
    purpose: ['平衡与补偿', '增力'],
    scene: ['教学演示', '手动工具'],
    also: ['弹性结构'],
  },
  title: '弹簧对摆分力杆',
  type: '摆动 → 摆动',
  desc: '中间铰点移动，上下两根长臂反向摆动，牵伸端部弹簧。',
  detail: '按镜像闭环求出两个摆角，弹簧只显示端距变化，不计算弹力。',
  tryIt: ['比较铰点和弹簧两端各移动多少。', 'Compare knuckle travel with spring extension.'],
  reading: [
    {
      label: 'Artobolevsky № 603 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=117',
    },
  ],
  english: {
    title: 'Spring-linked opposing levers',
    summary: 'A moving knuckle spreads opposing levers and extends an end spring.',
    detail:
      'Mirrored loops determine the angles. The spring shows separation only, without a force simulation.',
    keywords: '',
  },
  keywords: 'A603 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('肘杆长度', 1.1, 1.29, 0.01, 1.21), range('中销行程', 0.15, 0.31, 0.01, 0.23)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [1.84, 0.74],
        D = [1.84, -0.74],
        M = [-0.18 + b * sin(t), 0],
        B = crossing(A, M, 1.52, a, -1),
        C = [B[0], -B[1]],
        E = between(A, B, 2.13),
        F = between(D, C, 2.13),
        X = [-0.91, 0],
        Y = [0.31, 0]
      return { A, D, B, C, E, F, M, X, Y }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'M'],
        ['AEB', 1],
        ['BM', 3],
        ['CM', 4],
        ['DFC', 2],
      ],
      {
        fixed: 'AD',
        trace: 'M',
        labels: [
          ['E', '拉簧端', -1],
          ['M', '中间肘点'],
        ],
        readout: ['弹簧端距', p => dist(p.E, p.F)],
        hardware(root) {
          const top = disc(root, steel, 0, 0, 0.718, 0.066, 0.456),
            base = disc(root, steel, 0, 0, 0.83, 0.066, 0.232)
          const spring = coil(root, brass, [0, 0, 0], [0, 1, 0], 0.103, 0.024, 9)
          return (t, p) => {
            place(top, p.E)
            place(base, p.F)
            spring.join([p.E[0], p.E[1] - 0.099, 0.94], [p.F[0], p.F[1] + 0.099, 0.94])
          }
        },
      }
    )
  },
})
