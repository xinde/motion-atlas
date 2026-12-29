import {
  PI,
  TAU,
  cos,
  sin,
  max,
  floor,
  mod,
  xy,
  face,
  crossing,
  range,
  round,
  model,
  tag,
  group,
  box,
  arm,
  bore,
  post,
  pulley,
  pin,
  bench,
  orange,
  brass,
  steel,
  iron,
  dark,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'

export default model({
  refs: [280],
  cat: '离合',
  facets: {
    motion: ['摆动 → 旋转', '往复 → 步进'],
    purpose: ['升降', '单向传动'],
    scene: ['起重搬运', '手动工具'],
    also: ['摩擦', '起重'],
  },
  title: '压紧式手扳绞车',
  type: '手柄往复 → 单向收绳',
  desc: '长柄把短臂压在卷筒边缘。推进行程夹紧轮缘，回程让开，止动爪防止卷筒反转。',
  detail:
    '放大观察轮缘和夹块之间的间隙。与普通摇臂棘轮相比，这里的驱动靠夹紧摩擦，背后的棘爪只负责止回。为了显示夹持状态，将实际的微小间隙放大。',
  english: {
    title: 'Friction grip winch',
    summary:
      'The long handle forces a short arm against the drum on the drive stroke. A pawl holds the drum on the return.',
    detail:
      'Zoom in on the gap between the rim and the shoe. Friction at the clamped rim drives the drum, while the rear pawl prevents backsliding. The model exaggerates the small clearance to show when the shoe grips.',
  },
  controls: [range('每次进给', 1, 3, 1, 2, ' 齿'), range('止回齿数', 14, 24, 2, 18, ' 齿')],

  build(g, [k, n]) {
    const x = -1.139,
      R = 1.487,
      h = -2.492,
      B = [2.138, 0.28],
      p = TAU / n
    bench(g, h, 7.994, 4.236)
    post(g, x, 0, h, -1.381, 1.181)
    post(g, ...B, h, -1.136, 1.334)
    const drum = pulley(g, x, 0, 0, R, iron, 0.537)
    const rat = ratchet(g, x, 0, -0.731, R + 0.256, n, steel, 0.239)
    const pawl = ratchetPawl(g, rat, PI, brass)
    box(g, dark, x - R - 0.432, h / 2, -0.724, 0.289, -h, 0.299)
    const a = group(g, x)
    const grip = box(a, orange, R + 0.073, 0, 0.028, 0.142, 0.478, 0.392)
    connecting(a, brass, R + 0.157, 0.624)
    pin(a, R + 0.157, 0, 0.231, 1.233)
    const hand = arm(g, orange, 2.867, 0.784, 0.189, 0.129, {
      holes: [
        [0.872, 0, bore],
        [0, 0, bore],
      ],
      bush: false,
      flat: true,
    })
    const link = connecting(g, steel, 2.365, 1.044)
    pin(hand, 0, 0, -0.113, 0.417)
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t),
          q = mod(t),
          alpha = k * p * (u - 0.5),
          theta = k * p * (floor(t / TAU) + (q <= PI ? u : 1))
        a.rotation.z = alpha
        drum.rotation.z = rat.rotation.z = theta
        pawl.set(0, theta)
        grip.position.x = R + 0.082 + 0.077 * max(0, -sin(t))
        const P = xy(x, 0, R + 0.157, alpha),
          Q = crossing(P, B, 2.365, 0.872)
        face(hand, Q, B)
        face(link, P, Q)
      },
      labels: [tag('夹块', a, R + 0.124, 0, 0.218, -1), tag('长柄', hand, 2.246, 0, 0.102)],
      metric: '每次单向转过 ' + round((k * 360) / n, 1) + '°',
    }
  },
})
