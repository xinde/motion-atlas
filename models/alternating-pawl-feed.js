import {
  PI,
  TAU,
  sin,
  cos,
  mod,
  xy,
  sqrt,
  floor,
  model,
  pick,
  range,
  group,
  bench,
  post,
  place,
  face,
  arm,
  pin,
  box,
  disc,
  guide,
  tag,
  brass,
  orange,
  iron,
  steel,
  dark,
  paint,
} from '../lib/solid.js'
import { ratchet } from '../lib/ratchet.js'
import { driver, lift } from '../lib/assemblies/pawl-drives.js'

export default model({
  refs: [77, 78, 236, 79, 206],
  cat: '棘轮',
  facets: {
    motion: ['摆动 → 旋转', '往复 → 步进'],
    purpose: ['单向传动', '进给'],
    scene: ['机床', '自动化'],
    also: ['间歇'],
  },
  title: '双爪交替进给',
  type: '双向摆动 → 单向转动',
  desc: '两路棘爪交替推轮。一个越过齿背时，另一个正把轮子向前推。',
  detail:
    '单个棘爪要等到下次工作行程才能再进给。两只棘爪交替工作，可以利用两个方向的输入行程。图 79 的两根连杆和推杆形成对称菱形。图 77、78 和 236 用不同的摇杆布置，本例将爪尖的运动展开在同一端面。',
  english: {
    title: 'Alternating pawl feed',
    summary:
      'Two pawls take turns advancing the ratchet. As one rides over the tooth backs, the other pushes the wheel forward.',
    detail:
      'A single pawl must wait for its next working stroke. Alternating pawls use both directions of the input. In Fig. 79 two links and the pushrods form a symmetrical diamond. Figs. 77, 78 and 236 use different rocker arrangements. Here both pawl tips act on the same face for comparison.',
    aliases: {
      77: 'Rim pin pawl feed',
      78: 'Twin pawl rocker',
      79: 'Diamond pawl linkage',
      206: 'Two-pawl lever',
      236: 'Alternating ratchets',
    },
  },
  controls: [
    range('棘齿数', 12, 24, 2, 16, ' 齿'),
    pick('分配机构', ['轮缘销', '双摆臂', '对称推杆']),
    range('每程齿数', 1, 2, 1, 1, ' 齿'),
  ],
  aliases: {
    77: '轮缘销双爪进给',
    78: '摆臂双爪进给',
    236: '交替双棘爪',
    79: '菱形连杆双爪',
    206: '双爪往复摇杆',
  },
  presets: { 78: [14, 1, 1], 236: [18, 1, 1], 79: [18, 2, 1], 206: [16, 1, 2] },
  build(g, [n, mode, k]) {
    const A = TAU / n,
      step = k * A,
      R = 1.394,
      h = -2.181,
      x = mode === 2 ? -1.161 : 0
    bench(g, h, mode === 2 ? 8.476 : 5.967, 3.773)
    post(g, x, 0, h, -0.852, 1.156)
    const w = ratchet(g, x, 0, 0, R, n, iron)
    const arms = [
      driver(g, w, Math.round(n / 4) * A, 0.465),
      driver(g, w, -Math.round(n / 4) * A, 0.694, steel),
    ]
    const links = []
    if (!mode)
      for (let i = 0; i < n; i++)
        disc(w, brass, 1.002 * cos(i * A), 1.002 * sin(i * A), 0.206, 0.067, 0.109, 16)
    const end = group(g)
    if (mode === 2) {
      for (const s of [-1, 1]) {
        const link = arm(g, s > 0 ? orange : steel, 1.712, s > 0 ? 1.286 : 1.492, 0.153, 0.13, { bush: false })
        pin(link, 0, 0, -(s > 0 ? 0.801 : 0.798), 0.11, 0.091)
        const rocker = arm(g, iron, 1.187, s > 0 ? 0.465 : 0.694, 0.157, 0.109, { bush: false })
        links.push([s, link, rocker])
      }
      pin(end, 0, 0, 1.023, 1.624, 0.092)
      box(end, dark, 1.05, 0, 1.094, 2.394, 0.221, 0.22)
      guide(g, 2.756, 0, 1.094, 0.472, 0.249, 0.242)
      box(g, paint, 2.756, h * 0.5 - 0.099, 1.097, 0.446, -h - 0.199, 0.398)
    } else {
      for (const p of arms) {
        box(p.bar, brass, 0.923, 0, 0.087, 1.13, 0.079, 0.074, 0.032)
        disc(p.bar, steel, R + 0.142, 0, 0.066, 0.096, 0.097)
      }
    }
    return {
      move(t) {
        const u = step * lift(t),
          v = step * (floor(t / TAU) * 2 + (mod(t) < PI ? lift(t) : 2 - lift(t)))
        w.rotation.z = v
        arms[0].set(u, v)
        arms[1].set(-u, v)
        for (const [s, link, rocker] of links) {
          const a = s * (0.534 + u),
            p = xy(x, 0, 1.187, a)
          const q = [p[0] + sqrt(1.712 ** 2 - p[1] ** 2), 0]
          place(rocker, [x, 0], a)
          place(end, q)
          face(link, p, q)
        }
      },
      labels: [
        tag('推爪', arms[0].p, R + 0.167, 0, 0.257, -1),
        tag('回程爪', arms[1].p, R + 0.167, 0, 0.247, 1, 1),
      ],
      metric: '每周期步进 ' + 2 * k + ' 齿',
    }
  },
})
