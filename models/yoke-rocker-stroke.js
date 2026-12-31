import { model, range, xy, crossing, between, brass, iron } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 55,
  classicTopic: 7,
  cat: '连杆',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '行程调节'], scene: ['教学演示', '机床'] },
  title: '延伸摇臂横轭调程',
  type: '旋转 → 直线',
  desc: '曲柄摇臂的延长端插入移动直槽。',
  detail: '槽吸收上下位移，底座沿横轨复制摇臂端的水平分量。',
  tryIt: ['增大臂长倍率，观察横向行程。', 'Increase the overhang and compare travel.'],
  reading: [
    {
      label: 'Artobolevsky № 1025 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16614023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Rocker and slotted crosshead',
    summary: 'A rocker extension drives a translating vertical slot.',
    detail: 'The slot absorbs lift so its base follows only the horizontal component.',
    keywords: '',
  },
  keywords: 'A1025 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('曲柄半径', 0.38, 0.64, 0.01, 0.5), range('臂长倍率', 1.34, 1.78, 0.01, 1.53)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        D = [2.35, 0],
        B = xy(0, 0, a, t),
        C = crossing(B, D, 2.19, 1.65),
        E = between(D, C, b),
        P = [E[0], -0.63],
        H = [E[0], 3.26]
      return { A, B, C, D, E, P, H, X: [0.04, -0.63], Y: [4.23, -0.63] }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 1],
        ['BC', 3],
        ['DEC', 2],
        ['PH', 4, brass, 'E', 'P'],
        ['XY', 0, iron, 'P'],
      ],
      {
        fixed: 'AD',
        trace: 'E',
        labels: [
          ['E', '臂端滑销', -1],
          ['P', '横轭底座'],
        ],
        readout: ['横向位置', p => p.P[0]],
      }
    )
  },
})
