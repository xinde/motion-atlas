import {
  model,
  range,
  group,
  ball,
  brass,
  disc,
  dark,
  teal,
  iron,
  box,
  steel,
  TAU,
  cos,
  sin,
  min,
  sqrt,
  xy,
  tag,
} from '../lib/solid.js'
import { panel, drum, rubber, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 135,
  modern: true,
  cat: '摩擦',
  facets: { motion: ['旋转 → 旋转', '旋转 → 直线'], purpose: ['进给', '导向与支承'], scene: ['运动器材'] },
  title: '网球发球机双轮',
  type: '旋转 → 旋转',
  desc: '两侧软轮对球产生不同的表面速度，比较球的平移和自转。',
  detail:
    '两侧软轮在接触区局部让位。球心平移速度取两接触面线速度的平均值，自转取决于两者之差。固定观察点跟随标记可比较上旋、下旋与平送。演示截取送球行程。',
  english: {
    title: 'Twin-wheel ball launcher',
    summary: 'Compliant wheels feed and spin a ball at different surface speeds.',
    detail:
      'The center speed is the average of the two contact velocities. Spin comes from their difference. The soft rims deform near the ball. The view is limited to the feed stroke.',
  },
  keywords: '上下轮速比 软轮间距',
  angle: 91,
  controls: [range('上下轮速比', 0.5, 1.6, 0.05, 1.3), range('轮间距', 0.64, 0.84, 0.01, 0.76)],
  build(g, [ratio, spacing]) {
    panel(g, 7.871, 5.738)
    const R = 0.439
    const ballGroup = group(g, 0, 0, 0.475)
    ball(ballGroup, brass, 0, 0, 0, R)
    disc(ballGroup, dark, 0.256, 0, 0.317, 0.071, 0.083)
    const wheels = [-1, 1].map(s => {
      const y = s * (1 + spacing / 2),
        o = drum(g, s > 0 ? teal : iron, 0, y, 0.422, 0.711, 0.754)
      const tire = gridSurface(g, rubber, 120, 4)
      return { o, y, tire, s }
    })
    for (const x of [-2.773, 2.773])
      for (const y of [-0.598, 0.598]) box(g, steel, x, y, 0.257, 1.875, 0.211, 0.471)
    return rig(
      (t, u) => {
        const x = (ballGroup.position.x = 5.813 * (u - 0.5))
        ballGroup.rotation.z = ((1 - ratio) * x) / ((1 + ratio) * R)
        for (const { o, y, tire, s } of wheels) {
          o.rotation.z = (s * x * 2 * (s > 0 ? ratio : 1)) / (1 + ratio)
          tire.reshape((v, w, i, j) => {
            const a = TAU * v
            const dot = x * cos(a) - y * sin(a)
            const margin = dot * dot - x * x - y * y + (R + 0.022) ** 2
            const r = j === 1 || j === 2 ? min(1, margin > 0 && dot > 0 ? dot - sqrt(margin) : 1) : 0.741
            return [...xy(0, y, r, a), j === 2 || j === 3 ? 0.863 : 0.036]
          })
        }
      },
      tag('送球软轮', wheels[1].o, 0.384, 0.144, 0.437),
      tag('旋转标记', ballGroup, 0.266, 0, 0.381),
      tag('下轮', wheels[0].o, 0, 0, 0.429, -1, 1)
    )
  },
})
