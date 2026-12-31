import { model, range, cos, deg, tan, xy, sin, PI, steel, orange, brass, dist } from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'
import { blue } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  classic: 22,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '狄奥克莱斯蔓叶线仪',
  type: '曲线轨迹',
  desc: '用两条垂直槽把滑尺的一端投影到转动半径上，生成蔓叶线。',
  detail: '滑尺两端同步升降。描点是左端到过原点和右端直线的垂足，演示上支并避开尖点处重合的销。',
  tryIt: [
    '看描点和滑尺的距离，改变起始角后比较靠近尖点的部分。',
    'Compare the foot of the perpendicular with the slide. Reduce the initial angle to approach the cusp.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1127 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16816023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Cissoid of Diocles',
    summary: 'Two perpendicular slots project the end of a sliding rule onto a rotating ray.',
    detail:
      'The ruler rises with both ends level. Its left end projects onto the ray through the right end. The stroke excludes the coincident pins at the cusp.',
    keywords: 'cissoid',
  },
  keywords: '蔓叶线 A1127 阿尔托博列夫斯基 Artobolevsky',
  angle: 87,
  controls: [range('基线长', 1.05, 1.42, 0.01, 1.25), range('起始倾角', 30, 39, 1, 33, '°')],
  build(g, [a, u]) {
    function solve(t) {
      const t1 = (u + ((55 - u) * (1 - cos(t))) / 2) * deg,
        y = a * tan(t1),
        B = [a, y],
        C = [0, y],
        D = xy(0, 0, a * sin(t1) * tan(t1), t1)
      return {
        O: [0, 0],
        B,
        C,
        D,
        U: [0, 0.34],
        V: [0, 2.16],
        X: [a, 0.34],
        Y: [a, 2.16],
        R: xy(0, 0, 2.68, t1),
        S: xy(...D, 1.36, t1 + PI / 2),
      }
    }
    return diagram(
      g,
      solve,
      [
        ['UV', 0, steel, 'C'],
        ['XY', 0, steel, 'B'],
        ['BC', 1, blue],
        ['OR', 2, orange, 'BD', 'O'],
        ['DS', 3, brass, 'C', 'D'],
      ],
      {
        fixed: 'O',
        trace: 'D',
        labels: [
          ['C', '滑尺左端', -1],
          ['D', '垂足'],
        ],
        readout: ['极径', p => dist(p.O, p.D)],
      }
    )
  },
})
