import { model, range, xy, angle, deg, tan, PI, brass, teal, dist } from '../lib/solid.js'
import { localPoint, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 65,
  classicTopic: 3,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '折角槽尺移圆仪',
  type: '曲线轨迹',
  desc: '转臂上的直角横尺与折角槽相交，复制一个偏转放大的圆。',
  detail: '两槽共轴且夹角固定，横尺始终垂直于第一槽，构成相似直角三角形。',
  tryIt: ['增大折角，观察圆心和半径一起改变。', 'Increase the bend and compare both centers and radii.'],
  reading: [
    {
      label: 'Artobolevsky № 1365 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=17114023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Angled-slot circle copier',
    summary: 'A cross rule copies a circle at a changed scale and angle.',
    detail: 'Two rigidly angled slots and a normal rule form similar right triangles.',
    keywords: '',
  },
  keywords: 'A1365 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('折角', 22, 41, 1, 31, '°'), range('基圆半径', 0.37, 0.69, 0.01, 0.57)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        O = [2.05, 0],
        B = xy(...O, b, t),
        u = angle(A, B),
        v = a * deg,
        C = localPoint(A, B, 1, tan(v))
      return { A, O, B, C, U: xy(0, 0, 3.04, u), V: xy(0, 0, 3.91, u + v), X: xy(...B, 2.63, u + PI / 2) }
    }
    return diagram(
      g,
      solve,
      [
        ['OB', 0],
        ['AU', 1, brass, 'B', 'A'],
        ['AV', 2, brass, 'C', 'A'],
        ['BX', 3, teal, 'C', 'B'],
      ],
      {
        fixed: 'OA',
        trace: 'BC',
        labels: [
          ['B', '原圆描点', -1],
          ['C', '移圆描点'],
        ],
        readout: ['半径倍率', p => dist(p.A, p.C) / dist(p.A, p.B)],
      }
    )
  },
})
