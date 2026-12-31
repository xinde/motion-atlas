import {
  model,
  range,
  sin,
  xy,
  angle,
  iron,
  orange,
  teal,
  brass,
  group,
  PI,
  pulley,
  steel,
  rodY,
  bright,
  box,
  place,
} from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 68,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['连杆'] },
  title: '等截距指数曲线仪',
  type: '曲线轨迹',
  desc: '固定切线在横轴上的截距差，薄轮沿指数曲线滚动。',
  detail: '横尺带动竖槽，斜尺约束滚轮方向。按无侧滑模型解算纵坐标。',
  tryIt: ['比较左右两端的切线斜率。', 'Compare slopes at the two ends.'],
  reading: [
    {
      label: 'Artobolevsky № 1232 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16961023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Constant-intercept exponential tracer',
    summary: 'A constant subtangent generates an exponential curve.',
    detail:
      'A vertical slide travels with the base. The diagonal steers a wheel under the no-side-slip constraint.',
    keywords: '',
  },
  keywords: 'A1232 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('切距', 1.28, 1.86, 0.01, 1.55), range('初始高度', 0.76, 1.13, 0.01, 0.94)],
  build(g, [a, b]) {
    function solve(t) {
      const x = 1.02 * sin(t),
        y = b * Math.exp(x / a),
        A = [x - a, 0],
        B = [x, 0],
        K = [x, y]
      return { A, B, K, X: [-3.15, 0], Y: [1.4, 0], V: [x, 2.87], U: xy(...K, 3.32, angle(K, A)) }
    }
    return diagram(
      g,
      solve,
      [
        ['XY', 0, iron, 'AB'],
        ['AB', 1, orange],
        ['BV', 3, teal, 'K', 'B'],
        ['KU', 2, brass, 'A', 'K'],
      ],
      {
        fixed: '',
        trace: 'K',
        labels: [
          ['A', '切线截点', -1],
          ['K', '滚轮描点'],
        ],
        readout: ['描点高度', p => p.K[1]],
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
            rim.rotation.z = -(Math.hypot(a, p.K[1]) + a * Math.asinh(-a / p.K[1])) / 0.171
          }
        },
      }
    )
  },
})
