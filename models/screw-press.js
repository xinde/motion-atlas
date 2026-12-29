import {
  PI,
  TAU,
  sin,
  model,
  range,
  round,
  bench,
  box,
  disc,
  rodX,
  ball,
  tag,
  orange,
  iron,
  bright,
  dark,
  steel,
  paint,
} from '../lib/solid.js'
import { screw, nut } from '../lib/helix.js'
import { gearbox } from '../lib/bevel.js'

export default model({
  refs: [105],
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['增力', '切削与成形'], scene: ['金属加工'] },
  title: '螺旋冲压机',
  type: '横杆旋转 → 压头升降',
  desc: '横杆和螺杆一起旋转。螺母固定在机架上，螺杆只能一边转一边带着压头升降。',
  detail:
    '旋转半径越大，相同手力产生的转矩越大。理想条件下，手柄端点走过的圆周长与螺距之比就是力的放大倍数。这里忽略螺纹摩擦。',
  english: {
    title: 'Screw press',
    summary:
      'A crossbar turns the screw through a nut fixed to the frame, raising or lowering the press head as it turns.',
    detail:
      'A longer handle gives more torque for the same hand force. Ideally, the mechanical advantage equals the circumference traced by the handle tip divided by the screw pitch. Thread friction is ignored.',
  },
  controls: [range('螺距', 0.236, 0.46, 0.004, 0.364), range('手柄半径', 0.829, 2.153, 0.001, 1.765)],

  build(g, [p, R]) {
    const h = -2.957
    bench(g, h, 5.421, 4.922)
    const axis = gearbox(g)
    const rotor = screw(axis, steel, 0, 0, 0, 0.213, 0.366, p, 3.284)
    nut(axis, iron, 0, 0, 0, 0.213, 0.366, p, 0.921, { outer: 0.602 })
    for (const s of [-1, 1]) {
      box(g, paint, s * 1.561, h / 2 + 0.117, 0, 0.398, -h + 0.234, 0.561)
      box(g, dark, s * 0.989, 0, 0, 1.216, 0.619, 0.511)
    }
    disc(rotor, iron, 0, 0, 1.756, 0.347, 0.336, 6)
    rodX(rotor, bright, 0, 0, 1.812, 0.082, 2 * R)
    for (const s of [-1, 1]) ball(rotor, orange, s * R, 0, 1.812, 0.193)
    disc(rotor, dark, 0, 0, -1.713, 0.369, 0.171)
    disc(rotor, orange, 0, 0, -1.932, 0.72, 0.31)
    box(g, iron, 0, (h - 2.091 - 1.5 * p) / 2, 0, 2.152, -2.091 - 1.5 * p - h, 1.741, 0.053)
    return {
      move(t) {
        rotor.rotation.z = 3 * PI * sin(t)
        rotor.position.z = 1.5 * p * sin(t)
      },
      labels: [tag('横杆', rotor, R, 0, 1.812), tag('压头', rotor, 0.594, 0, -1.926, -1)],
      metric: '理想增力 ' + round((TAU * R) / p, 1) + ' 倍',
    }
  },
})
