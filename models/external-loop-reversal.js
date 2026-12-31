import { model, range, xy, deg, angle, brass, orange, teal, dist, steel, place, PI } from '../lib/solid.js'
import { diagram, level } from '../lib/assemblies/diagram.js'
import { gear } from '../lib/gears.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 75,
  classicTopic: 8,
  cat: '轮系',
  facets: {
    motion: ['旋转 → 旋转', '旋转 → 间歇'],
    purpose: ['换向', '变速'],
    scene: ['教学演示', '工业传动'],
    also: ['齿轮'],
  },
  title: '外滚行星短时反转',
  type: '旋转 → 旋转',
  desc: '外滚行星的延长销带动同轴槽杆短时倒转。',
  detail: '节圆处瞬时停下，超出节圆时出现小回环。用径向槽展示停顿到反向的演变。',
  tryIt: ['把伸出半径调过 0.5，观察反向区间。', 'Pass 0.5 and find the reversal zone.'],
  reading: [
    {
      label: 'Artobolevsky № 2404 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=18988023&mainNaviState=browsen.images.viewer',
    },
    {
      label: 'Artobolevsky № 2440 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19030023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Epicyclic short reversal',
    summary: 'An extended planet pin briefly reverses a coaxial arm.',
    detail:
      'At pitch radius the pin stops momentarily. Outside it the path loops. A radial slot shows the transition.',
    keywords: '',
  },
  keywords: 'A2404 A2440 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('伸出半径', 0.41, 0.9, 0.01, 0.72), range('初始相位', 0, 90, 1, 23, '°')],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        B = xy(0, 0, 1.5, t),
        C = xy(...B, a, 3 * t + b * deg),
        X = xy(0, 0, 2.67, angle(A, C))
      return { A, B, C, X }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0, brass],
        ['BC', 2, orange],
        ['AX', 3, teal, 'C', 'A'],
      ],
      {
        fixed: 'A',
        trace: 'C',
        labels: [
          ['B', '行星轴', -1],
          ['C', '外滚描点'],
        ],
        readout: ['滑移半径', p => dist(p.A, p.C)],
        hardware(root) {
          gear(root, 0, 0, level(1), 40, 0.05, steel, { h: 0.076, d: 0.159, detail: false })
          const planet = gear(root, 0, 0, level(1), 20, 0.05, blue, { h: 0.076, d: 0.159, detail: false })
          return (t, p) => place(planet, p.B, 3 * t + PI / 20)
        },
      }
    )
  },
})
