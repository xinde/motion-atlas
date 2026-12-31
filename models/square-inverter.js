import { model, range, xy, sin, deg, sqrt, rotate, PI, iron } from '../lib/solid.js'
import { difference, sum, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 59,
  classicTopic: 7,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '变边正方形直线仪',
  type: '曲线轨迹',
  desc: '四个直角构件把一条滑道扩展成三条精确直线。',
  detail: '平行四边形外的端点组成边长变化的正方形。只演示避开杆件重叠的摆动区间。',
  tryIt: ['比较斜向描点和竖直描点的高度。', 'Compare the two tip heights.'],
  reading: [
    {
      label: 'Artobolevsky № 1558 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17311023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Variable square guide',
    summary: 'Four right-angle links turn one slide into three straight paths.',
    detail: 'External tips form a square of varying size. The working arc avoids folded positions.',
    keywords: '',
  },
  keywords: 'A1558 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('输入臂长', 1.18, 1.48, 0.01, 1.3), range('滑杆长度', 1.86, 2.24, 0.01, 2.02)],
  build(g, [a, b]) {
    function solve(t) {
      const O = [0, 0],
        B = xy(0, 0, a, (34 + 16 * sin(t)) * deg),
        P = [B[0] + sqrt(b * b - B[1] * B[1]), 0],
        u = rotate(B, PI / 2),
        v = rotate(difference(P, B), PI / 2),
        A = sum(B, u),
        C = sum(B, v),
        D = sum(A, v),
        Q = difference(D, B),
        L = sum(D, difference(P, B))
      return { O, B, P, A, C, D, Q, L, X: [1.62, 0], Y: [4, 0] }
    }
    return diagram(
      g,
      solve,
      [
        ['OBA', 0],
        ['BPC', 2],
        ['ADL', 4],
        ['CDQ', 3],
        ['XY', 0, iron, 'P'],
      ],
      {
        fixed: 'O',
        trace: 'QL',
        labels: [
          ['Q', '竖直描点', -1],
          ['L', '斜向描点'],
        ],
        readout: ['描点高度', p => p.Q[1]],
      }
    )
  },
})
