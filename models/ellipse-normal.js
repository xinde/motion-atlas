import { model, range, sin, cos, xy, angle, iron, orange, steel, teal, deg } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 24,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '椭圆法线渐屈仪',
  type: '曲线轨迹',
  desc: '用椭圆规的两道横尺求瞬时转动中心，再沿法线观察曲率中心。',
  detail: '两端滑销的法线交于瞬心，连接瞬心和椭圆描点就得到椭圆法线。金线是法线包络，演示一段象限内行程。',
  tryIt: [
    '增大短半轴，观察两条轨迹中哪一条向中心收缩。',
    'Increase the minor radius. Which of the two curves contracts toward the center?',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1204 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16933023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Ellipse evolute generator',
    summary: 'A trammel locates the instantaneous center and constructs the ellipse normal.',
    detail:
      'The normal through the pen passes through the intersection of the slider normals. Gold shows the envelope of these normals over part of a quadrant.',
    keywords: 'evolute',
  },
  keywords: '渐屈线 A1204 阿尔托博列夫斯基 Artobolevsky',
  angle: 34,
  controls: [range('长半轴', 1.48, 1.76, 0.01, 1.62), range('短半轴', 0.96, 1.26, 0.01, 1.13)],
  build(g, [a, b]) {
    function solve(t) {
      const u = 0.78 + 0.48 * sin(t),
        x = cos(u),
        y = sin(u),
        L = a + b,
        A = [L * x, 0],
        B = [0, L * y],
        C = [a * x, b * y],
        D = [A[0], B[1]],
        k = a * a - b * b
      return {
        A,
        B,
        C,
        D,
        E: [(k * x ** 3) / a, (-k * y ** 3) / b],
        X: [0.48, 0],
        Y: [3.14, 0],
        U: [0, 0.48],
        V: [0, 3.14],
        H: [A[0], 3.16],
        J: [3.16, B[1]],
        R: xy(...C, 2.01, angle(C, D)),
        S: xy(...C, 3.34, angle(D, C)),
      }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'A'],
        ['UV', 0, iron, 'B'],
        ['ABC', 1, orange],
        ['AH', 2, steel, 'D', 'A'],
        ['BJ', 3, steel, 'D', 'B'],
        ['CR', 4, teal, 'D', 'C'],
        ['CS', 5, teal],
      ],
      {
        trace: 'CE',
        labels: [
          ['C', '椭圆描针', -1],
          ['D', '瞬时转动中心'],
        ],
        readout: ['法线角', p => angle(p.C, p.D) / deg],
        unit: '°',
      }
    )
  },
})
