import { model, range, sin, cos, between, iron, orange, steel, teal, brass, disc } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 12,
  classicTopic: 3,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '索莫夫平行四边形椭圆仪',
  type: '曲线轨迹',
  desc: '用一横一竖两条滑道，约束平行四边形画出椭圆弧。',
  detail:
    '两根等长斜杆的端点共用横槽，平行四边形的下顶点沿竖槽滑动。横向半轴等于两邻边的长度差，演示取无奇点的一段。',
  tryIt: [
    '让两边长度更接近，观察椭圆弧如何变窄。',
    'Bring the side lengths closer together and watch the arc narrow.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1614 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17370023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Somov ellipsograph',
    summary: 'Two perpendicular guides constrain a parallelogram to trace an elliptic arc.',
    detail:
      'Equal inclined rods share a horizontal slot. The bottom joint follows a vertical guide. The horizontal semiaxis is the side-length difference. Only a nonsingular arc is shown.',
    keywords: 'ellipse',
  },
  keywords: '椭圆规 A1614 阿尔托博列夫斯基 Artobolevsky',
  angle: 12,
  controls: [range('长边尺寸', 1.48, 1.68, 0.01, 1.6), range('短边尺寸', 0.72, 0.92, 0.01, 0.8)],
  build(g, [a, c]) {
    function solve(t) {
      const u = 0.85 + 0.44 * sin(t),
        x = cos(u),
        y = sin(u),
        B = [(a - c) * x, 2 * y],
        A = [B[0] - 2 * x, 0],
        C = [B[0] + 2 * x, 0]
      return {
        A,
        B,
        C,
        F: between(B, A, a / 2),
        D: between(B, C, c / 2),
        E: [0, (2 - a - c) * y],
        X: [-1.45, 0],
        Y: [2.95, 0],
        U: [0, -0.75],
        V: [0, 0.03],
      }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'AC'],
        ['ABF', 1, orange],
        ['CBD', 2, steel],
        ['DE', 3, teal],
        ['FE', 4, brass],
        ['UV', 5, blue, 'E'],
      ],
      {
        trace: 'B',
        hardware(root, p) {
          disc(root, iron, 0, p.U[1] - 0.114, 0.587, 0.035, 1.17)
        },
        labels: [
          ['B', '椭圆描针'],
          ['E', '竖直滑销', -1],
        ],
        readout: ['描点高度', p => p.B[1]],
      }
    )
  },
})
