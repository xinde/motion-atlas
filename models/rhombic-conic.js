import { model, range, sin, xy, crossing, cos, angle, brass, teal, dist } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 62,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '菱形对角线圆锥曲线仪',
  type: '曲线轨迹',
  desc: '菱形的中垂线与转臂相交，交销到两个焦点的距离和恒定。',
  detail: '取椭圆支路，菱形对角线保证交销到活动顶点和第二焦点等距。',
  tryIt: ['检查描针到两个焦点的距离之和。', 'Check the sum of the two focal distances.'],
  reading: [
    {
      label: 'Artobolevsky № 1045 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16655023&mainNaviState=browsen.images.viewer',
    },
    {
      label: 'Artobolevsky № 1124 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16810023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Diagonal conic tracer',
    summary: 'A rotating arm meets a perpendicular bisector on a rhombus.',
    detail: 'On the elliptic branch the slider is equidistant from the far focus and moving apex.',
    keywords: '',
  },
  keywords: 'A1045 A1124 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('焦点间距', 0.82, 1.22, 0.01, 0.97), range('长轴长度', 2.65, 3.09, 0.01, 2.9)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        C = [a, 0],
        u = 1.18 + 0.38 * sin(t),
        E = xy(0, 0, b, u),
        B = crossing(C, E, 2.31, 2.31),
        D = crossing(C, E, 2.31, 2.31, -1),
        K = xy(0, 0, (b * b - a * a) / (2 * (b - a * cos(u))), u)
      return { A, B, C, D, E, K, X: xy(...B, 4.85, angle(B, D)) }
    }
    return diagram(
      g,
      solve,
      [
        ['CB', 0],
        ['BE', 2],
        ['CD', 1],
        ['DE', 3],
        ['AE', 4, brass, 'K', 'AE'],
        ['BX', 5, teal, 'K', 'B'],
      ],
      {
        fixed: 'AC',
        trace: 'K',
        labels: [
          ['C', '第二焦点', -1],
          ['K', '对角线交销'],
        ],
        readout: ['焦距和', p => dist(p.A, p.K) + dist(p.C, p.K)],
      }
    )
  },
})
