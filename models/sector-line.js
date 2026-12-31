import { model, range, deg, sin, xy, crossing, orange } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { spurPair } from '../lib/assemblies/gear-board.js'

export default model({
  refs: [],
  classic: 73,
  classicTopic: 8,
  cat: '齿轮',
  facets: { motion: ['曲线轨迹'], purpose: ['导向与支承'], scene: ['教学演示', '机床'], also: ['连杆'] },
  title: '倍角齿轮近直线导向',
  type: '曲线轨迹',
  desc: '用倍角反向摆动抵消长臂端点的弧度。',
  detail: '用整轮代替齿段，按图谱杆长比重新选取安装角。读数沿拟合直线的法向计算。',
  tryIt: ['比较中间和行程两端的偏差。', 'Compare deviation at midstroke and the ends.'],
  reading: [
    {
      label: 'Artobolevsky № 2525 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19131023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Double-angle geared guide',
    summary: 'A counter-rotating double-angle input flattens the joint path.',
    detail: 'Full gears replace sectors. The installation angle is fitted to the published link proportions.',
    keywords: '',
  },
  keywords: 'A2525 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('工作摆幅', 8, 15, 1, 14, '°'), range('节圆基准', 0.86, 1.14, 0.01, 1)],
  build(g, [a, b]) {
    function solve(t) {
      const u = 1.424 + a * deg * sin(t),
        A = [0, 0],
        D = [1.5 * b, 0],
        B = xy(...A, 4 * b, u),
        C = xy(...D, 0.5 * b, 1.44 - 2 * u),
        P = crossing(B, C, 1.5 * b, 4.5 * b)
      return { A, B, C, D, P }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 1],
        ['DC', 1, orange],
        ['BP', 2],
        ['CP', 3],
      ],
      {
        fixed: 'AD',
        trace: 'P',
        labels: [
          ['B', '长曲柄', -1],
          ['P', '导向铰点'],
        ],
        readout: ['法向偏差', p => p.P[1] + 0.0428 * p.P[0] - 4.068 * b],
        hardware(root) {
          return spurPair(root, [0, 0], [1.5 * b, 0], 2)
        },
        width: 5.98,
        height: 6.92,
        center: [1.11, 1.85],
      }
    )
  },
})
