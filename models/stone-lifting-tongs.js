import {
  PI,
  atan2,
  hypot,
  sqrt,
  xy,
  dist,
  face,
  deg,
  model,
  range,
  group,
  bench,
  box,
  ring,
  pin,
  bore,
  disc,
  tube,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { support, cycle } from '../lib/assemblies/lifting-frame.js'

export default model({
  refs: [494],
  cat: '起重',
  facets: {
    motion: ['直线 → 摆动'],
    purpose: ['夹紧', '升降'],
    scene: ['起重搬运', '建筑与家具'],
    also: ['连杆', '夹持'],
  },
  title: '剪式吊石钳',
  type: '提起吊环 → 两钳闭合',
  desc: '提环拉直两根短连杆，迫使上臂靠拢。两侧弧形钳臂同时收拢，内侧的钳口抵住石块。',
  detail:
    '两只钳臂共用中心转轴，前后错层。先张开再缓慢收拢，观察钳口靠近石块时上方两根连杆的夹角。提起与放下为给定的动作顺序，不计算实际夹持力。',
  english: {
    title: 'Stone lifting tongs',
    summary:
      'Raising the ring draws the upper arms together through two short links. The curved jaws close around the stone.',
    detail:
      'The arms share a central pivot but move in separate planes. Open the jaws, then close them slowly. Watch the angle between the upper links as the jaws approach the stone. The lift and descent follow a preset sequence without calculating grip force.',
  },
  controls: [range('工件半宽', 0.785, 1.352, 0.003, 1.079), range('单边张角', 9, 23, 1, 17, '°')],
  angle: 67,
  build(g, [W, v]) {
    const h = -2.256,
      L = 1.759
    bench(g, h, 6.123, 3.611)
    const hang = support(g, h, 4.328)
    const block = box(g, iron, 0, (h - 0.381) / 2, 0, 2 * W, -0.381 - h, 1.729, 0.089)
    const frame = group(g)
    pin(frame, 0, 0, -0.654, 0.677)
    const bail = group(frame)
    ring(bail, steel, 0, 0.311, 0, 0.296, 0.184, 0.311)
    pin(bail, 0, 0, -0.79, 0.794)
    ring(bail, dark, 0, 0, 0, 0.169, bore, 0.394)
    const parts = [-1, 1].map(i => {
      const z = i * 0.277,
        b = group(frame, 0, 0, z)
      ring(b, orange, 0, 0, 0, 0.216, bore, 0.233)
      const A = [-i * 0.805, 0.673]
      const top = connecting(b, orange, dist([0, 0], A), 0)
      face(top, [0, 0], A)
      const d = W + 0.139
      tube(
        b,
        orange,
        [
          [i * 0.16, 0, 0],
          [i * W * 0.723, -0.045, 0],
          [i * (W + 0.221), -0.351, 0],
          [i * (W + 0.317), -0.916, 0],
          [i * (W + 0.194), -1.244, 0],
        ],
        0.138,
        true
      )
      disc(b, brass, i * d, -1.274, 0, 0.132, 0.471)
      pin(b, ...A, -0.054, 0.534, 0.104)
      if (i < 0) {
        const p = b.children.at(-1)
        p.rotation.y = PI
      }
      const link = connecting(frame, steel, L, i * 0.651)
      return { i, b, link, A }
    })
    return {
      move(t) {
        const [tight, lift] = cycle(t),
          a = (1 - tight) * v * deg
        frame.position.y = lift * 0.823
        block.position.y = (h - 0.381) / 2 + frame.position.y
        for (const { i, b, link, A } of parts) {
          const P = xy(0, 0, hypot(...A), atan2(A[1], A[0]) + i * a)
          const B = [0, P[1] + sqrt(L * L - P[0] * P[0])]
          b.rotation.z = i * a
          bail.position.y = B[1]
          face(link, P, B)
        }
        hang(frame.position.y + bail.position.y + 0.619)
      },
      labels: [tag('吊环', bail, 0, 0.487, 0.151, -1), tag('钳口', parts[1].b, W + 0.138, -1.274, 0.254, 1, 1)],
    }
  },
})
