import { model, range, sin, sqrt, xy, angle, orange, steel, dist } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 23,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '交叉曲柄双曲线仪',
  type: '曲线轨迹',
  desc: '交叉四杆的两臂延长线交于一点，到两焦点的距离差恒定。',
  detail: '两根等长臂按交叉分支装配，延长槽共用一根滑销。取右支的一段，避开轴线共线的退化位置。',
  tryIt: [
    '来回拖动相位，验证距离差是否一直等于实半轴的两倍。',
    'Scrub back and forth. Is the distance difference twice the transverse radius?',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1087 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16736023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Crossed-crank hyperbolagraph',
    summary: 'The extended arms of a crossed four-bar meet at a constant difference of focal distances.',
    detail:
      'The arms have equal length and share a pin in their extensions. A finite section of the right branch avoids collinearity.',
    keywords: 'hyperbola',
  },
  keywords: '双焦点 A1087 阿尔托博列夫斯基 Artobolevsky',
  angle: 103,
  controls: [range('实半轴', 0.59, 0.83, 0.01, 0.74), range('焦距参数', 1.24, 1.44, 0.01, 1.35)],
  build(g, [a, c]) {
    function solve(t) {
      const u = 0.95 + 0.37 * sin(t),
        A = [-c, 0],
        D = [c, 0],
        P = [a * Math.cosh(u), sqrt(c * c - a * a) * Math.sinh(u)]
      const B = xy(...A, 2 * a, angle(A, P)),
        C = xy(...D, -2 * a, angle(D, P))
      return { A, D, B, C, P, X: xy(...A, 4.03, angle(A, P)), Y: xy(...D, 2.48, angle(D, P)) }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['DC', 1],
        ['BC', 2],
        ['BX', 3, orange, 'P', 'B'],
        ['DY', 4, steel, 'P', 'D'],
      ],
      {
        fixed: 'AD',
        trace: 'P',
        labels: [
          ['A', '左焦点', -1],
          ['D', '右焦点'],
          ['P', '双曲线描针'],
        ],
        readout: ['焦距差', p => dist(p.A, p.P) - dist(p.D, p.P)],
      }
    )
  },
})
