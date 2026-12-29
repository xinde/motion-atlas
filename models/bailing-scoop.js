import {
  PI,
  sin,
  xy,
  crossing,
  face,
  place,
  deg,
  model,
  range,
  pick,
  group,
  arm,
  post,
  bench,
  box,
  ring,
  pin,
  bore,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { pool } from '../lib/flow.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [460],
  cat: '水泵',
  facets: {
    motion: ['机械运动 → 流体', '摆动 → 摆动'],
    purpose: ['泵送', '升降'],
    scene: ['供水与灌溉', '农业机械'],
    also: ['连杆'],
  },
  title: '摇臂扬水斗',
  type: '摇臂摆动 → 舀水倾出',
  desc: '连杆向上提起长斗，使水从靠近支点的出口流出。把连杆换到摇臂上不同销孔，便能改变提起的幅度。',
  detail:
    '长斗与操纵杆各有固定铰点。两端销孔的距离由连杆锁定，这个四杆闭环决定斗口的姿态。逐帧拖动相位，观察底端降到水面下再升起。',
  english: {
    title: 'Bailing scoop',
    summary:
      'A link lifts the long scoop to pour water near its pivot. Moving the link to a different pin hole changes the lift.',
    detail:
      'The scoop and operating lever each have a fixed pivot. A rigid link between their pin holes closes a four-bar linkage that sets the scoop angle. Scrub the phase to follow the lower end dipping below the surface and rising again.',
  },
  controls: [pick('销孔位置', ['内孔', '中孔', '外孔'], 1), range('操纵摆角', 13, 24, 1, 18, '°')],
  angle: 73,
  build(g, [k, v]) {
    const h = -3.112,
      P = [-2.313, 0.139],
      Q = [1.721, 1.482],
      l = 2.637,
      L = 1.842,
      r = 1.071 + k * 0.457
    bench(g, h, 7.175, 4.043)
    pool(g, -0.021, h + 1.144, 0, 4.002, 2.396, 1.047)
    post(g, ...P, h, -1.453, 0.819)
    post(g, ...Q, h, -1.32, 0.488)
    const beam = arm(g, iron, 2.421, 0.246, 0.228, 0.214, {
      holes: [[0, 0, bore], ...[0, 1, 2].map(i => [1.071 + i * 0.457, 0, bore])],
      flat: true,
    })
    pin(beam, r, 0, 0.071, 1.033)
    const bucket = group(g, ...P)
    ring(bucket, dark, 0, 0, 0, 0.183, bore, 1.377)
    box(bucket, steel, 1.614, -0.264, 0, 3.276, 0.124, 1.292)
    for (const i of [-1, 1]) box(bucket, i < 0 ? iron : orange, 1.719, -0.031, i * 0.586, 3.087, 0.551, 0.119)
    box(bucket, dark, 3.196, -0.039, 0, 0.107, 0.484, 1.192)
    pin(bucket, l, 0, 0.578, 1.267)
    const link = connecting(g, brass, L, 1.02)
    return {
      move(t) {
        const a = PI + 0.037 + v * deg * sin(t),
          A = xy(...Q, r, a)
        const B = crossing(P, A, l, L, -1)
        place(beam, Q, a)
        face(bucket, P, B)
        face(link, A, B)
      },
      labels: [tag('调节孔', beam, r, 0, 1.152), tag('长斗', bucket, 1.329, -0.102, 0.688, -1)],
    }
  },
})
