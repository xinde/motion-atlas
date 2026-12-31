import { model, range, sin, deg, xy, tan, PI, steel, orange, dist } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 17,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '勒博 κ 曲线仪',
  type: '曲线轨迹',
  desc: '横槽里的一枚滑销推动直角尺，尺角画出 κ 曲线。',
  detail:
    '尺的一边始终穿过原点，垂直短臂把端销约束在横槽内。尺角的极径等于短臂长乘以倾角的余切。这里只画有限的一支。',
  tryIt: [
    '减小倾角，观察描点远离原点的速度。',
    'Reduce the angle and watch how rapidly the corner leaves the origin.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1157 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16874023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Lebeau kappa tracer',
    summary: 'A horizontal slider drives a square whose corner draws a kappa curve.',
    detail:
      'One leg passes through the origin. The other has a fixed length and a pin on the horizontal axis. The radius is that length times the cotangent. Only a finite branch is shown.',
    keywords: 'kappa',
  },
  keywords: '卡帕曲线 A1157 阿尔托博列夫斯基 Artobolevsky',
  angle: 179,
  controls: [range('横臂长度', 0.92, 1.25, 0.01, 1.1), range('倾斜幅度', 9, 16, 1, 14, '°')],
  build(g, [a, v]) {
    function solve(t) {
      const u = (47 + v * sin(t)) * deg,
        D = xy(0, 0, a / tan(u), u)
      return { O: [0, 0], X: [0.8, 0], Y: [2.56, 0], A: [a / sin(u), 0], D, U: xy(...D, 2.4, u + PI) }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, steel, 'A'],
        ['DA', 1, orange],
        ['DU', 2, orange, 'O', 'D'],
      ],
      {
        fixed: 'O',
        trace: 'D',
        labels: [
          ['D', '直角尺角'],
          ['O', '极点', -1],
        ],
        readout: ['极径', p => dist(p.O, p.D)],
      }
    )
  },
})
