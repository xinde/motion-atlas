import { model, range, xy, angle, cos, PI, sin, brass, steel, orange } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 19,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '转臂包络椭圆仪',
  type: '曲线轨迹',
  desc: '曲柄带着直角尺绕行，横边的每个位置都与同一椭圆相切。',
  detail: '尺的槽边穿过固定焦点，横边通过曲柄销。青线是横边各位置形成的包络，切点在尺上来回移动。',
  tryIt: [
    '保持长半轴不动，向外移焦点，观察包络怎样变扁。',
    'Keep the major radius fixed and move the focus outward to flatten the envelope.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1046 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16657023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Rotary ellipse envelope',
    summary: 'A crank sweeps a square whose crossbar stays tangent to an ellipse.',
    detail:
      'The slotted leg passes through the focus and the crossbar goes through the crank pin. The cyan envelope touches the crossbar at a moving point.',
    keywords: 'tangent',
  },
  keywords: '焦点 切线 A1046 阿尔托博列夫斯基 Artobolevsky',
  angle: 132,
  controls: [range('长半轴', 1.48, 1.73, 0.01, 1.6), range('焦距参数', 0.6, 1.02, 0.01, 0.94)],
  build(g, [a, c]) {
    function solve(t) {
      const A = [0, 0],
        F = [c, 0],
        M = xy(0, 0, a, t),
        u = angle(M, F),
        q = a - c * cos(t)
      return {
        A,
        F,
        M,
        X: xy(...M, 3.04, u),
        B: xy(...M, 1.53, u + PI / 2),
        C: xy(...M, 1.53, u - PI / 2),
        P: [(a * (a * cos(t) - c)) / q, ((a * a - c * c) * sin(t)) / q],
      }
    }
    return diagram(
      g,
      solve,
      [
        ['AM', 0, brass],
        ['MX', 1, steel, 'F', 'M'],
        ['BCM', 2, orange],
      ],
      {
        fixed: 'A',
        front: 'F',
        trace: 'P',
        labels: [
          ['M', '切尺中心', -1],
          ['F', '固定焦点'],
        ],
        readout: ['切点高度', p => p.P[1]],
      }
    )
  },
})
