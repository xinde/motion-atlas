import {
  model,
  range,
  xy,
  crossing,
  between,
  angle,
  teal,
  deg,
  brass,
  steel,
  pin,
  disc,
  orange,
  place,
  PI,
} from '../lib/solid.js'
import { diagram, level } from '../lib/assemblies/diagram.js'
import { gear } from '../lib/gears.js'

export default model({
  refs: [],
  classic: 78,
  classicTopic: 8,
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 旋转', '旋转 → 摆动'],
    purpose: ['运动合成', '变速'],
    scene: ['教学演示', '工业传动'],
    also: ['连杆'],
  },
  title: '摆动轴心齿段随动',
  type: '旋转 → 旋转',
  desc: '摇臂同时托住一对齿轮，滑杆在定点套内穿行。',
  detail: '滑杆方向给出大轮转角。两轮啮合角要在摇臂坐标系内计算，齿段用整轮代替。',
  tryIt: ['观察摇臂反向前后小轮标记的方向。', 'Compare the pinion mark before and after rocker reversal.'],
  reading: [
    {
      label: 'Artobolevsky № 2457 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19050023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Rocking gear segment drive',
    summary: 'A rocker carries a gear pair while a sliding arm follows a fixed sleeve.',
    detail:
      'Gear rotation is measured relative to the rocker. The slotted arm sets the large gear angle and a full wheel represents the sector.',
    keywords: '',
  },
  keywords: 'A2457 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('导套高度', 2.18, 2.86, 0.01, 2.47), range('输入曲柄', 0.38, 0.63, 0.01, 0.5)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        D = [2.44, 0],
        B = xy(0, 0, b, t),
        C = crossing(B, D, 2.18, 1.99),
        F = between(D, C, 0.4),
        K = [4.21, a],
        X = xy(...F, 4.27, angle(F, K))
      return { A, B, C, D, F, K, X }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['BC', 1],
        ['DCF', 2],
        ['FX', 4, teal, 'K', 'F'],
      ],
      {
        fixed: 'ADK',
        trace: 'F',
        labels: [
          ['C', '移动轮轴', -1],
          ['K', '导套轴'],
        ],
        readout: ['导杆角', p => angle(p.F, p.K) / deg],
        unit: '°',
        hardware(root) {
          const pair = [32, 16].map((n, i) =>
            gear(root, 0, 0, level(3), n, 1.194 / 24, i ? brass : steel, { d: 0.141, h: 0.073, detail: false })
          )
          pin(pair[1], 0, 0, -0.075, 0.081, 0.061, 0)
          disc(pair[1], orange, 0.141, 0, 0.08, 0.032, 0.015)
          return (t, p) => {
            const u = angle(p.F, p.K),
              v = angle(p.F, p.C)
            place(pair[0], p.F, u)
            place(pair[1], p.C, 3 * v - 2 * u + PI / 16)
          }
        },
      }
    )
  },
})
