import { model, range, xy, sqrt, orange, steel, teal, iron, disc } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { spurPair } from '../lib/assemblies/gear-board.js'

export default model({
  refs: [],
  classic: 71,
  classicTopic: 8,
  cat: '齿轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['运动合成'], scene: ['教学演示', '工业传动'], also: ['连杆'] },
  title: '对转双杆 T 形滑块',
  type: '旋转 → 直线',
  desc: '两根对转曲柄在横梁两侧分开施力。',
  detail: '等长杆的水平分量相反，中销沿竖直导轨运动。',
  tryIt: ['调横梁宽度，看连杆横向倾斜变化。', 'Change beam width and compare rod tilt.'],
  reading: [
    {
      label: 'Artobolevsky № 2436 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19025023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Counter-rotating T slide',
    summary: 'Opposite cranks act at separate ends of a crosshead.',
    detail: 'Equal rods have opposite lateral components. The center runs vertically.',
    keywords: '',
  },
  keywords: 'A2436 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('曲柄半径', 0.39, 0.67, 0.01, 0.55), range('横梁半宽', 0.54, 0.83, 0.01, 0.69)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [-1, 0],
        D = [1, 0],
        B = xy(...A, a, t),
        C = [-B[0], B[1]],
        y = B[1] + sqrt(2.52 ** 2 - (B[0] + b) ** 2)
      return { A, D, B, C, E: [-b, y], F: [b, y], P: [0, y], X: [0, 1.32], Y: [0, 3.49] }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 1, orange],
        ['DC', 1, orange],
        ['BE', 2, steel],
        ['CF', 2, steel],
        ['EFP', 3, teal],
        ['XY', 4, iron, 'P'],
      ],
      {
        fixed: 'AD',
        trace: 'P',
        labels: [
          ['B', '左曲柄', -1],
          ['P', '横梁中销'],
        ],
        readout: ['描点高度', p => p.P[1]],
        width: 4.92,
        height: 5.28,
        center: [0, 1.24],
        hardware(root) {
          disc(root, iron, 0.116, 3.49, 0.475, 0.03, 0.95)
          return spurPair(root, [-1, 0], [1, 0])
        },
      }
    )
  },
})
