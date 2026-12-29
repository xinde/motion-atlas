import {
  PI,
  TAU,
  deg,
  cos,
  sin,
  model,
  range,
  round,
  group,
  bench,
  post,
  pulley,
  arm,
  bore,
  box,
  disc,
  sector,
  tag,
  steel,
  orange,
  iron,
  brass,
  belt,
} from '../lib/solid.js'
import { cord, routing } from '../lib/bands.js'

export default model({
  refs: [6],
  cat: '带传动',
  facets: { motion: ['摆动 → 摆动'], purpose: ['动力传递', '往复驱动'], scene: ['工业传动'] },
  title: '扇形摇臂带轮',
  type: '往复摆动 → 双轮摆转',
  desc: '摇动上面的手柄，固定在扇形轮两端的带子一收一放，带动下方两轮往复转动。',
  detail:
    '带子的两支交叉，摇臂向一个方向转动时，两个小轮一起向另一个方向转动。改变小轮半径，可以看见相同长度的带子带来了不同的摆角。',
  english: {
    title: 'Rocking belt sector',
    summary:
      'Rock the upper handle to wind in one end of the belt and pay out the other, turning both lower pulleys.',
    detail:
      'The two spans cross, so both small pulleys turn together in the direction opposite to the sector. Change their radius to see how the same length of belt travel produces a different swing angle.',
  },
  controls: [range('手柄摆幅', 8, 31, 1, 21, '°'), range('小轮半径', 0.47, 0.75, 0.01, 0.58)],

  build(g, [a, r]) {
    const R = 1.186,
      y = 1.47,
      b = -1.169,
      h = -2.269,
      x = 1.97
    bench(g, h, 6.062, 3.018)
    post(g, 0, y, h, -1.035, 0.331)
    const head = group(g, 0, y, 0)
    sector(head, orange, 0, 0, 0, R - 0.009, R - 0.186, -PI, 0, 0.438, 0.009)
    const hand = arm(head, steel, 4.25, 0, 0.166, 0.193, { holes: [[2.125, 0, bore]], bush: false, flat: true })
    hand.position.x = -2.125
    box(head, orange, 0, -0.649, 0, 0.178, 0.931, 0.239)
    const rolls = [-x, x].map(X => {
      post(g, X, b, h, -0.871, 0.333)
      return pulley(g, X, b, 0, r, iron, 0.481, 4)
    })
    const R0 = R + 0.055
    const v = routing([
      [0, y, R0],
      [x, b, -r - 0.055],
      [-x, b, -r - 0.055],
    ])
    const wire = cord(g, belt, 0.043, 184)
    for (const side of [-1, 1])
      disc(head, brass, side * (R - 0.069) * cos(0.206), -(R - 0.069) * sin(0.206), 0, 0.074, 0.472, 24)
    return {
      move(t) {
        const u = a * deg * sin(t)
        head.rotation.z = u
        rolls.forEach(o => (o.rotation.z = (-u * R) / r))
        wire.setPath(f => [
          ...v.point(f * (v.L - (PI + 0.412) * R0) + (v.parts[0].length + (PI + 0.412) * R0) * 0.5 + u * R0),
          0.105 * sin(TAU * f),
        ])
      },
      labels: [tag('扇形轮', head, 0, -1.088, 0.227, -1), tag('带轮', rolls[1], 0, 0, 0.386)],
      metric: '小轮半摆角 ' + round((a * R) / r, 1) + '°',
    }
  },
})
