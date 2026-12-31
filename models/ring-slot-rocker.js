import { model, range, xy, crossing, angle, orange, brass, dist } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 53,
  classicTopic: 7,
  cat: '凸轮',
  facets: { motion: ['旋转 → 摆动'], purpose: ['变速'], scene: ['教学演示', '工业传动'], also: ['连杆'] },
  title: '定环轨径槽摇杆',
  type: '旋转 → 摆动',
  desc: '转槽和固定圆槽交会，共销再经连杆驱动摇臂。',
  detail: '给定环轨位置反求槽杆角度，偏移量改变转槽快慢。',
  tryIt: ['观察径向滑移何时反向。', 'Find the reversals of radial slip.'],
  reading: [
    {
      label: 'Artobolevsky № 1696 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?context_setLangCode=en&id=25034023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Fixed-ring radial rocker',
    summary: 'A rotating slot and a fixed ring share a driving pin.',
    detail: 'Phase follows the ring. Offset changes the angular speed of the radial member.',
    keywords: '',
  },
  keywords: 'A1696 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('槽轴偏移', 0.39, 0.71, 0.01, 0.52), range('中继杆长', 2.37, 2.63, 0.01, 2.49)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [-a, 0],
        O = [0, 0],
        D = [2.96, 0],
        P = xy(0, 0, 1.27, t),
        B = crossing(P, D, b, 2),
        X = xy(...A, 2.21, angle(A, P))
      return { A, O, D, P, B, X }
    }
    return diagram(
      g,
      solve,
      [
        ['AX', 1, orange, 'P', 'A'],
        ['PB', 2],
        ['DB', 3, brass],
      ],
      {
        fixed: 'AD',
        trace: 'PB',
        labels: [
          ['P', '双槽共销', -1],
          ['B', '摇杆端部'],
        ],
        readout: ['滑移半径', p => dist(p.A, p.P)],
        races: [['O', 'P']],
      }
    )
  },
})
