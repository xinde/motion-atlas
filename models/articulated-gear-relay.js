import {
  model,
  range,
  deg,
  sin,
  xy,
  between,
  orange,
  teal,
  iron,
  brass,
  steel,
  disc,
  pin,
  angle,
  place,
  PI,
} from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { gear } from '../lib/gears.js'

export default model({
  refs: [],
  classic: 30,
  classicTopic: 5,
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 旋转', '摆动 → 直线'],
    purpose: ['动力传递', '运动合成'],
    scene: ['教学演示', '工业传动'],
    also: ['连杆'],
  },
  title: '折臂齿轮随动滑座',
  type: '旋转 → 旋转',
  desc: '两对随杆移动的惰轮传递旋转，末轮轴心还可以沿横槽平移。',
  detail:
    '首、中、末轮等大。每段惰轮两侧的转向反转两次，抵消了杆件摆动带来的附加角度。演示截取避免两臂重合的工作范围。',
  tryIt: [
    '看首末轮上的橙色标记，比较滑座移动时它们的相位。',
    'Compare the marks on the first and last wheels as the slide moves.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 2456 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19049023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Articulated gear relay',
    summary: 'A folding relay transmits rotation to a wheel on a moving slide.',
    detail:
      'Each arm carries an idler between equal gears. Two reversals cancel the contribution from the swinging arm. The stroke avoids folding the links onto each other.',
    keywords: 'geared slider',
  },
  keywords: '差动曲柄 A2456 阿尔托博列夫斯基 Artobolevsky',
  angle: 53,
  controls: [range('折臂幅度', 22, 49, 1, 39, '°'), range('输入转数', 1, 3, 1, 2)],
  build(g, [a, n]) {
    function solve(t) {
      const u = a * deg * sin(t),
        A = [0, 0],
        B = xy(0, 0, 1.8, u),
        C = [2 * B[0], 0]
      return { A, B, C, D: between(A, B), E: between(B, C), X: [2.16, 0], Y: [3.86, 0] }
    }
    return diagram(
      g,
      solve,
      [
        ['ABD', 1, orange],
        ['BCE', 2, teal],
        ['XY', 3, iron, 'C'],
      ],
      {
        fixed: 'A',
        trace: 'C',
        width: 5.43,
        height: 4.14,
        center: [1.8, 0],
        labels: [
          ['A', '输入轮轴', -1],
          ['C', '末轮滑轴'],
        ],
        readout: ['轴心间距', p => p.C[0]],
        hardware(root) {
          const wheels = [...'ADBEC'].map((id, i) => {
            const wheel = gear(root, 0, 0, 0.12, 18, 0.05, i % 2 ? brass : steel, {
              d: 0.156,
              h: 0.074,
              detail: false,
              window: 4,
            })
            disc(wheel, orange, 0.155, 0, 0.084, 0.036, 0.012)
            if (i) pin(wheel, 0, 0, -0.084, i <= 2 ? 0.148 : 0.372, 0.06, 0)
            return [id, wheel]
          })
          return (t, p) => {
            const u = angle(p.A, p.B)
            wheels.forEach(([id, wheel], i) =>
              place(wheel, p[id], i % 2 ? PI / 18 + (i === 1 ? 2 : -2) * u - n * t : n * t)
            )
          }
        },
      }
    )
  },
})
