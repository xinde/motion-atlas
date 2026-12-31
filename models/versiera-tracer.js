import { model, range, sin, xy, cos, tan, iron, orange, teal, brass } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 63,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '箕舌线正交投影仪',
  type: '曲线轨迹',
  desc: '圆上的点和竖轨滑销分别提供横、纵坐标。',
  detail: '共用转槽后，交叉滑尺画出箕舌线的一段。',
  tryIt: ['增大转角，观察描点靠近哪条轴。', 'Which axis does the trace approach?'],
  reading: [
    {
      label: 'Artobolevsky № 1187 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16916023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Versiera tracer',
    summary: 'A circle and a vertical slide supply separate coordinates.',
    detail: 'A common radial slot and crossed rules produce part of the versiera.',
    keywords: '',
  },
  keywords: 'A1187 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('基圆半径', 0.62, 0.92, 0.01, 0.81), range('竖轨距离', 2.26, 2.75, 0.01, 2.54)],
  build(g, [a, b]) {
    function solve(t) {
      const u = 0.695 + 0.235 * sin(t),
        O = [0, 0],
        A = [a, 0],
        C = xy(0, 0, 2 * a * cos(u), u),
        B = [b, b * tan(u)],
        D = [C[0], B[1]]
      return {
        O,
        A,
        C,
        B,
        D,
        R: xy(0, 0, 4.91, u),
        X: [b, 0.22],
        Y: [b, 3.96],
        U: [C[0], C[1] + 3.48],
        V: [b - 2.73, B[1]],
      }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'B'],
        ['AC', 1],
        ['OR', 2, orange, 'CB', 'O'],
        ['CU', 3, teal, 'D', 'C'],
        ['BV', 4, brass, 'D', 'B'],
      ],
      {
        fixed: 'AO',
        trace: 'D',
        labels: [
          ['C', '基圆点', -1],
          ['D', '正交描点'],
        ],
        readout: ['描点高度', p => p.D[1]],
      }
    )
  },
})
