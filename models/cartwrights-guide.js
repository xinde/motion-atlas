import {
  PI,
  cos,
  sin,
  sqrt,
  xy,
  place,
  face,
  bench,
  post,
  pin,
  box,
  tag,
  iron,
  steel,
  orange,
  model,
  range,
  round,
} from '../lib/solid.js'
import { cylinder, piston, mountCylinder } from '../lib/cylinder.js'
import { connecting } from '../lib/linkage.js'
import { gear, meshAngle } from '../lib/gears.js'

export default model({
  refs: [328],
  cat: '活塞',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['导向与支承', '往复驱动'],
    scene: ['发动机'],
    also: ['齿轮', '连杆'],
  },
  title: '卡特赖特双轮导向',
  type: '两轮反转 → 直线往复',
  desc: '两只相同的齿轮带着等长曲柄镜像转动。两侧连杆同时拉住横头，不用侧向导轨也能保持居中。',
  detail:
    '观察两根连杆的倾角。镜像布置让横向偏移互相抵消，竖直方向的推进量相同。调节曲柄半径不会改变两只齿轮的中心距。',
  english: {
    title: 'Cartwright’s guide',
    summary:
      'Equal gears turn matching cranks in opposite directions. Two rods keep the crosshead centered without side guides.',
    detail:
      'Compare the angles of the connecting rods. Their sideways motions cancel by symmetry while their vertical motions match. Changing the crank radius leaves the distance between the gear centers unchanged.',
  },
  controls: [range('曲柄半径', 0.319, 0.769, 0.005, 0.619), range('连杆长度', 2.228, 3.11, 0.003, 2.588)],

  build(g, [r, L]) {
    const R = 1.149,
      n = 20,
      m = (2 * R) / n,
      H = 2.051,
      Y = H - L,
      C = Y - 2.301,
      h = C - r - 0.618
    bench(g, h, 5.676, 3.87)
    const head = piston(g, 0, C, 0.754, 0.671, 2.251)
    cylinder(g, 0, C, 0.754, 0.671, 2 * r)
    mountCylinder(g, 0, C, 0.754, h, 2 * r)
    const cross = box(g, iron, 0, Y, 0.724, 2 * R + 0.473, 0.262, 0.251)
    const sides = [-1, 1].map(s => {
      post(g, s * R, H, h, -0.861, 0.281)
      const wheel = gear(g, s * R, H, 0, n, m, s === 1 ? iron : orange, { window: 0 })
      const pin1 = pin(wheel, r * cos(s === 1 ? -PI / n : 0), r * sin(s === 1 ? -PI / n : 0), 0.19, 0.618)
      const rod = connecting(g, steel, L, 0.443),
        pin2 = pin(g, s * R, Y, 0.314, 0.611, 0.101, -1)
      return { s, wheel, pin1, rod, pin2 }
    })
    return {
      move(t) {
        const y = H + r * sin(t) - sqrt(L * L - (r * cos(t)) ** 2)
        head.position.y = C + y - Y
        cross.position.y = y
        for (const { s, wheel, rod, pin2 } of sides) {
          wheel.rotation.z = s === 1 ? meshAngle(t, n, n) : t
          const P = xy(s * R, H, r, s === 1 ? PI - t : t),
            Q = [s * R, y]
          place(pin2, Q)
          face(rod, P, Q)
        }
      },
      labels: [tag('同步齿轮', sides[1].wheel, 0, 0, 0.368), tag('横头', cross, -0.34, 0, 0.139, -1)],
      metric: '行程 ' + round(2 * r, 3),
    }
  },
})
