import {
  model,
  range,
  bench,
  group,
  ring,
  steel,
  disc,
  dark,
  orange,
  xy,
  PI,
  box,
  teal,
  paint,
  iron,
  sqrt,
  cos,
  sin,
  deg,
  tag,
} from '../lib/solid.js'
import { rubber, stud, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 59,
  modern: true,
  cat: '车轮悬架',
  facets: {
    motion: ['摆动 → 旋转', '旋转 → 直线'],
    purpose: ['平衡与补偿', '推进与操舵'],
    scene: ['骑行与代步'],
  },
  title: '自平衡独轮车',
  type: '摆动 → 旋转',
  desc: '车体前倾时轮轴加速追赶重心，观察恢复和过冲。',
  detail:
    '车体前倾后轮轴加速向前，倾角随之回落并略有反向超调。这里用阻尼响应曲线示意恢复过程，轮缘按无滑动关系滚动。反向拖动可重放一次校正。',
  english: {
    title: 'Self-balancing wheel',
    summary: 'The axle moves toward the falling body and corrects the lean.',
    detail:
      'A damped response illustrates recovery and overshoot. Wheel rotation follows the no-slip rolling distance. Reverse the cycle to inspect a single correction.',
  },
  keywords: '初始倾角 反馈增益',
  angle: 43,
  controls: [range('初始倾角', 6, 24, 1, 17, '°'), range('反馈增益', 0.6, 1.9, 0.05, 1.15)],
  build(g, [initial, gain]) {
    bench(g, -1.419, 8.116, 3.472)
    const hub = group(g, 0, -0.189, 0)
    const wheel = group(hub)
    ring(wheel, rubber, 0, 0, 0, 1.218, 0.929, 0.776)
    ring(wheel, steel, 0, 0, 0, 0.944, 0.161, 0.609)
    for (let i = 0; i < 10; i++)
      disc(wheel, i ? dark : orange, ...xy(0, 0, 0.74, (i * PI) / 5), 0.33, 0.107, 0.072)
    const body = group(hub)
    for (const s of [-1, 1]) {
      box(body, teal, 0, 0.708, s * 0.536, 0.511, 1.936, 0.232)
      box(body, paint, 0.023, -0.206, s * 0.912, 1.315, 0.114, 0.544)
    }
    box(body, dark, 0, 1.575, 0, 1.453, 0.563, 1.29, 0.179)
    box(body, orange, 0, 1.887, 0, 1.611, 0.164, 1.376, 0.066)
    disc(body, iron, 0, 0, 0, 0.146, 1.366)
    stud(body, 0, 0, 0.697, 0.129)
    return rig(
      (t, u) => {
        const h = 5.5 * u,
          rate = 1.219 * sqrt(gain),
          k = 0.657 * gain
        const correction = Math.exp(-k * h) * (cos(rate * h) + (k / rate) * sin(rate * h))
        const x = -1.659 + 3.37 * (initial / 24) ** 0.64 * (1 - correction)
        hub.position.x = x
        wheel.rotation.z = -(x + 1.659) / 1.218
        body.rotation.z = -initial * deg * correction
      },
      tag('平衡车体', body, 0.21, 1.621, 0.651),
      tag('驱动轮', wheel, -0.823, 0, 0.389, -1, 1),
      tag('侧踏板', body, 0.079, -0.171, 1.224)
    )
  },
})
