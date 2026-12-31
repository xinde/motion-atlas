import { model, range, sin, deg, xy, PI, tan, steel, orange, brass } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 14,
  classicTopic: 3,
  cat: '连杆',
  facets: { motion: ['摆动 → 直线'], purpose: ['计数与测量'], scene: ['教学演示', '仪器仪表'] },
  title: '克劳福德直角反演器',
  type: '摆动 → 直线',
  desc: '直角架的两个槽与同一横槽相交，得到分居两侧的反演点。',
  detail: '固定图谱中可转的基准尺，保留直角架的摆动。两滑销和架顶形成直角三角形，高的平方等于两段投影的乘积。',
  tryIt: [
    '将直角架摆到一边，观察两段距离如何此消彼长。',
    'Swing the square to one side and compare the two projected distances.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1368 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17117023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Crawford inversor',
    summary: 'A right-angle frame cuts one horizontal guide at inverse points on opposite sides.',
    detail:
      'The reference ruler is held still. The altitude of the right triangle gives a constant product of the projected distances.',
    keywords: 'inversion',
  },
  keywords: '反比例 A1368 阿尔托博列夫斯基 Artobolevsky',
  angle: 25,
  controls: [range('支点高', 1.1, 1.49, 0.01, 1.28), range('摆角范围', 8, 19, 1, 15, '°')],
  build(g, [h, v]) {
    function solve(t) {
      const B = [0, h],
        u = (45 + v * sin(t)) * deg,
        L = 3.74
      return {
        B,
        X: xy(...B, L, -u),
        Y: xy(...B, L, -u - PI / 2),
        P: [h / tan(u), 0],
        Q: [-h * tan(u), 0],
        U: [-3.22, 0],
        V: [3.22, 0],
      }
    }
    return diagram(
      g,
      solve,
      [
        ['UV', 0, steel, 'PQ'],
        ['BX', 1, orange, 'P', 'BX'],
        ['BY', 2, orange, 'Q', 'BY'],
        ['XY', 3, brass],
      ],
      {
        fixed: 'B',
        trace: 'PQ',
        labels: [
          ['P', '右滑销'],
          ['Q', '左滑销', -1],
          ['B', '直角顶点'],
        ],
        readout: ['距离乘积', p => -p.Q[0] * p.P[0]],
      }
    )
  },
})
