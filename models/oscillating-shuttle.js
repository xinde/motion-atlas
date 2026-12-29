import {
  PI,
  TAU,
  cos,
  sqrt,
  acos,
  clamp,
  smooth,
  dist,
  angle,
  xy,
  face,
  place,
  range,
  model,
  group,
  post,
  bench,
  pin,
  box,
  tag,
  steel,
  dark,
  iron,
  orange,
  paint,
} from '../lib/solid.js'
import { groovedDisk } from '../lib/cam.js'
import { connecting, crankDisk } from '../lib/linkage.js'

export default model({
  refs: [397],
  cat: '凸轮',
  facets: {
    motion: ['旋转 → 摆动', '旋转 → 间歇'],
    purpose: ['往复驱动'],
    scene: ['纺织与缝纫'],
    also: ['间歇'],
  },
  title: '间歇摆梭机构',
  type: '连续回转 → 停歇往复',
  desc: '曲柄滚销沿摆臂中的弯槽运动。轮子仍在旋转时，摆臂的上端会出现短暂停歇。',
  detail:
    '先给定梭杆在行程两端的停留时间，再按相对运动求出弯槽轮廓。试着增加停歇比例，观察留给实际移动的时间怎样缩短。',
  english: {
    title: 'Oscillating shuttle',
    summary:
      'The crank roller follows a curved slot in the rocker. The top of the rocker pauses while the wheel keeps turning.',
    detail:
      'The desired dwell at each end of the shuttle stroke determines the slot profile through the relative motion of the parts. Increase the dwell fraction and see how much less time remains for travel.',
  },
  controls: [range('停歇比例', 10, 26, 1, 17, '%'), range('摆动幅度', 0.058, 0.149, 0.001, 0.11, ' rad')],

  build(g, [v, a]) {
    const h = -2.926,
      C = [0, 0],
      B = [0, -2.017],
      H = 4.113,
      x = 2.276,
      D = v / 100
    bench(g, h, 7.087, 3.65)
    const drive = crankDisk(g, C, 1.183, h, -0.607, 1.028, 1.502)
    post(g, ...B, h, -0.376, 1.11)
    const law = t => a * (2 * smooth(clamp((acos(cos(t)) / PI - D / 2) / (1 - D), 0, 1)) - 1)
    const points = Array.from({ length: 394 }, (_, i) => {
      const u = (TAU * i) / 394,
        Q = xy(...C, 1.183, u),
        phi = law(u)
      const local = xy(...B, dist(B, Q), angle(B, Q) - phi)
      return local
    })
    const armRoot = group(g, ...B, 0)
    const plate = groovedDisk(armRoot, 0, 2.017, 0.193, 1.754, points, 0.124, 0.23)
    const lid = plate.children[2]
    plate.remove(lid)
    lid.geometry.dispose()
    box(plate, steel, 0, 0, 0.418, 0.221, 3.231, 0.148)
    box(plate, iron, 0, 0, 0.248, 0.372, 0.571, 0.246)
    for (const i of [-1, 1]) box(plate, dark, 0, i * 1.581, 0.243, 0.197, 0.176, 0.251)
    const handle = connecting(armRoot, iron, H, 0.811, 0.18, { flat: true })
    handle.rotation.z = PI / 2
    pin(handle, H, 0, -0.127, 0.506)
    const rod = connecting(g, steel, x, 1.142)
    const head = group(g)
    box(head, orange, -0.591, 0, 0.911, 2.014, 0.267, 0.282)
    pin(head, 0, 0, 0.99, 1.294)
    box(g, dark, -2.427, 1.734, 0.822, 3.044, 0.281, 0.445)
    box(g, paint, -3.162, -0.532, 0.917, 0.316, 4.793, 0.426)
    return {
      move(t) {
        const u = law(t),
          p = xy(...B, H, u + PI / 2),
          q = [p[0] - sqrt(x * x - (p[1] - 2.094) ** 2), 2.094]
        drive.rotation.z = t
        armRoot.rotation.z = u
        face(rod, p, q)
        place(head, q)
      },
      labels: [tag('梭杆', head, -0.654, 0, 1.144, -1), tag('弯槽', plate, 1.371, 0, 0.124)],
    }
  },
})
