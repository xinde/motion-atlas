import {
  model,
  range,
  bench,
  box,
  iron,
  group,
  strut,
  disc,
  brass,
  sqrt,
  max,
  asin,
  teal,
  paint,
  steel,
  orange,
  coil,
  smooth,
  phase,
  place,
  atan2,
  between,
  tag,
} from '../lib/solid.js'
import { roadWheel } from '../lib/assemblies/road.js'
import { blade, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 155,
  modern: true,
  cat: '车轮悬架',
  facets: {
    motion: ['空间复合运动', '摆动 → 摆动'],
    purpose: ['导向与支承', '减振与缓冲'],
    scene: ['清洁护理', '机器人'],
  },
  title: '扫地机器人轮组越障',
  type: '空间复合运动',
  desc: '底盘跨过台阶时驱动轮沿摆臂下伸，比较接地与离地阶段。',
  detail:
    '滚轮中心在台阶棱边附近走等半径圆弧。底盘先抬起时，摆臂尽量下伸补偿离地高度；达到伸展极限后可能短暂失去接触。后轮贴地滚动，底盘按给定升程运动。',
  english: {
    title: 'Suspended drive module',
    summary: 'A swing arm follows the corner of a step under a rising chassis.',
    detail:
      'The tire center follows a circular arc at the edge. If the chassis rises too early, the arm can reach its extension limit and lose contact briefly. The rear support wheel stays on the floor as the body follows a prescribed rise.',
  },
  keywords: '台阶高度 轮臂预载',
  angle: 110,
  controls: [range('台阶高度', 0.18, 0.51, 0.01, 0.34), range('轮臂预载', 0.12, 0.5, 0.01, 0.32)],
  build(g, [step, preload]) {
    bench(g, -1.623, 9.647, 4.191)
    const R = 0.641,
      L = 1.494
    box(g, iron, 2.309, -1.623 + step / 2, 0, 4.618, step, 3.466, 0.018)
    const wheel = roadWheel(g, 0, 0, 0, R, 0.801)
    const car = group(g)
    const rearRadius = 0.539
    const caster = roadWheel(g, 0, 0, -0.667, rearRadius, 0.409)
    box(car, iron, -0.363, -0.048, -0.856, 0.407, 0.241, 0.601)
    const support = strut(g, iron, [0, 0, 0], [0, 1, 0], 0.081)
    const rearPin = disc(g, brass, 0, 0, -0.941, 0.093, 0.249)
    function contact(x, r) {
      const start = -sqrt(2 * r * step - step ** 2)
      const height = x > 0 ? step : x < start ? 0 : step + sqrt(max(0, r * r - x * x)) - r
      const distance =
        x < start ? x : x < 0 ? start + r * (asin(x / r) - asin(start / r)) : start - r * asin(start / r) + x
      return { center: -1.608 + height + r, spin: -distance / r }
    }
    box(car, teal, 0.714, 0, 0, 3.125, 0.523, 1.551, 0.161)
    box(car, paint, 1.966, 0.144, 0, 0.774, 0.322, 1.362, 0.128)
    disc(car, steel, 0, -0.184, 0.718, 0.223, 0.281)
    const arm = blade(g, orange, 0, 0, 0.982, L, 0.283, 0.169)
    const axle = disc(g, brass, 0, 0, 0.605, 0.127, 0.536)
    const spring = coil(g, steel, [0, 0, 0], [0, 1, 0], 0.085, 0.013, 6)
    disc(arm, brass, 1.111, 0, 0.083, 0.129, 0.032)
    box(car, steel, 1.312, 0.202, 0.846, 0.313, 0.191, 0.263)
    return rig(
      (t, u) => {
        const x = -1.917 + 4.14 * u
        const front = contact(x, R)
        const y = -0.213 + 0.256 * preload + step * smooth(phase(x, -1.841, 0.148))
        const Y = max(front.center, y - 0.882 - 0.716 * preload)
        const X = x - sqrt(L * L - (Y - y) ** 2)
        car.position.set(X, y + 0.184, 0)
        place(arm, [X, y], atan2(Y - y, x - X))
        place(axle, [x, Y])
        place(wheel, [x, Y], front.spin)
        const rearX = X - 0.363,
          rear = contact(rearX, rearRadius)
        place(caster, [rearX, rear.center], rear.spin)
        place(rearPin, [rearX, rear.center])
        support.join([rearX, rear.center + 0.126, -1.024], [rearX, y - 0.016, -1.024])
        const p = between([X, y], [x, Y], 0.744)
        spring.join([p[0], p[1] + 0.267, 0.983], [X + 1.312, y + 0.252, 0.978])
      },
      tag('摆臂', arm, 0.641, 0, 0.115),
      tag('行走轮', wheel, 0.415, 0, 0.317, -1, 1),
      tag('底盘', car, 0.386, 0.237, 0.71),
      tag('后支承轮', caster, 0, 0, 0.373, -1)
    )
  },
})
