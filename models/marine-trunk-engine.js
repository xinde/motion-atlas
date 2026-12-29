import {
  PI,
  sqrt,
  xy,
  face,
  round,
  model,
  range,
  group,
  arm,
  post,
  bench,
  box,
  rodY,
  ring,
  pin,
  pulley,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { sleeve } from '../lib/cylinder.js'

export default model({
  refs: [421],
  cat: '活塞',
  facets: {
    motion: ['直线 → 旋转', '旋转 → 直线'],
    purpose: ['动力转换', '往复驱动'],
    scene: ['船舶', '发动机'],
    also: ['连杆'],
  },
  title: '筒形活塞船机',
  type: '直线往复 → 旋转',
  desc: '宽大的空心活塞筒从缸盖中伸出，连杆可以在筒内摆动。这样就把连杆下铰点放进了气缸。',
  detail:
    '观察连杆进入筒口时与内壁的距离。增大曲柄半径会增大摆角。活塞筒占去上侧的一部分面积，所以同样的压强在活塞上下两侧产生不同的推力。',
  english: {
    title: 'Marine trunk engine',
    summary:
      'A hollow trunk extends through the cylinder head. The connecting rod swings inside it from a pivot in the cylinder.',
    detail:
      'Watch the clearance between the rod and the trunk as the rod enters the opening. A larger crank radius gives a wider swing. The trunk reduces the exposed area on top of the piston, so equal pressure produces different forces on the two faces.',
  },
  controls: [range('曲柄半径', 0.373, 0.739, 0.003, 0.64), range('连杆长度', 3.451, 4.27, 0.003, 3.733)],
  angle: 24,
  build(g, [r, L]) {
    const y = 1.996,
      Y = y - L - 0.39,
      h = Y - r - 0.716,
      R = 1.082,
      H = r * 2 + 0.728
    bench(g, h, 4.867, 4.223)
    post(g, 0, y, h, -1.462, -0.226)
    const wheel = pulley(g, 0, y, -1.072, 1.027, dark, 0.26)
    const crank = arm(wheel, orange, r, 0.666, 0.181, 0.178)
    pin(wheel, r, 0, 0.69, 1.242)
    sleeve(g, 0, Y, 0, R, R + 0.124, 2 * r + 0.49)
    rodY(g, dark, 0, Y - r - 0.468, 0, 1.259, 0.496)
    ring(g, iron, 0, Y + r + 0.305, 0, 1.231, 0.875, 0.167).rotation.x = -PI / 2
    ring(g, brass, 0, Y + r + 0.438, 0, 0.991, 0.874, 0.103).rotation.x = -PI / 2
    const barrel = group(g)
    rodY(barrel, orange, 0, 0, 0, R - 0.019, 0.313)
    sleeve(barrel, 0, H / 2, 0, 0.765, 0.851, H, steel, 1.746)
    ring(barrel, brass, 0, H, 0, 0.859, 0.757, 0.06, 0.011).rotation.x = -PI / 2
    for (const i of [-1, 1]) box(barrel, iron, 0, 0.309, i * 0.25, 0.459, 0.418, 0.165)
    pin(barrel, 0, 0.39, -0.356, 0.358)
    const bar = connecting(g, brass, L, 0, 0.174, { flat: true })
    return {
      move(t) {
        wheel.rotation.z = t
        const P = xy(0, y, r, t),
          Q = [0, P[1] - sqrt(L * L - P[0] * P[0])]
        face(bar, P, Q)
        barrel.position.y = Q[1] - 0.39
      },
      labels: [tag('曲柄', crank, r, 0, 0.446), tag('空心筒', barrel, -0.751, 0.723, 0.427, -1)],
      metric: '活塞行程 ' + round(2 * r),
    }
  },
})
