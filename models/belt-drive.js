import {
  PI,
  sin,
  max,
  model,
  range,
  pick,
  round,
  bench,
  post,
  pulley,
  tag,
  orange,
  iron,
} from '../lib/solid.js'
import { band } from '../lib/bands.js'

export default model({
  refs: [1, 2],
  cat: '带传动',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力传递', '换向'], scene: ['工业传动', '机床', '输送设备'] },
  title: '带传动机构',
  type: '旋转运动 → 带轮旋转',
  desc: '带轮靠张紧的皮带传递动力。切换平带与交叉带，观察从动轮转向。',
  detail:
    '皮带不打滑时，两轮外缘的线速度相同。主动轮转一圈会送出一个圆周长的皮带。交叉绕法让皮带在另一只轮子上反向绕行，两段带在交叉处前后错开。',
  english: {
    title: 'Belt drive',
    summary:
      'A tensioned belt carries power between pulleys. Switch between open and crossed runs to reverse the output.',
    detail:
      'Without slip, both rims move at the same linear speed. Each turn of the driver advances the belt by one circumference. Crossing the belt reverses the wrap on the driven pulley. The two spans pass at different depths to clear each other.',
    aliases: { 1: 'Open belt drive', 2: 'Crossed belt drive' },
    keywords: 'belt pulley|open belt|crossed belt',
  },
  controls: [
    range('主动轮半径', 0.59, 1.55, 0.01, 0.79),
    range('从动轮半径', 0.75, 1.68, 0.01, 1.48),
    pick('绕带方式', ['开口带', '交叉带']),
  ],
  legacy: 9,
  angle: 45,
  aliases: { 1: '开口带传动', 2: '交叉带传动' },
  presets: { 2: [1.16, 1.16, 1] },
  keywords: '皮带 带轮 同向 反向',
  build(g, [r, R, cross]) {
    const d = 4.256,
      x = (R - r - d) / 2,
      X = x + d,
      h = -max(r, R) - 0.398
    bench(g, h, d + r + R + 0.657)
    for (const a of [x, X]) post(g, a, 0, h, -0.786, 0.384)
    const out = pulley(g, x, 0, 0, R, iron, 0.534),
      drive = pulley(g, X, 0, 0, r, orange, 0.534, 5)
    band(
      g,
      [
        [x, 0, R],
        [X, 0, cross ? -r : r],
      ],
      0,
      cross ? 0.219 : 0.364,
      0.073,
      cross ? (i, u) => (i ? 1 : -1) * 0.249 * sin(PI * u) ** 2 : null
    )
    return {
      move(t) {
        out.rotation.z = ((t * r) / R) * (cross ? -1 : 1)
        drive.rotation.z = t
      },
      labels: [tag('主动轮', drive, 0, 0, 0.494), tag('从动轮', out, 0, 0, 0.494, -1)],
      metric: (cross ? '反向' : '同向') + ' · 转速比 ' + round(r / R, 3),
    }
  },
})
