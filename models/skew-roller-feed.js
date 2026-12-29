import {
  PI,
  cos,
  sin,
  abs,
  round,
  model,
  range,
  tag,
  bench,
  group,
  ring,
  rodY,
  box,
  pin,
  pulley,
  bore,
  orange,
  steel,
  dark,
  paint,
  iron,
  bright,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'

export default model({
  refs: [365],
  cat: '摩擦',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 旋转'],
    purpose: ['进给', '动力传递'],
    scene: ['输送设备', '机床'],
  },
  title: '斜辊送料',
  type: '对辊转动 → 螺旋进给',
  desc: '两只滚轮从两边夹住棒材。把辊轴斜过来，接触处的速度就有了沿棒材轴线的分量。',
  detail:
    '降低偏斜角，观察橙色标记沿轴向移动的距离。改变偏斜角的方向，沿轴进给也随之反向。本例把两滚轮对称倾斜，简化两侧接触速度的比较。',
  english: {
    title: 'Skew roller feed',
    summary:
      'Two rollers grip opposite sides of a rod. Skewing their axes gives the surface motion an axial component.',
    detail:
      'Reduce the skew angle and watch how far the orange mark travels along the rod. Reverse the skew and the feed reverses too. The rollers tilt symmetrically so you can compare the two contact velocities.',
  },
  controls: [range('辊轴偏角', -23, 23, 1, 14, '°'), range('棒材半径', 0.221, 0.557, 0.003, 0.365)],

  build(g, [a, r]) {
    const R = 0.471,
      h = -3.826
    bench(g, h, 6.242, 3.774)
    const v = (a * PI) / 180
    const shaft = group(g)
    rodY(shaft, bright, 0, 0, 0, r, 5.677)
    rodY(shaft, orange, 0, 1.856, 0, r + 0.048, 0.257)
    box(shaft, dark, 0, 1.848, r + 0.033, 0.083, 0.285, 0.055)
    const rolls = [-1, 1].map(i => {
      const seat = group(g, 0, 0, i * (R + r + 0.009))
      seat.rotation.z = i * v
      const axis = lateral(seat)
      const drive = pulley(axis, 0, 0, 0, R, i > 0 ? iron : orange, 4.187, 0)
      pin(axis, 0, 0, -2.812, 2.812)
      for (const j of [-1, 1]) {
        ring(axis, steel, 0, 0, j * 2.51, 0.265, bore, 0.342).rotation.y = 0
        const x = 2.519 * j * cos(v),
          y = 2.519 * j * i * sin(v)
        box(g, paint, x, (y + h - 0.166) / 2, seat.position.z, 0.227, y - h - 0.166, 0.373)
      }
      return drive
    })
    return {
      move(t) {
        const u = 3.717 * sin(t)
        rolls.forEach(o => (o.rotation.z = u))
        shaft.rotation.y = (u * R * cos(v)) / r
        shaft.position.y = R * sin(v) * u
      },
      labels: [tag('工件', shaft, 0, 1.881, r + 0.048), tag('斜辊', rolls[1], 0, 0.336, 1.656, -1, 1)],
      metric: '单程轴移 ' + round(abs(7.434 * R * sin(v)), 3),
    }
  },
})
