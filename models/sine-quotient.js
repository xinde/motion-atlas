import { model, range, xy, sin, deg, teal, brass, dist } from '../lib/solid.js'
import { sum, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 66,
  classicTopic: 4,
  cat: '量具',
  facets: { motion: ['摆动 → 直线'], purpose: ['计数与测量'], scene: ['教学演示', '仪器仪表'], also: ['连杆'] },
  title: '正弦比滑尺',
  type: '摆动 → 直线',
  desc: '平行四边形传递正弦高度，斜槽把高度除以基准角的正弦。',
  detail: '将第二输入固定在所选角度，水平槽与斜槽共销。',
  tryIt: ['调小基准角，观察输出半径。', 'Reduce the reference angle and watch the radius.'],
  reading: [
    {
      label: 'Artobolevsky № 1292 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17027023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Sine-ratio slide',
    summary: 'A parallelogram projects sine height onto an inclined rule.',
    detail: 'The second input is held at the selected angle. The common pin represents division by its sine.',
    keywords: '',
  },
  keywords: 'A1292 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('基准角', 29, 62, 1, 43, '°'), range('输入臂长', 0.84, 1.31, 0.01, 1.1)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [-1.36, 0],
        D = [-3.17, 0],
        v = xy(0, 0, b, (52 + 24 * sin(t)) * deg),
        B = sum(A, v),
        C = sum(D, v),
        O = [0, 0],
        P = xy(0, 0, v[1] / sin(a * deg), a * deg),
        X = sum(B, [3.81, 0]),
        R = xy(0, 0, 3.08, a * deg)
      return { A, B, C, D, O, P, X, R }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['DC', 1],
        ['CB', 2],
        ['CX', 3, teal, 'P', 'C'],
        ['OR', 4, brass, 'P', 'O'],
      ],
      {
        fixed: 'ADO',
        trace: 'P',
        labels: [
          ['B', '正弦输入', -1],
          ['P', '比值滑销'],
        ],
        readout: ['正弦比', p => dist(p.O, p.P) / b],
      }
    )
  },
})
