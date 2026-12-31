import { model, range, xy, angle, teal, dist } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 34,
  classicTopic: 5,
  cat: '连杆',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速', '动力传递'], scene: ['教学演示', '工业传动'] },
  title: '偏轴转槽非匀速传动',
  type: '旋转 → 旋转',
  desc: '偏轴槽杆每圈都追上输入曲柄，但中途有快有慢。',
  detail: '锁定半径大于两轴间距，输出杆能完整回转。用端销相对输出轴的极角求瞬时速比，平均速比始终为一。',
  tryIt: ['增大轴距，看速度波动集中在哪一侧。', 'Increase the offset and find the side where the speed peaks.'],
  reading: [
    {
      label: 'Artobolevsky № 986 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16536023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Offset slotted rotary drive',
    summary: 'An offset slotted link catches up with its crank once per turn.',
    detail:
      'The clamped radius exceeds shaft spacing. The polar angle about the output pivot gives a varying instantaneous ratio with unit mean.',
    keywords: 'variable speed coupling',
  },
  keywords: '不等速 A986 阿尔托博列夫斯基 Artobolevsky',
  angle: 126,
  controls: [range('锁定半径', 1.38, 1.74, 0.01, 1.52), range('平行轴偏距', 0.32, 0.86, 0.01, 0.66)],
  build(g, [r, e]) {
    function solve(t) {
      const A = [0, 0],
        D = [e, 0],
        B = xy(0, 0, r, t)
      return { A, D, B, X: xy(...D, r + e + 0.19, angle(D, B)) }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['DX', 1, teal, 'B', 'D'],
      ],
      {
        fixed: 'A',
        front: 'D',
        trace: 'B',
        labels: [
          ['A', '输入轮轴', -1],
          ['D', '输出转轴'],
        ],
        readout: ['瞬时速比值', p => (r * r - e * p.B[0]) / dist(p.B, p.D) ** 2],
      }
    )
  },
})
