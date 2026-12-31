import { model, range, xy, crossing, between, dist } from '../lib/solid.js'
import { sum, difference, diagram } from '../lib/assemblies/diagram.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 49,
  classicTopic: 6,
  cat: '连杆',
  facets: { motion: ['旋转 → 摆动'], purpose: ['行程调节'], scene: ['教学演示', '机床'] },
  title: '对称三轴同步连杆',
  type: '旋转 → 摆动',
  desc: '对称的两组连杆通过一根双头摆臂同步两根外轴。',
  detail: '中间固定轴平分两外轴间距，选用中心对称装配，外轴同向等速且曲柄相差半圈。',
  tryIt: ['拉大轴距，比较两侧曲柄的相位差。', 'Increase spacing and compare the two crank phases.'],
  reading: [
    {
      label: 'Artobolevsky № 618 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16300023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Symmetric three-axis relay',
    summary: 'Two mirrored chains synchronize the outside shafts through a double-ended rocker.',
    detail:
      'The middle bearing bisects the span. Central symmetry keeps the throws half a turn apart at equal speed.',
    keywords: '',
  },
  keywords: 'A618 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('半轴距', 1.95, 2.39, 0.01, 2.17), range('曲柄半径', 0.38, 0.62, 0.01, 0.52)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        G = [-a, 0],
        B = [a, 0],
        F = xy(...G, b, t),
        E = crossing(F, A, 2.08, 1.68),
        C = between(A, E, -1),
        D = sum(B, difference(G, F))
      return { A, G, B, F, E, C, D }
    }
    return diagram(
      g,
      solve,
      [
        ['GF', 0],
        ['FE', 2],
        ['ECA', 1],
        ['CD', 3],
        ['BD', 0, blue],
      ],
      {
        fixed: 'GAB',
        trace: 'FD',
        labels: [
          ['F', '首轴曲柄', -1],
          ['D', '末轴曲柄'],
        ],
        readout: ['轴间距', p => dist(p.G, p.B)],
      }
    )
  },
})
