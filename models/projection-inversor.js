import { model, range, sin, deg, xy, cos, PI, iron, teal, brass } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 64,
  classicTopic: 3,
  cat: '量具',
  facets: { motion: ['摆动 → 直线'], purpose: ['计数与测量'], scene: ['教学演示', '仪器仪表'], also: ['连杆'] },
  title: '投影切线反演尺',
  type: '摆动 → 直线',
  desc: '圆上同一点的垂足和切线截点构成反演对。',
  detail: '锁定基准槽方向，旋臂带动法向滑杆与切向尺，两截距乘积等于旋臂长度的平方。',
  tryIt: ['比较切线延长和垂足退回的距离。', 'Watch one pin retreat as the other advances.'],
  reading: [
    {
      label: 'Artobolevsky № 1369 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17118023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Projection-tangent inversor',
    summary: 'Projection and tangent intercepts form an inverse pair.',
    detail:
      'The fixed baseline cuts the vertical and tangent through one circle point. Their product equals the radius squared.',
    keywords: '',
  },
  keywords: 'A1369 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('旋臂半径', 1.21, 1.61, 0.01, 1.39), range('工作倾角', 39, 47, 1, 42, '°')],
  build(g, [a, b]) {
    function solve(t) {
      const u = (b + 11 * sin(t)) * deg,
        A = [0, 0],
        B = xy(0, 0, a, u),
        P = [a / cos(u), 0],
        Q = [B[0], 0],
        R = xy(...B, 2.86, u - PI / 2)
      return { A, B, P, Q, R, S: [B[0], B[1] - 1.67], X: [0.46, 0], Y: [3.26, 0] }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'PQ'],
        ['AB', 1],
        ['BS', 2, teal, 'Q', 'B'],
        ['BR', 3, brass, 'P', 'B'],
      ],
      {
        fixed: 'A',
        trace: 'PQ',
        labels: [
          ['Q', '垂足滑销', -1],
          ['P', '切线滑销'],
        ],
        readout: ['距离乘积', p => p.P[0] * p.Q[0]],
      }
    )
  },
})
