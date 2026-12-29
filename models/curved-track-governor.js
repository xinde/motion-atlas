import {
  cos,
  sin,
  sqrt,
  atan2,
  face,
  ring,
  pin,
  ball,
  strut,
  tube,
  orange,
  iron,
  bright,
  dark,
  brass,
  range,
  model,
  tag,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { rate, spindle, collar } from '../lib/assemblies/governor-spindle.js'

export default model({
  refs: [274],
  cat: '调速',
  facets: {
    motion: ['状态变化 → 位移', '旋转 → 直线'],
    purpose: ['调速与稳速'],
    scene: ['发动机', '工业传动'],
  },
  title: '曲线导轨调速器',
  type: '离心运动 → 沿曲线升降',
  desc: '飞球和小滚轮连在一起，沿弧形轨道向外上方移动。另两根连杆牵动下方滑套。',
  detail:
    '弯曲导轨约束飞球的位置。模型用抛物线给出升高量与径向位移的关系，再由定长杆计算滑套高度。调节曲率可以比较同一转速下的升程。',
  english: {
    title: 'Curved-track governor',
    summary:
      'Each flyball follows a roller up a curved track. Two links transfer this outward rise to the sleeve below.',
    detail:
      'The model uses a parabola to relate radial travel to vertical rise. The fixed lengths of the two links then determine the sleeve height. Vary the curvature and compare the lift at the same speed.',
  },
  controls: [rate, range('曲率系数', 0.34, 0.65, 0.01, 0.5)],

  build(g, [v, k]) {
    const f = spindle(g, -3.591, 2.47),
      x = 0.822 + 1.584 * (v - 0.69),
      y = k * x * x - 0.319
    const Y = y - sqrt(2.444 ** 2 - (x - 0.369) ** 2)
    const slide = collar(f, Y, iron)
    for (const i of [-1, 1]) {
      const pts = Array.from({ length: 82 }, (_, j) => {
        const u = 0.449 + (1.683 * j) / 81,
          a = atan2(2 * k * u, 1)
        return [i * (u + 0.201 * sin(a)), k * u * u - 0.319 - 0.201 * cos(a), 0]
      })
      tube(f, dark, pts, 0.052)
      strut(f, iron, pts.at(-1), [0, 2.318, 0], 0.084)
      pin(f, x * i, y, -0.211, 0.687, 0.079)
      ring(f, bright, x * i, y, 0, 0.145, 0.087, 0.153, 0.011)
      const bar = connecting(f, brass, 2.444, -0.119, 0.146)
      face(bar, [i * 0.369, Y], [i * x, y])
      pin(f, i * 0.369, Y, -0.226, 0.103)
      ball(f, orange, x * i, y, 0.442, 0.293)
    }
    return {
      move(t) {
        f.rotation.y = t * v * 1.941
      },
      labels: [tag('导轨', f, -1.604, k * 2.55 - 0.39, 0, -1), tag('滑套', slide, 0, 0, 0.377)],
    }
  },
})
