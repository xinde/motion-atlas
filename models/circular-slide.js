import { model, range, xy, crossing, angle, deg } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 51,
  classicTopic: 7,
  cat: '连杆',
  facets: { motion: ['旋转 → 摆动'], purpose: ['导向与支承'], scene: ['教学演示'] },
  title: '圆弧滑座曲柄',
  type: '旋转 → 摆动',
  desc: '用固定环轨代替摇臂，滑销沿弧线往复。',
  detail: '连杆和环轨两个圆的交点决定滑销位置，支承集中在圆周上。',
  tryIt: ['对比两种半径下的滑销摆角。', 'Compare angular travel at both radii.'],
  reading: [
    {
      label: 'Artobolevsky № 1495 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17246023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Circular-guide slider crank',
    summary: 'A circular rail replaces the rocker.',
    detail:
      'The rod circle intersects the track to locate the pin. The rail carries the support around its rim.',
    keywords: '',
  },
  keywords: 'A1495 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('曲柄半径', 0.39, 0.71, 0.01, 0.57), range('环轨半径', 1.32, 1.64, 0.01, 1.49)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        D = [2.86, 0],
        B = xy(0, 0, a, t),
        P = crossing(B, D, 2.59, b)
      return { A, B, D, P }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 1],
        ['BP', 2],
      ],
      {
        fixed: 'A',
        trace: 'P',
        labels: [
          ['B', '曲柄销', -1],
          ['P', '弧轨滑销'],
        ],
        readout: ['摇臂摆角', p => angle(p.D, p.P) / deg],
        unit: '°',
        races: [['D', 'P']],
        width: 6.56,
        height: 4.18,
        center: [1.69, 0],
      }
    )
  },
})
