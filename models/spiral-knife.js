import {
  model,
  range,
  deg,
  PI,
  cos,
  tan,
  xy,
  orange,
  dist,
  group,
  pulley,
  steel,
  rodY,
  bright,
  box,
  brass,
  iron,
  place,
  angle,
} from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 21,
  classicTopic: 4,
  cat: '绘图',
  facets: { motion: ['曲线轨迹'], purpose: ['轨迹绘制'], scene: ['教学演示', '测绘制图'], also: ['滚动导向'] },
  title: '等角滚轮螺线仪',
  type: '曲线轨迹',
  desc: '将薄轮相对径向导杆偏转一个固定角，轮缘滚过对数螺线。',
  detail: '按纯滚动约束计算半径，忽略侧滑。轮面始终沿螺线切向，一轮演示沿原路返回，便于比较不同半径处的增量。',
  tryIt: [
    '减小轮面倾角，对比内外圈的距离。',
    'Decrease the wheel angle and compare the spacing at the outer turn.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 1234 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=16963023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Equiangular spiral tracer',
    summary: 'A wheel held at a fixed angle to a radial guide rolls along a logarithmic spiral.',
    detail:
      'The no-slip solution keeps the wheel tangent to the trace. The stroke reverses along the same path, with no lateral slip modeled.',
    keywords: 'logarithmic spiral',
  },
  keywords: '对数螺线 A1234 阿尔托博列夫斯基 Artobolevsky',
  angle: 124,
  controls: [range('轮面倾角', 76, 83, 1, 79, '°'), range('初始半径', 0.51, 0.73, 0.01, 0.6)],
  build(g, [a, s]) {
    const alpha = a * deg
    function solve(t) {
      const u = PI * (1 - cos(t)),
        r = s * Math.exp(u / tan(alpha))
      return { A: [0, 0], K: xy(0, 0, r, u), X: xy(0, 0, 3.65, u) }
    }
    return diagram(g, solve, [['AX', 2, orange, 'K', 'A']], {
      fixed: 'A',
      trace: 'K',
      labels: [
        ['A', '极点', -1],
        ['K', '滚轮中心'],
      ],
      readout: ['极径', p => dist(p.A, p.K)],
      hardware(root) {
        const fork = group(root, 0, 0, 0.193),
          wheel = group(fork)
        const rim = pulley(wheel, 0, 0, 0, 0.19, steel, 0.085, 5, 0.068, false)
        wheel.rotation.x = PI / 2
        rodY(fork, bright, 0, 0, 0, 0.058, 0.35)
        for (const s of [-1, 1]) box(fork, brass, 0, s * 0.129, 0.136, 0.104, 0.056, 0.286)
        box(fork, iron, 0, 0, 0.277, 0.11, 0.316, 0.05)
        return (t, p) => {
          place(fork, p.K, angle(p.A, p.K) + alpha)
          rim.rotation.z = -(dist(p.A, p.K) - s) / (0.19 * cos(alpha))
        }
      },
    })
  },
})
