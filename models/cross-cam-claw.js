import {
  model,
  range,
  cos,
  sin,
  deg,
  teal,
  brass,
  pin,
  group,
  T,
  TAU,
  hole,
  plate,
  steel,
  orange,
  PI,
  box,
  iron,
  rodX,
  bright,
  ring,
} from '../lib/solid.js'
import { diagram, level } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 88,
  classicTopic: 9,
  cat: '凸轮',
  facets: { motion: ['曲线轨迹'], purpose: ['运动合成'], scene: ['教学演示', '摄影与影像'] },
  title: '正交凸轮抓片轨迹',
  type: '曲线轨迹',
  desc: '同一根轴的两片凸轮分别控制抓片点的横移和升降。',
  detail: '用两片等宽偏心圆简化原轮廓，交叉轭的交点给出抓片位置，省略胶片。',
  tryIt: ['改变相位差，看工作轨迹变扁还是变宽。', 'Compare the path as phasing changes.'],
  reading: [
    {
      label: 'Artobolevsky № 3206 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25582023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Cross-cam claw path',
    summary: 'A common shaft sets both coordinates of a film claw.',
    detail:
      'Circular eccentrics replace the cam contours. The crossed slots locate the pickup point. Film is omitted.',
    keywords: '',
  },
  keywords: 'A3206 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('水平偏心', 0.23, 0.51, 0.01, 0.38), range('相位差', 0, 54, 1, 25, '°')],
  build(g, [a, b]) {
    function solve(t) {
      const x = a * cos(t),
        y = 0.44 * sin(t + b * deg)
      return { P: [x, y], U: [x, -1.17], V: [x, 1.17], H: [-1.17, y], J: [1.17, y] }
    }
    return diagram(
      g,
      solve,
      [
        ['UV', 4, teal, 'P'],
        ['HJ', 5, brass, 'P'],
      ],
      {
        width: 4.62,
        height: 4.47,
        trace: 'P',
        labels: [['P', '抓片销']],
        readout: ['横向位置', p => p.P[0]],
        hardware(root) {
          pin(root, 0, 0, 0, 0.714, 0.061)
          const stack = [a, 0.44].map((e, i) => {
            const part = group(root),
              sh = new T.Shape(),
              z = 0.182 + i * 0.373
            sh.absarc(e, 0, 0.641, 0, TAU)
            hole(sh, 0, 0, 0.078)
            plate(part, i ? steel : orange, sh, 0, 0, z, 0.169, 0)
            const yoke = group(root)
            yoke.rotation.z = (i * PI) / 2
            for (const s of [-1, 1]) {
              box(yoke, iron, s * 0.712, 0, z, 0.13, 2.52, 0.212)
              box(yoke, teal, 0, s * 1.32, z, 1.56, 0.126, 0.217)
            }
            box(yoke, teal, 0, 1.29, (level(4 + i) + z) / 2, 0.122, 0.101, level(4 + i) - z)
            const support = group(root)
            support.rotation.z = (i * PI) / 2
            rodX(support, bright, 0, -1.537, z, 0.054, 1.998)
            for (const s of [-1, 1]) box(support, iron, s * 1.05, -1.537, z / 2, 0.112, 0.188, z + 0.116)
            ring(yoke, brass, 0, -1.537, z, 0.144, 0.068, 0.38, 0.005).rotation.y = PI / 2
            return { part, yoke }
          })
          return (t, p) =>
            stack.forEach(({ part, yoke }, i) => {
              part.rotation.z = t + i * b * deg
              yoke.position.set(i ? 0 : p.P[0], i ? p.P[1] : 0, 0)
            })
        },
      }
    )
  },
})
