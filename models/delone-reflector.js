import { model, range, xy, sqrt, iron, orange } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 58,
  classicTopic: 7,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '德洛内镜像圆规',
  type: '曲线轨迹',
  desc: '两枚共槽滑销把曲柄圆反射到直槽另一侧。',
  detail: '菱形的对角线互相垂直平分，两个描点横坐标相同，高度相反。',
  tryIt: ['比较两个圆的旋向。', 'Which way does each circle turn?'],
  reading: [
    {
      label: 'Artobolevsky № 1557 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17310023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Delone reflecting linkage',
    summary: 'A rhombus reflects the crank circle across a slot.',
    detail: 'The bisecting diagonals keep both tips at the same horizontal coordinate and opposite heights.',
    keywords: '',
  },
  keywords: 'A1557 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('圆心高度', 0.93, 1.22, 0.01, 1.08), range('画圆半径', 0.35, 0.6, 0.01, 0.46)],
  build(g, [a, b]) {
    function solve(t) {
      const F = [0, a],
        B = xy(...F, b, t),
        d = sqrt(2.44 ** 2 - B[1] ** 2),
        A = [B[0] - d, 0],
        C = [B[0] + d, 0],
        P = [B[0], -B[1]]
      return { F, A, B, C, P, X: [-3.14, 0], Y: [3.14, 0] }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'AC'],
        ['FB', 1, orange],
        ['AB', 2],
        ['BC', 3],
        ['AP', 4],
        ['CP', 5],
      ],
      {
        fixed: 'F',
        trace: 'BP',
        labels: [
          ['B', '原圆描点', -1],
          ['P', '镜像描点'],
        ],
        readout: ['描点高度', p => p.B[1]],
      }
    )
  },
})
