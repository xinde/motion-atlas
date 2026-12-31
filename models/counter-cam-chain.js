import {
  model,
  range,
  xy,
  crossing,
  brass,
  angle,
  deg,
  group,
  disc,
  bright,
  iron,
  ring,
  teal,
  place,
} from '../lib/solid.js'
import { localPoint, diagram } from '../lib/assemblies/diagram.js'
import { journal, spurPair } from '../lib/assemblies/gear-board.js'

export default model({
  refs: [],
  classic: 74,
  classicTopic: 8,
  cat: '齿轮',
  facets: { motion: ['旋转 → 摆动'], purpose: ['变速'], scene: ['教学演示', '工业传动'], also: ['连杆'] },
  title: '齿轮反转槽盘复合杆',
  type: '旋转 → 摆动',
  desc: '同一对齿轮分别驱动曲柄和反转槽盘。',
  detail: '在反转盘上选用偏心圆槽，三角连杆同时受曲柄销和槽壁约束。',
  tryIt: ['减小槽偏心，比较输出摆角。', 'Reduce eccentricity and compare the swing.'],
  reading: [
    {
      label: 'Artobolevsky № 2435 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19024023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Counter-rotating groove relay',
    summary: 'Two gears drive a crank and an opposing grooved disc.',
    detail: 'An eccentric circular groove and the crank pin jointly locate a ternary plate.',
    keywords: '',
  },
  keywords: 'A2435 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('环槽偏心', 0.16, 0.41, 0.01, 0.29), range('输入半径', 0.35, 0.5, 0.01, 0.44)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [-1.23, 0],
        D = [1.23, 0],
        H = xy(...D, a, -t),
        B = xy(...A, b, t),
        C = crossing(B, H, 2.47, 1.24),
        M = localPoint(B, C, 0.72, 0.41),
        F = [3.18, 1.01],
        E = crossing(M, F, 2.9, 1.97)
      return { A, B, C, D, E, H, M, F }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 2],
        ['BCM', 3],
        ['ME', 4],
        ['FE', 5, brass],
      ],
      {
        fixed: 'AF',
        trace: 'E',
        labels: [
          ['C', '槽盘共销', -1],
          ['E', '末级摇臂'],
        ],
        readout: ['输出摆角', p => angle(p.F, p.E) / deg],
        unit: '°',
        height: 5.52,
        width: 8.2,
        center: [0.88, 0.67],
        hardware(root, p) {
          journal(root, p.D, 0.194)
          const spin = spurPair(root, p.A, p.D),
            groove = group(root)
          const stud = disc(root, bright, 0, 0, 0.501, 0.062, 0.43)
          disc(groove, iron, 0, 0, 0.218, 1.46, 0.03)
          for (const r of [1.084, 1.395]) ring(groove, teal, 0, 0, 0.36, r + 0.071, r - 0.071, 0.27, 0.007)
          return (t, p) => {
            spin(t)
            place(stud, p.C)
            place(groove, p.H, -t)
          }
        },
      }
    )
  },
})
