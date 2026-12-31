import { model, range, sin, cos, crossing, between, dist, iron } from '../lib/solid.js'
import { sum, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 67,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '格尔希戈林翼型描线仪',
  type: '曲线轨迹',
  desc: '垂直双滑道上的偏移铰点牵动两根中铰杆。',
  detail: '按翼型描线仪的连杆关系取非等长构型，展示翼型构造中的一段轨迹，未计算气动性能。',
  tryIt: ['改变偏距，比较曲线端部弯曲程度。', 'Change the offset and inspect the ends of the trace.'],
  reading: [
    {
      label: 'Artobolevsky № 1615 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17371023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Gershgorin airfoil tracer',
    summary: 'Offset journals on two perpendicular slides locate two midpoint links.',
    detail: 'An unequal-length special case shows part of the profile construction. Aerodynamics are omitted.',
    keywords: '',
  },
  keywords: 'A1615 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('端部偏距', 0.32, 0.72, 0.01, 0.53), range('对角杆长', 2.35, 2.67, 0.01, 2.51)],
  build(g, [a, b]) {
    function solve(t) {
      const u = 0.8 + 0.38 * sin(t),
        G = [b * cos(u), 0],
        H = [0, b * sin(u)],
        E = sum(G, [a, 0]),
        F = sum(H, [0, a]),
        C = crossing(E, F, 2.4, 2.93, -1),
        A = between(C, E),
        B = between(C, F),
        D = between(E, F, 0.5 + (2.4 ** 2 - 2.93 ** 2) / (2 * dist(E, F) ** 2))
      return { A, B, C, D, E, F, G, H, X: [0.48, 0], Y: [3.45, 0], U: [0, 0.48], V: [0, 3.45] }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'G'],
        ['UV', 0, iron, 'H'],
        ['GE', 1],
        ['HF', 2],
        ['GH', 3],
        ['ECA', 4],
        ['FCB', 5],
        ['AD', 6],
        ['BD', 7],
      ],
      {
        fixed: '',
        trace: 'D',
        labels: [
          ['A', '第一中铰', -1],
          ['D', '翼型描点'],
        ],
        readout: ['描点高度', p => p.D[1]],
      }
    )
  },
})
