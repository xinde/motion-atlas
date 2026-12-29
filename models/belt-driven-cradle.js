import {
  PI,
  sin,
  cos,
  xy,
  angle,
  crossing,
  face,
  model,
  range,
  group,
  post,
  bench,
  box,
  strut,
  sector,
  pin,
  pulley,
  disc,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [419],
  cat: '连杆',
  facets: { motion: ['旋转 → 摆动'], purpose: ['往复驱动'], scene: ['日用器具'], also: ['带传动'] },
  title: '双带摇床机构',
  type: '曲柄回转 → 弧底摇摆',
  desc: '小轮的偏心销带动大轮来回摆，两根带子轮流牵拉两侧立柱，让弧底在底座上滚动。',
  detail:
    '下方摇床的弧底与地面相切。示例把大轮相对中位的角度换算成摇床的摆角，绳带显示牵引方向，未模拟松弛和弹性。',
  english: {
    title: 'Belt-driven cradle',
    summary:
      'A crankpin rocks the large wheel. Two straps pull the uprights in turn, rolling the cradle on its curved base.',
    detail:
      'The curved base stays tangent to the floor. The model converts the wheel’s angular displacement from center into the tilt of the cradle. The straps show the pull direction. Slack and stretch are omitted.',
  },
  controls: [range('曲柄半径', 0.257, 0.539, 0.003, 0.413), range('摇床半径', 2.73, 3.81, 0.01, 3.36)],

  build(g, [r, R]) {
    const h = -3.192,
      A = [0, -0.919],
      B = [0, 1.165],
      L = 2.201,
      D = 0.972
    bench(g, h, 8.311, 4.011)
    post(g, ...A, h, -1.419, 0.296)
    post(g, ...B, h, -0.811, 0.287)
    const crank = pulley(g, ...A, 0, r + 0.201, orange, 0.452, 0)
    pin(crank, r, 0, 0.198, 0.681)
    const large = pulley(g, ...B, 0, 1.223, iron, 0.427)
    pin(large, D, 0, 0.196, 0.673)
    const bar = connecting(g, steel, L, 0.504)
    const p = group(g, 0, h + R, 1.489),
      span = 0.851
    sector(p, dark, 0, 0, 0, R - 0.017, R - 0.251, -PI / 2 - span, -PI / 2 + span, 0.444, 0.017)
    const w = R * sin(0.741),
      bottom = -R * cos(0.741),
      top = 2.428 - (h + R)
    const ropes = [-1, 1].map(i => {
      box(p, iron, i * w, (top + bottom) / 2, 0, 0.187, top - bottom, 0.151)
      disc(p, brass, i * w, top, 0, 0.139, 0.327)
      return strut(g, brass, [0, 0, 0], [0, 1, 0], 0.039)
    })
    box(p, steel, 0, bottom, 0, 2 * w, 0.213, 0.446)
    const rest = angle(B, crossing(B, A, D, L))
    return {
      move(t) {
        const P = xy(...A, r, t),
          Q = crossing(B, P, D, L),
          a = angle(B, Q)
        crank.rotation.z = t
        large.rotation.z = a
        face(bar, P, Q)
        const u = (a - rest) * 0.213
        p.rotation.z = u
        p.position.x = -u * R
        for (const [j, o] of ropes.entries()) {
          const i = 2 * j - 1
          const start = [i * 0.812, 2.036, 0.28],
            end = [
              p.position.x + i * w * cos(u) - top * sin(u),
              p.position.y + i * w * sin(u) + top * cos(u),
              1.271,
            ]
          o.join(start, end)
        }
      },
      labels: [tag('摇轮', large, 0.646, 0, 0.236, -1), tag('摇床', p, 1.442, bottom, 0.243)],
    }
  },
})
