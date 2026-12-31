import { model, range, xy, between, iron, disc } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 57,
  classicTopic: 7,
  cat: '连杆',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '行程调节'], scene: ['教学演示', '机床'] },
  title: '等长共销双直线',
  type: '旋转 → 直线',
  desc: '等长曲柄和连杆穿过共轴位置，让延长端走另一条直线。',
  detail: '演示选择连续通过死点的分支，用前置横槽隔开重合的轴。换支挡块省略。',
  tryIt: ['停在四分之一圈，看哪两轴重合。', 'Stop at a quarter turn to see the coincident axes.'],
  reading: [
    {
      label: 'Artobolevsky № 1481 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/imagesViewer_content.jsp?id=17232023&skipSearchBar=1',
    },
    {
      label: 'Artobolevsky № 1484 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17235023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Equal-link branch selection',
    summary: 'Equal links pass through a coincident position with a perpendicular tip path.',
    detail:
      'The continuous branch is prescribed through dead center. A front slot separates the pins and the branch stops are omitted.',
    keywords: '',
  },
  keywords: 'A1481 A1484 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('等杆长', 0.87, 1.3, 0.01, 1.14), range('描点分数', 0.17, 0.37, 0.01, 0.24)],
  build(g, [a, b]) {
    function solve(t) {
      const O = [0, 0],
        B = xy(0, 0, a, t),
        C = [2 * B[0], 0],
        D = [0, 2 * B[1]],
        P = between(C, D, b)
      return { O, B, C, D, P, X: [-2.83, 0], Y: [2.83, 0] }
    }
    return diagram(
      g,
      solve,
      [
        ['OB', 0],
        ['CDBP', 1],
        ['XY', 2, iron, 'C'],
      ],
      {
        fixed: 'O',
        trace: 'DP',
        labels: [
          ['D', '反向延长点', -1],
          ['P', '杆上描点'],
        ],
        readout: ['滑销坐标', p => p.C[0]],
        hardware(root, p) {
          for (const x of [p.X[0], p.Y[0]]) disc(root, iron, x, 0.118, 0.25, 0.03, 0.5)
        },
      }
    )
  },
})
