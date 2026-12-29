import {
  PI,
  sin,
  sqrt,
  min,
  xy,
  face,
  place,
  deg,
  group,
  bench,
  post,
  pin,
  bore,
  box,
  ring,
  rodY,
  steel,
  iron,
  orange,
  bright,
  model,
  range,
  tag,
} from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [133],
  cat: '夹持',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['增力', '切削与成形'],
    scene: ['金属加工', '手动工具'],
    also: ['齿轮', '连杆'],
  },
  title: '扇齿压机',
  type: '手柄转动 → 压板升降',
  desc: '手柄带动小齿轮，啮合的扇齿轮通过偏心铰点推动压板。',
  detail: '调节铰点到扇齿轮轴心的距离，观察同样的手柄转角下压板移动多少。这里把框架一侧敞开，便于查看连杆。',
  english: {
    title: 'Sector gear press',
    summary:
      'The handle turns a pinion that drives a gear sector. An offset joint on the sector moves the platen.',
    detail:
      'Change the distance from the joint to the sector axis. Compare platen travel for the same turn of the handle. One side of the frame is open to expose the connecting rod.',
  },
  controls: [range('偏心距', 0.467, 0.998, 0.003, 0.737), range('手柄摆角', 75, 155, 1, 126, '°')],

  build(g, [r, a]) {
    const m = 0.101,
      n = 14,
      N = 30,
      D = (m * (n + N)) / 2,
      P = [-0.447, -1.049],
      U = xy(...P, D, 0.34),
      h = -2.996
    bench(g, h, 6.338, 3.57)
    for (const v of [P, U]) post(g, ...v, h, -0.855, 0.682)
    const gearOut = gear(g, ...P, 0, N, m, iron, { window: 0, cut: i => min(i, N - i) < 7 })
    const input = gear(g, ...U, 0, n, m, orange, { window: 0 })
    const handle = connecting(input, steel, 0.884, 0.421, 0.161)
    pin(handle, 0.884, 0, -0.12, 0.839)
    pin(gearOut, r, 0, 0.188, 1.006)
    const rod = connecting(g, steel, 3.227, 0.883)
    const plate = group(g)
    box(plate, orange, 0, 0, 0.274, 2.74, 0.382, 0.787)
    pin(plate, 0, 0, 0.659, 1.009)
    for (const i of [-1, 1]) {
      const x = P[0] + i * 1.373
      rodY(g, bright, x, 0.042, 1.621, 0.102, 6.07)
      const q = ring(plate, iron, i * 1.373, 0, 1.621, 0.209, bore, 0.456, 0.012)
      q.rotation.x = PI / 2
      box(plate, iron, i * 1.251, 0, 1.036, 0.173, 0.194, 0.884)
    }
    return {
      move(t) {
        const u = (a * deg * sin(t) * n) / N
        gearOut.rotation.z = u
        input.rotation.z = meshAngle(u, N, n, 0.34)
        const p = xy(...P, r, u),
          q = [P[0], p[1] + sqrt(3.227 ** 2 - (p[0] - P[0]) ** 2)]
        face(rod, p, q)
        place(plate, q)
      },
      labels: [tag('扇齿轮', gearOut, 0.757, 0.273, 0.213, -1), tag('手柄', handle, 0.89, 0, 0.757)],
    }
  },
})
