import {
  model,
  range,
  deg,
  cos,
  xy,
  PI,
  angle,
  orange,
  teal,
  brass,
  dist,
  group,
  pulley,
  steel,
  rodY,
  bright,
  box,
  iron,
  place,
  hypot,
} from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 69,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '维亚特金双曲螺线仪',
  type: '曲线轨迹',
  desc: '径向滑尺上的轮子始终对准横臂端点。',
  detail: '横臂垂直于径向槽，滚轮无侧滑时极径与极角成反比。',
  tryIt: ['把极角增大一倍，比较极径。', 'Double the polar angle and compare the radius.'],
  reading: [
    {
      label: 'Artobolevsky № 1233 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16962023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Vyatkin hyperbolic spiral',
    summary: 'A radial slide aims its wheel at a perpendicular arm.',
    detail: 'The no-side-slip solution makes radius inversely proportional to polar angle.',
    keywords: '',
  },
  keywords: 'A1233 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('切向偏距', 1.53, 2.09, 0.01, 1.82), range('起始极角', 52, 78, 1, 65, '°')],
  build(g, [a, b]) {
    function solve(t) {
      const u = b * deg + 1.75 * (1 - cos(t)),
        O = [0, 0],
        A = xy(0, 0, a, u + PI / 2),
        K = xy(0, 0, a / u, u)
      return { O, A, K, R: xy(0, 0, 2.59, u), X: xy(...K, 3.33, angle(K, A)) }
    }
    return diagram(
      g,
      solve,
      [
        ['OA', 1, orange],
        ['OR', 3, teal, 'K', 'O'],
        ['KX', 2, brass, 'A', 'K'],
      ],
      {
        fixed: 'O',
        trace: 'K',
        labels: [
          ['A', '侧向支点', -1],
          ['K', '滚轮描点'],
        ],
        readout: ['极径', p => dist(p.O, p.K)],
        hardware(root) {
          const shoe = group(root, 0, 0, 0.175),
            wheel = group(shoe)
          wheel.rotation.x = PI / 2
          const rim = pulley(wheel, 0, 0, 0, 0.171, steel, 0.074, 5, 0.052, false)
          rodY(shoe, bright, 0, 0, 0, 0.044, 0.31)
          for (const dir of [-1, 1]) box(shoe, brass, 0, dir * 0.124, 0.142, 0.094, 0.045, 0.31)
          box(shoe, iron, 0, 0, 0.288, 0.108, 0.294, 0.052)
          return (t, p) => {
            place(shoe, p.K, angle(p.A, p.K))
            rim.rotation.z = (a * (Math.asinh(a / dist(p.O, p.K)) - hypot(1, dist(p.O, p.K) / a))) / 0.171
          }
        },
      }
    )
  },
})
