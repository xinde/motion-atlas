import { model, range, xy, crossing, between, teal, angle, deg } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 10,
  classicTopic: 2,
  cat: '间歇',
  facets: {
    motion: ['旋转 → 摆动', '旋转 → 间歇'],
    purpose: ['分度'],
    scene: ['教学演示', '自动化'],
    also: ['连杆'],
  },
  title: '圆弧段六杆停歇',
  type: '旋转 → 摆动',
  desc: '连杆尾点经过一段近圆弧时，末级摇杆几乎静止。',
  detail: '采用图谱中的六杆布局，重新选取尺寸。短接杆在近圆弧段绕几乎不动的外端折转，随后带动长摇杆摆动。',
  tryIt: [
    '在零度附近慢慢转，比较短接杆和蓝色输出杆的角速度。',
    'Scrub near zero. Compare the short connector and the blue output rocker.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 749 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16601023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Six-bar arc dwell',
    summary: 'A near-circular coupler arc briefly holds the final rocker almost still.',
    detail:
      'The six-bar layout uses resynthesized dimensions. The short connector turns around its nearly stationary outer end before the rocker swings away.',
    keywords: 'circular dwell',
  },
  keywords: '多杆停歇 A749 阿尔托博列夫斯基 Artobolevsky',
  angle: 204,
  controls: [range('后伸系数', 0.33, 0.37, 0.01, 0.36), range('末级杆长', 2.08, 2.22, 0.01, 2.12)],
  build(g, [e, v]) {
    function solve(t) {
      const A = [0, 0],
        D = [2.6, 0],
        B = xy(0, 0, 0.65, t),
        C = crossing(B, D, 3.75 * 0.65, 1.9 * 0.65)
      const G = crossing(A, D, 2.6, 6.65 * 0.65, -1),
        E = between(B, C, -e),
        F = crossing(G, E, 2.8 * 0.65, v * 0.65)
      return { A, B, C, D, E, F, G }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['ECB', 2],
        ['DC', 1, teal],
        ['EF', 3],
        ['GF', 1, blue],
      ],
      {
        fixed: 'ADG',
        trace: 'E',
        labels: [
          ['E', '尾点'],
          ['F', '输出摇杆端', -1],
        ],
        readout: ['输出摆角', p => angle(p.G, p.F) / deg],
        unit: '°',
      }
    )
  },
})
