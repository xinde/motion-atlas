import { model, range, xy, crossing, between, angle, brass, deg } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 9,
  classicTopic: 2,
  cat: '间歇',
  facets: {
    motion: ['旋转 → 摆动', '旋转 → 间歇'],
    purpose: ['分度', '导向与支承'],
    scene: ['教学演示', '自动化'],
    also: ['连杆'],
  },
  title: '直线段槽杆停歇',
  type: '旋转 → 摆动',
  desc: '用槽杆吸收描点沿直线方向的位移，得到近似停歇。',
  detail: '连杆末端的长直线段对准槽杆轴心时，销沿槽滑动，输出角变化极小。偏离这条线，停歇效果就减弱。',
  tryIt: [
    '把支点高度设为 2.8，转过半圈，观察槽杆角度的微小变化。',
    'Set pivot height to 2.8 and monitor the slot angle near half a turn.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1346 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17082023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Slotted rocker dwell',
    summary: 'A slotted lever absorbs longitudinal pen motion to produce a near dwell.',
    detail:
      'When a straight section of the coupler path points at the rocker pivot, the pin slides along the slot with little angular change. Moving the pivot spoils this alignment.',
    keywords: 'approximate dwell',
  },
  keywords: '停顿 A1346 阿尔托博列夫斯基 Artobolevsky',
  angle: 65,
  controls: [range('槽杆支点', 3.85, 4.55, 0.01, 4.1), range('支点高度', 2.64, 2.96, 0.01, 2.8)],
  build(g, [x, h]) {
    function solve(t) {
      const A = [0, 0],
        D = [1.4, 0],
        B = xy(0, 0, 0.7, t),
        C = crossing(B, D, 1.75, 1.75),
        E = between(B, C, 2),
        H = [x, h]
      return { A, B, C, D, E, H, J: xy(x, h, x + 0.39, angle(H, E)) }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BEC', 2],
        ['DC', 1],
        ['HJ', 3, brass, 'E', 'H'],
      ],
      {
        fixed: 'ADH',
        trace: 'E',
        labels: [
          ['E', '槽内滑销', -1],
          ['H', '槽杆支轴'],
        ],
        readout: ['槽杆偏角', p => angle(p.E, p.H) / deg],
        unit: '°',
      }
    )
  },
})
