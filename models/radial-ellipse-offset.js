import { model, range, sin, cos, xy, angle, iron, orange, teal, brass } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 61,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '椭圆径向偏距仪',
  type: '曲线轨迹',
  desc: '在椭圆轨迹上沿径向增加一段定长。',
  detail: '径向尺穿过中心销，基点由双滑块定位。只取一个象限内的行程。',
  tryIt: ['对照两支笔的距离和曲率。', 'Compare pen separation and curvature.'],
  reading: [
    {
      label: 'Artobolevsky № 1231 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16960023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Radial ellipse offset',
    summary: 'A sliding radius adds a fixed distance to an ellipse.',
    detail:
      'A trammel locates the base point while the slotted rule passes through the center. The stroke stays in one quadrant.',
    keywords: '',
  },
  keywords: 'A1231 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('椭圆长半轴', 1.6, 2.06, 0.01, 1.83), range('径向偏距', 0.46, 1.08, 0.01, 0.81)],
  build(g, [a, b]) {
    function solve(t) {
      const u = 0.78 + 0.49 * sin(t),
        h = 1.12,
        O = [0, 0],
        D = [0, (a + h) * sin(u)],
        C = [(a + h) * cos(u), 0],
        B = [a * cos(u), h * sin(u)],
        P = xy(...B, b, angle(O, B)),
        R = xy(...B, 2.33, angle(B, O))
      return { O, B, C, D, P, R, X: [0.52, 0], Y: [3.4, 0], U: [0, 0.52], V: [0, 3.4] }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'C'],
        ['UV', 0, iron, 'D'],
        ['DCB', 1, orange],
        ['BR', 2, teal, 'O', 'B'],
        ['BP', 3, brass],
      ],
      {
        fixed: 'O',
        trace: 'BP',
        labels: [
          ['B', '椭圆基点', -1],
          ['P', '径向笔尖'],
        ],
        readout: ['描点高度', p => p.B[1]],
      }
    )
  },
})
