import { model, range, sin, sqrt, iron, teal, dist, disc } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 60,
  classicTopic: 3,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '德洛内双支双曲线仪',
  type: '曲线轨迹',
  desc: '倾斜滑销推动共槽双销，两对等杆同时描出双曲线的两支。',
  detail: '两描点关于横槽对称。斜导轨采用等倾角，横坐标和高度的平方差不变。',
  tryIt: ['量两描点的间距随斜销怎样变化。', 'Compare tip separation as the oblique slider rises.'],
  reading: [
    {
      label: 'Artobolevsky № 1616 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17372023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Delone two-branch tracer',
    summary: 'An inclined slide generates two hyperbola branches simultaneously.',
    detail:
      'Pairs of equal bars reflect both tips about the horizontal guide. The chosen diagonal keeps the difference of squared coordinates constant.',
    keywords: '',
  },
  keywords: 'A1616 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('外侧杆长', 1.62, 1.92, 0.01, 1.74), range('内侧杆长', 1.06, 1.27, 0.01, 1.18)],
  build(g, [a, b]) {
    function solve(t) {
      const x = 0.55 + 0.24 * sin(t),
        w = sqrt(b * b - x * x),
        h = sqrt(a * a - w * w)
      return {
        B: [x - w, 0],
        C: [x + w, 0],
        D: [x, x],
        P: [x, h],
        Q: [x, -h],
        X: [-1.42, 0],
        Y: [2.35, 0],
        U: [0.18, 0.18],
        V: [1.89, 1.89],
      }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'BC'],
        ['BP', 1],
        ['CP', 2],
        ['BQ', 3],
        ['CQ', 4],
        ['BD', 5],
        ['DC', 6],
        ['UV', 7, teal, 'D'],
      ],
      {
        fixed: '',
        trace: 'PQ',
        labels: [
          ['P', '上支描点', -1],
          ['Q', '下支描点'],
        ],
        readout: ['上下间距', p => dist(p.P, p.Q)],
        hardware(root) {
          disc(root, iron, 1.97, 1.97, 0.81, 0.036, 1.62)
        },
      }
    )
  },
})
