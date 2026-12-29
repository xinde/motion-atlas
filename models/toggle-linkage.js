import {
  PI,
  cos,
  sqrt,
  xy,
  face,
  place,
  round,
  deg,
  group,
  bench,
  post,
  pin,
  arm,
  box,
  disc,
  rodY,
  guide,
  steel,
  dark,
  iron,
  orange,
  bright,
  model,
  range,
  pick,
  tag,
} from '../lib/solid.js'
import { connecting, Yguide } from '../lib/linkage.js'

export default model({
  refs: [140, 164],
  cat: '连杆',
  facets: { motion: ['摆动 → 直线'], purpose: ['增力', '夹紧'], scene: ['金属加工', '机床'], also: ['夹持'] },
  title: '肘节增力机构',
  type: '角位移 → 压杆推移',
  desc: '两根短杆像膝盖一样弯曲。将它们推向共线，压杆接近行程末端时移动得越来越慢。',
  detail:
    '肘节越接近伸直，相同的横向位移换来的轴向位移越小。图 140 从侧面推肘部，图 164 用手柄直接摆动上连杆。这里只展示位移关系，避开完全共线的奇异位置。',
  english: {
    title: 'Toggle linkage',
    summary:
      'Two short links meet at a knee. As they straighten, the press ram slows near the end of its stroke.',
    detail:
      'The straighter the toggle, the less axial travel results from a given sideways push. Fig. 140 drives the knee from the side. Fig. 164 uses a handle to swing the upper link directly. The model shows displacement only and stops short of the singular position where both links align.',
    aliases: { 140: 'Side-driven toggle press', 164: 'Hand toggle press' },
  },
  controls: [
    range('短杆长度', 1.169, 1.619, 0.005, 1.389),
    range('最小折角', 4, 29, 1, 8, '°'),
    pick('输入方式', ['侧推', '手柄']),
  ],
  aliases: { 140: '侧推肘节冲压机', 164: '手柄肘节压机' },
  presets: { 164: [1.389, 8, 1] },
  build(g, [L, a, k]) {
    const A = [-0.656, 1.949],
      Y = A[1] - 2 * L * cos(a * deg),
      h = Y - 2.235
    bench(g, h, 6.046, 3.548)
    post(g, ...A, h, -0.878, 0.618)
    const top = connecting(g, orange, L, 0, 0.203),
      bottom = connecting(g, steel, L, 0.298, 0.189)
    pin(top, L, 0, -0.132, 0.851)
    if (k) {
      const lever = arm(top, iron, 2.281, 0.436, 0.162, 0.142, { bush: false })
      lever.rotation.z = PI / 2
      disc(lever, orange, 2.281, 0, 0.036, 0.19, 0.386)
    }
    const bar = connecting(g, iron, 2.491, 0.745)
    const runner = group(g)
    if (k) {
      g.remove(bar)
      g.remove(runner)
    } else {
      pin(runner, 0, 0, 0.512, 0.883)
      box(runner, orange, 1.051, 0, 0.417, 2.379, 0.181, 0.184)
      guide(g, 2.284, 1.004, 0.417, 0.367, 0.233, 0.234)
      box(g, dark, 2.284, (h + 0.807) / 2, 0.417, 0.296, 0.807 - h, 0.461)
    }
    const punch = group(g)
    rodY(punch, bright, 0, -1.012, 0.704, 0.112, 2.085)
    rodY(punch, dark, 0, -2.058, 0.704, 0.231, 0.112)
    disc(punch, iron, 0, 0, 0.67, 0.221, 0.305)
    pin(punch, 0, 0, 0.151, 0.526, 0.105, -1)
    Yguide(g, A[0], Y - 0.572, h, 0.704, -1)
    return {
      move(t) {
        const u = (a + (49 - a) * (1 + cos(t)) * 0.5) * deg
        const P = xy(...A, L, -PI / 2 - u),
          B = [A[0], A[1] - 2 * L * cos(u)]
        face(top, A, P)
        face(bottom, P, B)
        place(punch, B)
        if (!k) {
          const Q = [P[0] + sqrt(2.491 ** 2 - (1.004 - P[1]) ** 2), 1.004]
          face(bar, P, Q)
          place(runner, Q)
        }
      },
      labels: [tag('肘节', top, L, 0, 0.932, -1), tag('冲杆', punch, 0, -0.773, 0.823, 1, 1)],
      metric: '行程 ' + round(2 * L * (cos(a * deg) - cos(49 * deg))),
    }
  },
})
