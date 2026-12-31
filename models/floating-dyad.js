import { model, range, xy, sin, crossing, between } from '../lib/solid.js'
import { localPoint, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 40,
  classicTopic: 6,
  cat: '连杆',
  facets: {
    motion: ['曲线轨迹', '摆动 → 摆动'],
    purpose: ['轨迹绘制', '运动合成'],
    scene: ['教学演示', '测绘制图'],
  },
  title: '浮动双杆双弧轨迹',
  type: '曲线轨迹',
  desc: '在曲柄和三角连杆之间另搭一对活动杆，同时生成两条弧线。',
  detail: '附加两杆的公共铰点随两端运动，描杆越过它继续延伸。演示限定摆幅，两描点之间的距离保持不变。',
  tryIt: ['改变笔尖延伸，比较两条弧线。', 'Extend the stylus and compare the arcs.'],
  reading: [
    {
      label: 'Artobolevsky № 592 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=113',
    },
  ],
  english: {
    title: 'Floating dyad loci',
    summary: 'Two extra links between a crank and triangular coupler draw paired arcs.',
    detail:
      'The joint follows both anchors through a limited swing. A stylus extends beyond it at a fixed distance.',
    keywords: '',
  },
  keywords: 'A592 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('外接杆长', 1.49, 1.95, 0.01, 1.73), range('笔尖延伸', 0.42, 0.91, 0.01, 0.64)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        D = [2.82, 0],
        B = xy(0, 0, 0.68, 1 + 0.94 * sin(t)),
        C = crossing(B, D, 2.53, 2.14),
        G = localPoint(A, B, 0.1, 0.68),
        E = localPoint(B, C, 0.68, 0.39),
        F = crossing(G, E, a, 2.04, -1),
        P = between(G, F, 1 + b / a)
      return { A, B, C, D, E, F, G, P }
    }
    return diagram(
      g,
      solve,
      [
        ['BGA', 0],
        ['BCE', 2],
        ['DC', 1],
        ['GPF', 3],
        ['EF', 4],
      ],
      {
        fixed: 'AD',
        trace: 'FP',
        labels: [
          ['F', '浮动膝点', -1],
          ['P', '外伸描点'],
        ],
        readout: ['描点高度', p => p.F[1]],
      }
    )
  },
})
