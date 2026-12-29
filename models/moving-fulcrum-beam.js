import {
  sin,
  sqrt,
  xy,
  angle,
  crossing,
  face,
  place,
  group,
  arm,
  box,
  pin,
  bore,
  range,
  model,
  bench,
  post,
  tag,
  orange,
  iron,
  steel,
  dark,
} from '../lib/solid.js'
import { connecting, crankDisk } from '../lib/linkage.js'

export default model({
  refs: [145],
  cat: '连杆',
  facets: {
    motion: ['旋转 → 摆动', '摆动 → 旋转'],
    purpose: ['往复驱动', '动力传递'],
    scene: ['发动机', '泵与压缩机'],
  },
  title: '移动支点摇梁',
  type: '曲柄旋转 ⇄ 摇梁摆动',
  desc: '连杆的一端在曲柄上，另一端装在可水平移动的支座上。中间铰点带动上方摇梁。',
  detail:
    '从右侧看，上下两根杆件的支点有不同的自由度。底部的支点会随曲柄左右移动，上方的支点固定在机架上。连杆把中间点的弧形轨迹传给摇梁。',
  english: {
    title: 'Moving-fulcrum beam',
    summary:
      'A link joins a crank to a sliding support. A joint between the two ends transmits motion to the upper beam.',
    detail:
      'From the right, compare the two pivots. The lower one slides horizontally as the crank turns. The upper one stays fixed to the frame. A connecting rod transmits the curved motion of the intermediate joint to the beam.',
  },
  controls: [range('曲柄半径', 0.466, 1.029, 0.001, 0.829), range('中铰位置', 41, 67, 1, 53, '%')],
  angle: 81,
  build(g, [r, f]) {
    const A = [-1.939, -0.19],
      B = [2.017, 2.306],
      L = 3.217,
      h = -2.078
    bench(g, h, 8.172, 4.114)
    const wheel = crankDisk(g, A, r, h, -0.272, 0.942, r + 0.432, iron)
    const lower = arm(g, orange, L, 0.446, 0.183, 0.14, {
      bush: false,
      flat: true,
      holes: [
        [0, 0, bore],
        [(L * f) / 100, 0, bore],
        [L, 0, bore],
      ],
    })
    const lever = connecting(g, steel, 2.14, 0.387)
    const link = connecting(g, iron, 2.678, 0.925)
    post(g, ...B, h, -1.316, 0.61)
    pin(lower, (L * f) / 100, 0, -0.115, 0.614)
    pin(lever, 2.14, 0, -0.106, 0.677)
    const carriage = group(g)
    pin(carriage, 0, 0, 0.321, 1.424)
    box(carriage, dark, 0, -0.613, 1.596, 0.38, 1.554, 0.321)
    box(carriage, orange, 0, -1.337, 1.596, 0.9, 0.179, 0.393)
    box(g, iron, A[0] + L, -1.849, 1.596, 3.346, 0.452, 0.629)
    return {
      move(t) {
        const P = xy(...A, r, t),
          Q = [P[0] + sqrt(L ** 2 - (r * sin(t)) ** 2), A[1]]
        const U = xy(...P, (L * f) / 100, angle(P, Q)),
          V = crossing(U, B, 2.678, 2.14)
        wheel.rotation.z = t
        place(carriage, Q)
        face(lower, P, Q)
        face(link, U, V)
        face(lever, B, V)
      },
      labels: [tag('摇梁', lever, 1.076, 0, 0.11, -1), tag('移动支点', carriage, 0, 0, 1.491, 1, 1)],
    }
  },
})
