import {
  PI,
  TAU,
  sin,
  atan2,
  hypot,
  deg,
  xy,
  place,
  pin,
  range,
  model,
  bench,
  post,
  tag,
  orange,
  iron,
  steel,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { gear, meshAngle } from '../lib/gears.js'
import { groovedDisk } from '../lib/cam.js'

export default model({
  refs: [148],
  cat: '齿轮',
  facets: { motion: ['旋转 → 摆动'], purpose: ['往复驱动', '换向'], scene: ['自动化', '机床'], also: ['凸轮'] },
  title: '齿轮槽盘摇柄',
  type: '齿轮回转 → 摇柄摆动',
  desc: '小齿轮带动大盘，曲槽牵引摇柄端部的滚子。摇柄在有限的角度内来回运动。',
  detail:
    '从正面观察，摇柄末端既要绕右边的固定轴画圆弧，又不能离开随大轮转动的槽。本例由预设摆角反求槽形，两只轮保持固定齿数比。',
  english: {
    title: 'Geared slotted crank',
    summary:
      'A pinion turns a large disc. A groove guides the roller on the handle, rocking it through a limited arc.',
    detail:
      'Viewed from the front, the roller must follow an arc about the fixed right pivot while staying in the rotating groove. The model derives the groove from the desired swing of the handle. The gears retain a fixed tooth ratio.',
  },
  controls: [range('输入轮齿数', 12, 22, 1, 16, ' 齿'), range('摆动半角', 4, 11, 1, 8, '°')],

  build(g, [n, a]) {
    const N = 40,
      m = 0.087,
      D = ((n + N) * m) / 2,
      h = -2.244,
      X = 0.12,
      P = [2.399, 0],
      L = 2.086
    bench(g, h, 8.893, 3.764)
    post(g, X, 0, h, -0.812, 0.711)
    post(g, X - D, 0, h, -0.812, 0.36)
    post(g, ...P, h, -0.823, 1.252)
    const big = gear(g, X, 0, 0, N, m, iron, { window: 0, detail: false })
    const small = gear(g, X - D, 0, 0, n, m, orange)
    const motion = t => PI - 0.455 + a * deg * sin(2 * t)
    const path = Array.from({ length: 324 }, (_, j) => {
      const t = (j * TAU) / 324,
        Q = xy(...P, L, motion(-t))
      return xy(0, 0, hypot(Q[0] - X, Q[1]), atan2(Q[1], Q[0] - X) + t)
    })
    const plate = groovedDisk(big, 0, 0, 0.523, 1.593, path, 0.099, 0.239)
    const arm = connecting(g, steel, L, 1.049)
    pin(arm, L, 0, -0.632, 0.104, 0.083)
    return {
      move(t) {
        small.rotation.z = t
        const u = meshAngle(t, n, N)
        big.rotation.z = u
        place(arm, P, motion(u))
      },
      labels: [tag('摇柄', arm, L * 0.47, 0, 0.081), tag('槽盘', plate, -1, 0, 0.164, -1)],
    }
  },
})
