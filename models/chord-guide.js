import { model, range, xy, deg, sin, sqrt, between, iron, orange } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 52,
  classicTopic: 7,
  cat: '连杆',
  facets: { motion: ['曲线轨迹', '直线 → 直线'], purpose: ['导向与支承'], scene: ['教学演示'] },
  title: '弦杆近直线描点',
  type: '曲线轨迹',
  desc: '弦杆两端分别走直线与圆弧，中间取点接近直线。',
  detail: '直槽通过圆心，描点比例决定两种位移的抵消程度。',
  tryIt: ['改变分点，观察横向漂移。', 'Move the pen to compare lateral drift.'],
  reading: [
    {
      label: 'Artobolevsky № 1539 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17292023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Chord-link near-linear trace',
    summary: 'A bar between a line and a circle yields a nearly straight trace.',
    detail: 'The slot points at the center. Pen position controls cancellation of lateral drift.',
    keywords: '',
  },
  keywords: 'A1539 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('描点比例', 0.65, 0.84, 0.01, 0.83), range('摆幅', 10, 17, 1, 14, '°')],
  build(g, [a, b]) {
    function solve(t) {
      const O = [0, 0],
        B = xy(0, 0, 3.63, b * deg * sin(t)),
        A = [B[0] - sqrt(1.96 - B[1] ** 2), 0],
        P = between(A, B, a)
      return { O, B, A, P, X: [1.81, 0], Y: [3.04, 0] }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'A'],
        ['ABP', 2, orange],
      ],
      {
        fixed: '',
        trace: 'P',
        labels: [
          ['A', '直线滑销', -1],
          ['B', '环轨滑销'],
        ],
        readout: ['横向位置', p => p.P[0]],
        races: [['O', 'B', 0.395]],
        width: 4.68,
        height: 3.77,
        center: [1.97, 0],
      }
    )
  },
})
