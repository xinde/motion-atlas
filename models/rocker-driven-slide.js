import { model, range, xy, crossing, sqrt, iron } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 54,
  classicTopic: 7,
  cat: '连杆',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '行程调节'], scene: ['教学演示', '机床'] },
  title: '摇臂中继六杆滑台',
  type: '旋转 → 直线',
  desc: '曲柄先摆动摇臂，再由第二根连杆推动滑台。',
  detail: '二级传递改变直线行程，滑台高度也会影响两端位置。',
  tryIt: ['观察摇杆与滑台换向是否同步。', 'Compare the reversals of arm and ram.'],
  reading: [
    {
      label: 'Artobolevsky № 1512 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17263023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Rocker-driven ram',
    summary: 'A rocker relays crank motion to a second rod and a slide.',
    detail: 'The two stages shape the stroke. Guide height shifts both extremes.',
    keywords: '',
  },
  keywords: 'A1512 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('中继摇臂', 1.63, 1.94, 0.01, 1.8), range('滑台高度', 0.61, 1.34, 0.01, 1.02)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        D = [2.6, 0],
        B = xy(0, 0, 0.65, t),
        C = crossing(B, D, 2.27, a),
        P = [C[0] + sqrt(2.37 ** 2 - (b - C[1]) ** 2), b]
      return { A, B, C, D, P, X: [2.95, b], Y: [5.89, b] }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BC', 2],
        ['DC', 1],
        ['CP', 3],
        ['XY', 0, iron, 'P'],
      ],
      {
        fixed: 'AD',
        trace: 'P',
        labels: [
          ['C', '中继铰点', -1],
          ['P', '滑台端销'],
        ],
        readout: ['横向位置', p => p.P[0]],
      }
    )
  },
})
