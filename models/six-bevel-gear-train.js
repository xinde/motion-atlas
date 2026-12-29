import {
  PI,
  ring,
  disc,
  group,
  bore,
  bench,
  rodX,
  tag,
  model,
  pick,
  range,
  steel,
  dark,
  bright,
  orange,
  iron,
} from '../lib/solid.js'
import { bevelAngle } from '../lib/bevel.js'
import { trio, bearing } from '../lib/transmission.js'

export default model({
  refs: [226],
  cat: '轮系',
  facets: { motion: ['旋转 → 旋转'], purpose: ['运动合成', '增速'], scene: ['工业传动'], also: ['齿轮'] },
  title: '六锥轮合成传动',
  type: '同齿数输入 → 差动增速',
  desc: '右边的三轮产生两路反向输入。左边的行星架和侧轮再把这两个转动合成到输出轴。',
  detail:
    '沿水平轴的同一正方向计数。行星架转一圈，右侧轮反转一圈，左输出轮相对行星架前进两圈。按等齿差速约束，左轮相对机架前进三圈。原图所称的两圈在这里标作相对转数，便于区分参考系。',
  english: {
    title: 'Six-bevel gear train',
    summary:
      'The three gears on the right produce opposite rotations. The left carrier and side gear combine them at the output.',
    detail:
      'Measure both side gears from the same end of the horizontal shaft. If the carrier turns once and the right gear turns once in reverse, the left gear advances two turns relative to the carrier. Equal tooth counts give three turns relative to the frame. The two turns in the original description are measured from the carrier.',
  },
  controls: [range('每轮齿数', 14, 24, 2, 18, ' 齿'), pick('观察基准', ['机架', '左行星架'])],

  build(g, [n, k]) {
    const h = -1.891,
      d = 1.316,
      m = 1.491 / n
    bench(g, h, 8.128, 3.441)
    const assembly = group(g)
    const drive = trio(assembly, n, m, { x: d }),
      ep = trio(assembly, n, m, { x: -d, carrier: true })
    for (const x of [-3.328, 3.328]) bearing(g, x, 0, h)
    rodX(assembly, bright, 0, 0, 0, 0.104, 7.524)
    const tube = ring(assembly, iron, 0, 0, 0, 0.233, 0.119, 0.46, 0.012)
    tube.rotation.y = PI / 2
    for (const [o, m] of [
      [drive.r, steel],
      [ep.l, orange],
    ]) {
      ring(o, m, 0, 0, 1.379, 0.227, bore, 0.694, 0.012)
      ring(o, m, 0, 0, 2.377, 0.327, bore, 0.134, 0.011)
      disc(o, dark, 0.217, 0, 2.453, 0.059, 0.023)
    }
    return {
      move(t) {
        drive.turn(-t)
        ep.fork.rotation.x = t
        ep.r.rotation.z = bevelAngle(0, n, n, 1) - t
        ep.l.rotation.z = bevelAngle(0, n, n, -1) - 3 * t
        ep.upright.rotation.z = 2 * t
        assembly.rotation.x = k ? -t : 0
      },
      labels: [tag('输入轮', drive.upright, 0, 0, 1.071), tag('输出轮', ep.l, 0, 0, 2.491, -1)],
      metric: k ? '相对行星架 2 圈' : '相对机架 3 圈',
    }
  },
})
