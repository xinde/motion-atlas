import {
  T,
  hole,
  plate,
  TAU,
  min,
  max,
  xy,
  angle,
  crossing,
  face,
  place,
  group,
  arm,
  bench,
  post,
  pin,
  bore,
  ring,
  disc,
  box,
  orange,
  steel,
  brass,
  iron,
  dark,
  tag,
  model,
  range,
} from '../lib/solid.js'
import { cord, routing } from '../lib/bands.js'
import { sheave } from '../lib/hoist.js'

export default model({
  refs: [374],
  cat: '带传动',
  facets: {
    motion: ['摆动 → 旋转', '旋转 → 摆动'],
    purpose: ['动力传递', '动力转换'],
    scene: ['机床', '纺织与缝纫'],
  },
  title: '偏心带轮踏板',
  type: '踏板起落 ⇄ 偏心轮旋转',
  desc: '皮带绕过踏板上的小轮和上方偏心轮。偏心轮转动时，皮带迫使踏板随轮心起伏。',
  detail:
    '带长恒定时，两只轮的中心距保持不变。手动改变偏心距，比较踏板靠近支点处和远端的运动。这里用轮心间距约束踏板，而非单独指定摆角。',
  english: {
    title: 'Eccentric pulley treadle',
    summary:
      'A belt joins a small treadle pulley to an eccentric above. The treadle rises and falls as the pulley center moves.',
    detail:
      'A fixed belt length keeps the pulley centers a constant distance apart. This constraint sets the treadle angle. Vary the eccentricity and compare motion near the pivot with motion at the far end.',
  },
  controls: [range('偏心距', 0.174, 0.526, 0.002, 0.376), range('下轮半径', 0.326, 0.56, 0.003, 0.446)],

  build(g, [e, r]) {
    const A = [-1.238, 1.161],
      B = [2.036, -1.369],
      R = 1.137,
      h = -3.227
    bench(g, h, 7.113, 3.339)
    post(g, ...B, h, -1.083, 0.188)
    post(g, ...A, h, -0.863, 0.51)
    const upper = group(g, ...A, 0),
      carrier = group(g)
    const wheel = group(upper, e, 0, 0),
      shape = new T.Shape()
    shape.absarc(0, 0, R - 0.016, 0, TAU)
    hole(shape, -e, 0, bore + 0.016)
    plate(wheel, orange, shape, 0, 0, 0, 0.481, 0.016)
    ring(wheel, iron, 0, 0, 0.264, R - 0.052, R - 0.11, 0.048, 0.008)
    disc(wheel, brass, 0.734, 0, 0.246, 0.064, 0.031)
    const pedal = arm(g, steel, 4.04, 0.016, 0.195, 0.174, {
      holes: [
        [0, 0, bore],
        [3.121, 0, bore],
      ],
      bush: false,
      flat: true,
    })
    box(pedal, dark, 3.968, 0, 0, 0.589, 0.203, 0.64)
    pin(pedal, 3.121, 0, -0.113, 0.764)
    const roll = sheave(carrier, 0, 0, 0.482, r, iron)
    const band = cord(g, dark, 0.046, 264, 10, true)
    return {
      move(t) {
        const p = xy(...A, e, t),
          q = crossing(p, B, 2.624, 3.121, -1)
        upper.rotation.z = t
        face(pedal, B, q)
        place(carrier, q)
        const theta = angle(p, q)
        roll.rotation.z = (t * R) / r + (1 - R / r) * theta
        const track = routing([
          [...p, R + 0.056],
          [...q, r + 0.056],
        ])
        band.setPath(u => {
          const [x, y] = track.point(track.L * u)
          return [x, y, 0.488 * min(1, max(0, (p[1] - y - 0.681) / (p[1] - q[1] - 1.107)))]
        })
      },
      labels: [tag('偏心轮', wheel, 0.482, 0, 0.251, -1), tag('踏板轮', roll, 0, 0, 0.136, 1, 1)],
    }
  },
})
