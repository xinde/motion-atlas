import {
  model,
  range,
  teal,
  iron,
  orange,
  box,
  brass,
  steel,
  disc,
  mod,
  TAU,
  floorTurn,
  min,
  max,
  PI,
  sin,
  tag,
} from '../lib/solid.js'
import { panel, drum, ceramic, blade, rig } from '../lib/assemblies/exhibit.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 113,
  modern: true,
  cat: '滑轮',
  facets: {
    motion: ['旋转 → 直线', '触发 → 启停'],
    purpose: ['张紧', '进给'],
    scene: ['增材制造'],
    also: ['输送'],
  },
  title: '换色耗材缓冲器',
  type: '旋转 → 直线',
  desc: '浮动滑轮吸收送丝差，触及上下限时切换供料状态。',
  detail:
    '两端耗材速度不同，多出的丝长储存在绕过浮动轮的两股丝段里。浮动轮到底时上游停送，下游继续消耗直至回到上限。卷轮角由各自送出的丝长计算。',
  english: {
    title: 'Filament dancer buffer',
    summary: 'A moving pulley stores the difference between the two feed rates.',
    detail:
      'Excess filament occupies both legs of the loop. At the lower stop the feeder pauses. The downstream drive keeps drawing until the dancer returns to the upper stop.',
  },
  keywords: '前后送料速度 缓冲行程',
  angle: 156,
  controls: [
    range('上游送速', 0.9, 1.7, 0.05, 1.35),
    range('下游用量', 0.4, 0.82, 0.02, 0.54),
    range('缓存行程', 0.71, 1.43, 0.02, 1.07),
  ],
  build(g, [feed, out, travel]) {
    panel(g, 6.178, 5.494)
    const left = drum(g, teal, -1.172, 1.329, 0.204, 0.529, 0.357)
    const right = drum(g, iron, 1.172, 1.329, 0.204, 0.529, 0.357)
    const dancer = drum(g, orange, 0, 0, 0.224, 0.521, 0.319)
    const cable = cord(g, ceramic, 0.052, 144, 8)
    for (const y of [-0.136, -0.136 - travel]) box(g, brass, 0.824, y, 0.167, 0.315, 0.153, 0.246)
    box(g, steel, 0, -0.738, 0.036, 0.162, 2.469, 0.031)
    disc(g, brass, 1.562, -0.926, 0.106, 0.227, 0.174)
    const sw = blade(g, orange, 1.562, -0.926, 0.302, 0.294, 0.13, 0.153)
    return rig(
      t => {
        const v = mod(t) / TAU,
          k = floorTurn(t)
        const duty = out / feed
        const down = min(1, v / duty),
          up = max(0, (v - duty) / (1 - duty))
        const y = (dancer.position.y = -0.136 - travel * (down - up))
        const fed = (2 * travel * feed) / (feed - out)
        left.rotation.z = (-(k + down) * fed) / 0.59
        right.rotation.z = (-(k + v) * fed) / 0.59
        dancer.rotation.z = ((2 * k + down + v) * fed) / 1.16
        sw.rotation.z = PI + 0.587 * Math.tanh(11 * sin(PI * v) * sin(PI * (duty - v)))
        cable.wrap(
          [
            [-2.744, 1.919, 0],
            [-1.172, 1.329, -0.53],
            [0, y, 0.521],
            [1.172, 1.329, -0.53],
            [2.744, 1.919, 0],
          ],
          0.207
        )
      },
      tag('浮动缓冲轮', dancer, 0, 0, 0.258, -1),
      tag('供丝端', left, 0, 0, 0.272, -1),
      tag('用丝端', right, 0, 0, 0.267)
    )
  },
})
