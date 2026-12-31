import { model, pick, range, xy, PI, crossing, orange, teal, steel, brass } from '../lib/solid.js'
import { diagram, level } from '../lib/assemblies/diagram.js'
import { gear } from '../lib/gears.js'

export default model({
  refs: [],
  classic: 4,
  classicTopic: 1,
  cat: '齿轮',
  facets: {
    motion: ['曲线轨迹', '旋转 → 直线'],
    purpose: ['轨迹绘制', '导向与支承'],
    scene: ['教学演示', '工业传动'],
    also: ['连杆'],
  },
  title: '齿轮五杆对称导向',
  type: '曲线轨迹',
  desc: '一对啮合齿轮约束两侧曲柄，等长连杆的交点沿中线往复。',
  detail: '镜像装配下，两曲柄销互为镜像，交点必在对称轴上。改变曲柄相对齿轮的安装角，交点便偏出中线。',
  tryIt: [
    '切换错位装配，查看横向偏差何时改变符号。',
    'Offset one crank and watch the lateral error change sign.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 2526 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19133023&mainNaviState=browsen.images.viewer',
    },
    {
      label: 'Atlas of geared five-bars',
      url: 'https://rbb.union.edu/courses/mer312/content/data/Lectures/Atlas%20Geared%20Fivebar.pdf#page=1',
    },
  ],
  english: {
    title: 'Geared five-bar guide',
    summary: 'Meshing gears constrain two equal cranks and their joint to a symmetry axis.',
    detail:
      'Mirrored crank pins make the coupler joint equidistant from both sides. Reindexing a crank on its gear breaks the symmetry.',
    keywords: 'geared five bar',
  },
  keywords: '齿轮连杆 直线 A2526 阿尔托博列夫斯基 Artobolevsky',
  angle: 116,
  controls: [pick('齿轮相位', ['镜像装配', '错位装配'], 0), range('曲柄半径', 0.45, 0.78, 0.01, 0.66)],
  build(g, [mode, r]) {
    const A = [-1, 0],
      D = [1, 0]
    function solve(t) {
      const B = xy(...A, r, t),
        C = xy(...D, r, PI - t + mode * 0.61)
      return { A, D, B, C, P: crossing(B, C, 2.11, 2.11) }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 1],
        ['BP', 2],
        ['DC', 1, orange],
        ['CP', 3, teal],
      ],
      {
        fixed: 'AD',
        trace: 'P',
        width: 4.92,
        height: 4.78,
        center: [0, 0.83],
        hardware(root) {
          const pair = [A, D].map((p, i) =>
            gear(root, ...p, level(0), 32, 1 / 16, i ? steel : brass, { h: 0.073, d: 0.15, detail: false })
          )
          return t => {
            pair[0].rotation.z = t
            pair[1].rotation.z = PI / 32 - t
          }
        },
        labels: [
          ['P', '合成铰点'],
          ['B', '曲柄销', -1],
        ],
        readout: ['横向偏差', p => p.P[0]],
      }
    )
  },
})
