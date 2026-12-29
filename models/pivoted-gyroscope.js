import {
  group,
  model,
  range,
  round,
  deg,
  bench,
  bore,
  ball,
  ring,
  pulley,
  rodX,
  rodY,
  tag,
  orange,
  dark,
  iron,
  steel,
  paint,
  brass,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'

export default model({
  refs: [355],
  cat: '空间运动',
  facets: { motion: ['空间复合运动'], purpose: ['导向与支承', '平衡与补偿'], scene: ['教学演示', '仪器仪表'] },
  title: '单点支承陀螺',
  type: '转子自转 → 绕支点进动',
  desc: '转子绕自己的轴高速转动，悬伸的支架同时绕竖轴缓慢转向。两种旋转可以从不同视角分开观察。',
  detail:
    '调快自转，在给定力矩和倾角的简化条件下，进动会变慢。本例用稳态进动的反比关系演示，省略章动、轴承摩擦和转速衰减。',
  english: {
    title: 'Pivoted gyroscope',
    summary:
      'The rotor spins rapidly about its own axis while the overhung frame turns slowly around a vertical pivot.',
    detail:
      'Increase the spin speed and watch the precession slow down. For a given torque and tilt, this steady-precession model uses an inverse relationship between the two speeds. It omits nutation, bearing friction and spin decay.',
  },
  controls: [range('自转倍率', 2, 9, 1, 5, '×'), range('倾角', -16, 26, 1, 8, '°')],

  build(g, [v, a]) {
    const h = -2.993
    bench(g, h, 6.108, 5.497)
    rodY(g, paint, 0, h + 0.189, 0, 0.818, 0.373)
    rodY(g, iron, 0, h / 2 - 0.005, 0, 0.154, -h - 0.681)
    rodY(g, brass, 0, -0.316, 0, 0.187, 0.132)
    const turn = group(g),
      cage = group(turn)
    ball(turn, brass, 0, 0, 0, 0.249)
    cage.rotation.z = a * deg
    const x = 2.294
    ring(cage, dark, x, 0, 0, 1.619, 1.461, 0.196)
    rodX(cage, iron, 2.01, 0, 0, 0.1, 3.969)
    rodX(cage, steel, 0.261, 0, 0, 0.161, 0.316)
    const axle = lateral(cage)
    axle.position.x = x
    const wheel = pulley(axle, 0, 0, 0, 1.191, orange, 0.458, 6)
    ring(wheel, brass, 0, 0, 0, 1.308, 1.173, 0.659, 0.032)
    for (const i of [-1, 1]) ring(wheel, steel, 0, 0, i * 0.453, 0.314, bore, 0.341)
    return {
      move(t) {
        turn.rotation.y = (2.63 * t) / v
        wheel.rotation.z = v * t
      },
      labels: [tag('支点', turn, 0, 0, 0.13, -1), tag('转子', wheel, 0, 0.813, 0.281)],
      metric: '进动相对倍率 ' + round(2.63 / v),
    }
  },
})
