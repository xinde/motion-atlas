import { model, range, deg, sin, cos, xy, sqrt, brass, dist } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 13,
  classicTopic: 3,
  cat: '连杆',
  facets: {
    motion: ['曲线轨迹', '摆动 → 直线'],
    purpose: ['计数与测量', '轨迹绘制'],
    scene: ['教学演示', '仪器仪表'],
  },
  title: '等臂双滑块反演器',
  type: '曲线轨迹',
  desc: '同一根槽杆上的两枚销，一近一远，距轴长度的乘积不变。',
  detail: '两根等长连杆共用偏置铰点，销的位置是直线与圆的两个交点。演示给定槽杆角度和偏置杆的相对摆动。',
  tryIt: [
    '改变等臂长度，比较一个周期内距离乘积的读数。',
    'Change the arm length and watch the distance product over a cycle.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1371 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17120023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Twin-slider inversor',
    summary: 'Two pins on a radial slot keep the product of their distances from the pivot constant.',
    detail:
      'Equal links meet at an offset joint. The pins are the two intersections of a circle with the slot. Both input angles are prescribed.',
    keywords: 'inversion',
  },
  keywords: '反比例 A1371 阿尔托博列夫斯基 Artobolevsky',
  angle: 39,
  controls: [range('等臂长度', 1, 1.32, 0.01, 1.14), range('导杆摆幅', 8, 29, 1, 17, '°')],
  build(g, [r, h]) {
    function solve(t) {
      const A = [0, 0],
        u = h * deg * sin(t),
        v = 0.25 + 0.155 * cos(t),
        B = xy(0, 0, 2.08, u + v),
        x = 2.08 * cos(v),
        y = sqrt(r * r - (2.08 * sin(v)) ** 2)
      return { A, B, P: xy(0, 0, x - y, u), D: xy(0, 0, x + y, u), X: xy(0, 0, 3.54, u) }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BP', 1],
        ['BD', 2],
        ['AX', 3, brass, 'PD', 'A'],
      ],
      {
        fixed: 'A',
        trace: 'PD',
        labels: [
          ['P', '内滑销', -1],
          ['D', '外滑销'],
        ],
        readout: ['距离乘积', p => dist(p.A, p.D) * dist(p.A, p.P)],
      }
    )
  },
})
