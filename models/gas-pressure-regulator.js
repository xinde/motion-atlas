import {
  sin,
  sqrt,
  xy,
  face,
  place,
  round,
  deg,
  model,
  range,
  group,
  arm,
  post,
  bench,
  rodY,
  ring,
  pin,
  bore,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  water,
} from '../lib/solid.js'
import { flow, visual, vapor } from '../lib/flow.js'
import { barrel } from '../lib/pumps.js'
import { sleeve } from '../lib/cylinder.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [482],
  cat: '调速',
  facets: {
    motion: ['状态变化 → 位移', '流体 → 机械运动'],
    purpose: ['配气与控流'],
    scene: ['管道系统'],
    also: ['气动'],
  },
  title: '气压反馈调节器',
  type: '气压变化 → 反向节流',
  desc: '大罩感受压力，抬升时带动另一端的小阀罩下沉。阀口逐渐被液面遮住，使流量减小。',
  detail:
    '两只罩子用摇梁连接。大罩上升时小罩下降，压力降低后动作反过来。液面用蓝色表示。调节杠杆比例，比较同一压力端行程对应的阀口位移。',
  english: {
    title: 'Gas pressure regulator',
    summary:
      'Pressure lifts the large bell, lowering the small one. Liquid covers more of the opening and reduces flow.',
    detail:
      'A rocking beam links the two bells. When the pressure falls, the large bell descends and the small one rises. Blue indicates the sealing liquid. Change the lever ratio and compare valve travel for the same rise of the pressure bell.',
  },
  controls: [range('阀侧力臂', 0.857, 1.574, 0.003, 1.256), range('摇梁摆幅', 9, 19, 1, 14, '°')],

  build(g, [D, v]) {
    const h = -2.369,
      Y = 1.889,
      L = 1.014,
      W = 1.635
    bench(g, h, 6.847, 3.993)
    post(g, 0, Y, h, -1.583, 0.509)
    const beam = arm(g, orange, W + D, 0.265, 0.171, 0.149, {
      holes: [
        [0, 0, bore],
        [W, 0, bore],
        [W + D, 0, bore],
      ],
      flat: true,
      bush: false,
    })
    const groups = [-W, D].map((x, j) => {
      const r = j ? 0.423 : 0.891
      barrel(g, x, h + 0.951, 0, r + 0.219, 1.737)
      rodY(g, dark, x, h + 0.125, 0, r + 0.336, 0.25)
      visual(rodY(g, water, x, -1.353, 0, r + 0.207, 1.601))
      rodY(g, steel, x, -1.346, 0, 0.144, 1.902)
      const top = group(g, x)
      sleeve(top, 0, -0.714, 0, r - 0.128, r, 1.428, j ? brass : steel, j ? 0.613 : 1.638)
      rodY(top, iron, 0, 0, 0, r + 0.041, 0.113)
      rodY(top, steel, 0, 0.253, 0, 0.066, 0.402)
      ring(top, brass, 0, 0.552, 0, 0.173, bore, 0.193)
      pin(top, 0, 0.552, -0.147, 0.606)
      pin(beam, j ? W + D : 0, 0, -0.114, 0.345)
      const link = connecting(g, dark, L, 0.449)
      const jet = flow(
        g,
        [
          [x, -1.991, 0.249],
          [x, -0.596, 0.237],
          [x, -0.238, 0],
        ],
        { m: vapor, count: 8 }
      )
      return { x, top, link, jet }
    })
    return {
      move(t) {
        const a = v * deg * sin(t)
        place(beam, xy(0, Y, -W, a), a)
        for (const { x, top, link, jet } of groups) {
          const A = xy(0, Y, x, a),
            B = [x, A[1] - sqrt(L * L - (x - A[0]) ** 2)]
          top.position.y = B[1] - 0.552
          face(link, B, A)
          jet(t * 3, x < 0 || sin(t) > -0.436)
        }
      },
      labels: [
        tag('感压罩', groups[0].top, -0.416, -0.325, 0.592, -1),
        tag('节流罩', groups[1].top, 0.196, -0.687, 0.319),
      ],
      metric: '位移比 ' + round(D / W),
    }
  },
})
