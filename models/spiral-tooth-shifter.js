import {
  PI,
  TAU,
  sin,
  sqrt,
  xy,
  group,
  bench,
  post,
  pin,
  bore,
  ring,
  disc,
  tag,
  model,
  range,
  iron,
  brass,
  orange,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'
import { gear } from '../lib/gears.js'
import { bearing } from '../lib/transmission.js'

export default model({
  refs: [414],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速'], scene: ['机床', '工业传动'] },
  title: '螺旋齿盘移轮',
  type: '轴向滑移 → 渐变速比',
  desc: '小齿轮沿着花键轴移动，依次与螺旋线上的销齿接触。离中心越远，输出角速度越高。',
  detail:
    '每个销钉的间隔按螺旋线上的弧长安排。示意轮以接触半径积分计算转角，端部反向，沿同一条销列退回。花键传动简化为滑动轴。',
  english: {
    title: 'Spiral tooth shifter',
    summary:
      'A pinion slides along its shaft and engages pins on a spiral. The farther out it moves, the faster it turns.',
    detail:
      'Pin spacing follows arc length along the spiral. The model integrates the changing contact radius to find the angle of rotation. At the end the pinion reverses and retraces the same row. A sliding shaft represents the splined drive.',
  },
  controls: [range('径向增量', 0.617, 1.238, 0.003, 0.941), range('小轮齿数', 11, 17, 1, 13, ' 齿')],

  build(g, [s, n]) {
    const h = -2.774,
      x = -0.644,
      R = 2.219,
      r0 = R - s,
      D = s / TAU,
      m = 0.084,
      r = (m * n) / 2
    bench(g, h, 7.977, 3.614)
    post(g, x, 0, h, -0.992, 0.174)
    const wheel = group(g, x)
    ring(wheel, iron, 0, 0, -0.296, R + 0.251, bore, 0.249)
    const F = u => (r0 * u + (D * u * u) / 2) / (PI * m)
    for (let j = 0; j < F(TAU); j++) {
      const v = (sqrt(r0 * r0 + 2 * j * PI * m * D) - r0) / D
      disc(wheel, brass, ...xy(0, 0, r0 + D * v, v), -0.069, 0.031, 0.181, 18)
    }
    const axis = lateral(group(g, x))
    const z = r - 0.077
    pin(axis, -z, 0, 0.431, 4.146)
    const b = gear(axis, -z, 0, r0, n, m, orange, { d: 0.207, width: 0.155, add: 0.736, window: 0 })
    const holder = group(g, 0, 0, z)
    bearing(holder, x + 3.59, 0, h)
    return {
      move(t) {
        const u = PI + 2.652 * sin(t)
        wheel.rotation.z = -u
        b.position.z = r0 + D * u
        b.rotation.z = PI / n - (F(u) * TAU) / n
      },
      labels: [tag('小齿轮', b, 0, 0, 0.151), tag('螺旋齿盘', wheel, -0.996, 0.818, -0.121, -1)],
    }
  },
})
