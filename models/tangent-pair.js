import { model, range, sin, deg, xy, PI, tan, steel, orange, brass } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 18,
  classicTopic: 4,
  cat: '量具',
  facets: { motion: ['摆动 → 直线'], purpose: ['计数与测量'], scene: ['教学演示', '仪器仪表'], also: ['连杆'] },
  title: '正切余切联算器',
  type: '摆动 → 直线',
  desc: '把一个角的正切和余切同时变成两根竖尺上的读数。',
  detail: '两臂相互垂直，两条导轨距中心等远。右滑销升高时左滑销下降，两高度的乘积保持不变。',
  tryIt: [
    '摆到中间位置，两边读数在哪里相等？',
    'Bring the arms to mid-swing. Where do the two readings coincide?',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1291 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17026023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Tangent and cotangent generator',
    summary: 'Two vertical rulers show tangent and cotangent simultaneously.',
    detail:
      'The arms are perpendicular and the guides equally offset. One pin rises as the other falls, keeping the product of their heights constant.',
    keywords: 'trigonometry',
  },
  keywords: '三角函数 A1291 阿尔托博列夫斯基 Artobolevsky',
  angle: 20,
  controls: [range('导轨间距', 0.79, 1.13, 0.01, 1), range('角度幅值', 10, 19, 1, 17, '°')],
  build(g, [a, v]) {
    function solve(t) {
      const u = (45 + v * sin(t)) * deg
      return {
        O: [0, 0],
        X: [a, 0.26],
        Y: [a, 2.44],
        U: [-a, 0.26],
        V: [-a, 2.44],
        B: xy(0, 0, 2.98, u),
        C: xy(0, 0, 2.98, u + PI / 2),
        P: [a, a * tan(u)],
        Q: [-a, a / tan(u)],
      }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, steel, 'P'],
        ['UV', 0, steel, 'Q'],
        ['OB', 1, orange, 'P', 'OB'],
        ['OC', 2, orange, 'Q', 'OC'],
        ['BC', 3, brass],
      ],
      {
        fixed: 'O',
        trace: 'PQ',
        labels: [
          ['P', '正切滑销'],
          ['Q', '余切滑销', -1],
        ],
        readout: ['正切值', p => p.P[1] / a],
      }
    )
  },
})
