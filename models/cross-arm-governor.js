import {
  PI,
  cos,
  sin,
  sqrt,
  xy,
  face,
  group,
  pin,
  arm,
  rodY,
  ball,
  orange,
  steel,
  iron,
  bright,
  brass,
  bore,
  range,
  model,
  tag,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { rate, spindle } from '../lib/assemblies/governor-spindle.js'

export default model({
  refs: [170],
  cat: '调速',
  facets: {
    motion: ['状态变化 → 位移', '旋转 → 直线'],
    purpose: ['调速与稳速', '配气与控流'],
    scene: ['发动机'],
  },
  title: '交叉臂调速器',
  type: '飞球张开 → 阀杆抬升',
  desc: '两根摆臂交叉伸到枢轴上方，经短连杆牵动调节阀杆。',
  detail:
    '比较普通调速器和交叉臂的连接。飞球远离轴线时，反向伸出的短臂也会张开，两根短连杆把这种变化传给上方的阀杆。转速参数表示不同的稳定工况。',
  english: {
    title: 'Cross-arm governor',
    summary:
      'Two arms cross and extend above the pivot. A pair of short links connects their upper ends to the valve stem.',
    detail:
      'Compare the crossed arms with those of a conventional governor. As the balls swing outward, the short ends above the pivot spread apart too. The links transmit this movement to the valve stem above. Each speed setting represents a steady operating condition.',
  },
  controls: [rate, range('短臂长度', 0.544, 0.823, 0.003, 0.73)],

  build(g, [v, L]) {
    const f = spindle(g, -2.593, 0.382),
      a = 0.402 + 1.057 * (v - 0.69),
      h = 0.656
    rodY(f, iron, 0, 0.535, 0, 0.261, 0.416)
    const y = h + L * cos(a) + sqrt(1.21 - (L * sin(a)) ** 2)
    const rod = group(f, 0, y)
    rodY(rod, bright, 0, 0.537, 0, 0.091, 1.054)
    rodY(rod, orange, 0, 1.051, 0, 0.198, 0.098)
    for (const i of [-1, 1]) {
      const e = xy(0, h, L, PI / 2 + i * a)
      const bar = arm(f, steel, 2.601 + L, 0.421 * i, 0.152, 0.133, {
        holes: [
          [L, 0, bore],
          [0, 0, bore],
        ],
        bush: false,
        flat: true,
      })
      face(bar, e, [0, h])
      const short = connecting(f, brass, 1.1, 0.219 * i)
      face(short, e, [0, y])
      pin(f, ...e, i > 0 ? 0.112 : -0.537, i > 0 ? 0.537 : -0.112)
      ball(bar, orange, L + 2.601, 0, 0, 0.336)
    }
    pin(f, 0, h, -0.547, 0.547)
    pin(f, 0, y, -0.341, 0.341)
    return {
      move(t) {
        f.rotation.y = t * v * 2.36
      },
      labels: [tag('交叉枢轴', f, 0, h, 0.556, -1), tag('阀杆', rod, 0, 0.821, 0.116)],
    }
  },
})
