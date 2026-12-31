import { model, range, sqrt, xy, sin, deg, crossing, brass, teal, steel } from '../lib/solid.js'
import { sum, diagram } from '../lib/assemblies/diagram.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 7,
  classicTopic: 2,
  cat: '连杆',
  facets: { motion: ['摆动 → 直线', '曲线轨迹'], purpose: ['轨迹绘制', '导向与支承'], scene: ['教学演示'] },
  title: '布里卡尔直线机构',
  type: '摆动 → 直线',
  desc: '把平行四边形、风筝形和交叉四边形接成一条直线导向链。',
  detail: '左端先复制输入杆的方向，右侧闭环选择交叉装配分支。描杆中点走圆弧，两端各走一条直线。',
  tryIt: [
    '看中间铰点如何沿圆弧运动，再比较描杆两端。',
    'Watch the center joint follow an arc while both ends stay on straight paths.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 711 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16513023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Bricard straight-line linkage',
    summary: 'A parallelogram, kite and crossed loop form a straight-line guide.',
    detail:
      'The left loop copies the input direction. The crossed assembly on the right constrains both ends of a rod whose midpoint moves on a circle.',
    keywords: 'bricard inversor',
  },
  keywords: '正交直线 A711 阿尔托博列夫斯基 Artobolevsky',
  angle: 17,
  controls: [range('基准杆长', 0.86, 1.18, 0.01, 1), range('工作摆幅', 6, 15, 1, 12, '°')],
  build(g, [l, stroke]) {
    function solve(t) {
      const O = [-l, 0],
        A = [0, 0],
        B = [l, 0],
        r = l * sqrt(2)
      const M = xy(0, 0, r, (104 + stroke * sin(t)) * deg),
        N = sum(O, M),
        P = crossing(N, B, r, 2 * l)
      return { O, A, B, M, N, P, Q: [0, 2 * M[1]], D: [2 * M[0], 0] }
    }
    return diagram(
      g,
      solve,
      [
        ['ON', 0],
        ['AM', 3],
        ['NM', 2, brass],
        ['NP', 1],
        ['BP', 0, teal],
        ['PQ', 4, blue],
        ['QDM', 5, steel],
      ],
      {
        fixed: 'OAB',
        trace: 'QD',
        labels: [
          ['P', '风筝形顶点'],
          ['Q', '垂直描针', -1],
          ['D', '水平描针'],
        ],
        readout: ['描点高度', p => p.Q[1]],
      }
    )
  },
})
