import {
  PI,
  TAU,
  sin,
  bench,
  model,
  range,
  round,
  pin,
  disc,
  tag,
  steel,
  orange,
  bright,
  iron,
  brass,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { screw, nut } from '../lib/helix.js'
import { gear, meshAngle } from '../lib/gears.js'

export default model({
  refs: [260],
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给', '运动合成', '行程调节'], scene: ['机床', '仪器仪表'] },
  title: '转动螺母差动进给',
  type: '两路转速 → 轴向微移',
  desc: '同一根轴上的两只小轮分别驱动螺杆和螺母。它们的转速不同，螺杆才会沿轴移动。',
  detail:
    '调节右侧齿数使左右传动比相同，观察螺杆的轴向移动消失。增大或减小右轮齿数，螺杆的进给方向随之改变。一个演示周期包含正向与反向各四圈输入。',
  english: {
    title: 'Rotating nut feed',
    summary:
      'Two pinions on one shaft drive the screw and nut. A difference in speed feeds the screw along its axis.',
    detail:
      'Change the right gear’s tooth count until the two ratios match. The screw still turns, but its axial travel stops. Set the count above or below that value to reverse the feed. Each cycle shows four input turns in each direction.',
  },
  controls: [range('右侧主动齿数', 11, 19, 1, 16, ' 齿'), range('螺距', 0.22, 0.373, 0.003, 0.31)],

  build(g, [n, p]) {
    const m = 0.101,
      d = (m * 40) / 2,
      y = -0.951,
      h = -2.711,
      q = 14 / 26,
      s = n / (40 - n)
    bench(g, h, 8.694, 4.023)
    const ax = lateral(g)
    for (const x of [-3.786, 3.724]) {
      bearing(g, x, y, h)
      bearing(g, x, y + d, y + 0.253)
    }
    pin(ax, 0, y + d, -4.118, 4.077)
    const A = gear(ax, 0, y + d, -1.448, 14, m, orange, { d: 1.187, window: 0 })
    const B = gear(ax, 0, y + d, 1.242, n, m, orange)
    const D = gear(ax, 0, y, -1.448, 26, m, iron, { h: 0.149 })
    const E = gear(ax, 0, y, 1.242, 40 - n, m, steel, { h: 0.397, window: 0 })
    const C = screw(ax, brass, 0, y, 1.242, 0.187, 0.28, p, 2.851, { root: iron })
    const nutBody = nut(ax, steel, 0, y, 1.242, 0.187, 0.28, p, 0.829, { sides: 48, outer: 0.395 })
    disc(D, bright, 0, 0, -0.881, 0.108, 4.229)
    disc(C, bright, 0, 0, 2.327, 0.107, 1.804)
    disc(C, orange, 0, 0, 3.258, 0.147, 0.108)
    return {
      move(t) {
        const f = 2 * sin(t)
        A.rotation.z = B.rotation.z = TAU * f
        D.rotation.z = meshAngle(A.rotation.z, 14, 26, -PI / 2)
        E.rotation.z = meshAngle(B.rotation.z, n, 40 - n, -PI / 2)
        C.rotation.z = -TAU * q * f
        nutBody.rotation.z = -TAU * s * f
        D.position.z = -1.448 + p * (s - q) * f
        C.position.z = 1.242 + p * (s - q) * f
      },
      labels: [tag('螺杆', C, 0, 0.258, 0.79, 1, 1), tag('宽齿小轮', A, 0, 0.63, 0.211, -1)],
      metric: '每圈进给 ' + round((s - q) * p, 4),
    }
  },
})
