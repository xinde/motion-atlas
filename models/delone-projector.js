import { model, range, cos, sin, sqrt, between, iron, orange, steel, brass } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 11,
  classicTopic: 3,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '德洛内菱形投影仪',
  type: '曲线轨迹',
  desc: '让菱形的两个顶点共用横坐标，只压缩纵向位移。',
  detail: '底边两滑销对称分开，菱形的上下顶点保持竖直对齐。上端按给定椭圆运动，下端的高度按固定比例变化。',
  tryIt: [
    '改变投影比例，比较两条轨迹的宽度和高度。',
    'Change the projection ratio and compare the widths and heights of the two traces.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1610 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17366023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Delone rhombus projector',
    summary: 'Two rhombus vertices keep the same abscissa while their heights scale.',
    detail:
      'The guide pins spread symmetrically. A prescribed ellipse drives the upper vertex and the lower vertex follows at a fixed height ratio.',
    keywords: 'projection',
  },
  keywords: '平面投影 A1610 阿尔托博列夫斯基 Artobolevsky',
  angle: 32,
  controls: [range('投影比例', 0.23, 0.54, 0.01, 0.4), range('输入宽度', 0.54, 1.22, 0.01, 1)],
  build(g, [k, w]) {
    function solve(t) {
      const B = [w * cos(t), 1.43 + 0.54 * sin(t)],
        s = sqrt(2.53 ** 2 - B[1] ** 2),
        A = [B[0] - s, 0],
        C = [B[0] + s, 0]
      return {
        A,
        B,
        C,
        E: between(B, A, (1 - k) / 2),
        F: between(B, C, (1 - k) / 2),
        D: [B[0], B[1] * k],
        X: [-3.75, 0],
        Y: [3.75, 0],
      }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'AC'],
        ['ABE', 1, orange],
        ['CBF', 2, steel],
        ['ED', 3, blue],
        ['FD', 4, brass],
      ],
      {
        trace: 'BD',
        labels: [
          ['B', '投影原点', -1],
          ['D', '投影点'],
        ],
        readout: ['高度比', p => p.D[1] / p.B[1]],
      }
    )
  },
})
