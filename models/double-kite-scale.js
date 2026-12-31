import { model, range, sin, cos, xy, crossing, between, orange, steel, teal, dist } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 16,
  classicTopic: 3,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '双风筝形比例仪',
  type: '曲线轨迹',
  desc: '两个相似的风筝形共用一对长臂，顶点始终与支点在同一条直线上。',
  detail: '内外框的对应长度成比例。这里同时给定两臂的开合和整体摆动，显示两个顶点的相似轨迹。',
  tryIt: ['只改变外框倍率，观察内框的路径是否改变。', 'Change only the outer scale and check the inner path.'],
  reading: [
    {
      label: 'Artobolevsky № 840 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16813023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Double-kite pantograph',
    summary: 'Two similar kites share long arms. Both tips remain collinear with the pivot.',
    detail:
      'Corresponding sides have a constant ratio. Prescribed opening and rocking motions show how the two tips reproduce similar paths.',
    keywords: 'scaling',
  },
  keywords: '比例尺 A840 阿尔托博列夫斯基 Artobolevsky',
  angle: 45,
  controls: [range('外框倍率', 1.45, 1.82, 0.01, 1.62), range('腰杆长度', 1.42, 1.7, 0.01, 1.57)],
  build(g, [k, r]) {
    function solve(t) {
      const A = [0, 0],
        u = 0.43 * sin(t),
        v = 0.68 + 0.24 * cos(t),
        B = xy(0, 0, 1.36, u + v),
        D = xy(0, 0, 1.36, u - v),
        G = crossing(B, D, r, r)
      return { A, B, C: between(A, B, k), D, E: between(A, D, k), F: between(A, G, k), G }
    }
    return diagram(
      g,
      solve,
      [
        ['ACB', 0],
        ['AED', 1, orange],
        ['BG', 2, steel],
        ['DG', 3, steel],
        ['CF', 4, blue],
        ['EF', 5, teal],
      ],
      {
        fixed: 'A',
        trace: 'GF',
        labels: [
          ['G', '内框顶点', -1],
          ['F', '外框顶点'],
        ],
        readout: ['径向倍率', p => dist(p.A, p.F) / dist(p.A, p.G)],
      }
    )
  },
})
