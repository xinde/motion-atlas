import {
  PI,
  cos,
  sin,
  model,
  range,
  round,
  group,
  bench,
  post,
  pin,
  pulley,
  box,
  tag,
  orange,
  brass,
  dark,
} from '../lib/solid.js'
import { turnwheel, winding, bow, line } from '../lib/assemblies/belt-routing.js'

export default model({
  refs: [3],
  cat: '带传动',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力传递', '换向'], scene: ['工业传动', '机床'] },
  title: '双导轮直角传动',
  type: '平行绕带 → 直角换向',
  desc: '两只导向轮分别引导皮带的去程和回程，使一根横轴驱动与它垂直的另一根轴。',
  detail:
    '切到俯视，留意两段绳带如何从同一个带轮的两侧分开，再绕过互相错开的导轮。导轮改变路径，理想转速比仍由主动轮和从动轮的有效半径确定。',
  english: {
    title: 'Right-angle belt drive',
    summary:
      'Two guide pulleys steer the outgoing and return runs of a belt between shafts set at right angles.',
    detail:
      'From above, follow the two runs as they leave opposite sides of one pulley and pass around offset guides. The guides redirect the belt. The effective radii of the driving and driven pulleys still determine the ideal speed ratio.',
  },
  controls: [range('主动轮半径', 0.68, 1.08, 0.01, 0.88), range('输出轮半径', 0.6, 0.96, 0.01, 0.75)],

  build(g, [a, b]) {
    const Y = 1.029,
      y = -1.356,
      x = -1.716,
      X = 1.835,
      h = -2.573,
      R = a + 0.058,
      r = b + 0.058,
      k = 0.371,
      u = x + k
    bench(g, h, 6.783, 4.246)
    post(g, X, Y, h, -0.886, 0.393)
    const top = pulley(g, X, Y, 0, a, orange, 0.571)
    const rear = turnwheel(g, x, y, 0, b, 'x')
    box(g, dark, x - 0.661, (h + y) / 2, 0, 0.293, y - h, 0.449)
    const rollers = [1, -1].map(i => {
      const v = Y + i * R - k
      const mount = group(g, u, v, i * r)
      pin(mount, 0, 0, -1.694 - i * r, 0.212)
      return pulley(mount, 0, 0, 0, k - 0.058, brass, 0.289, 0)
    })
    box(g, dark, u, (Y + R - k + h) / 2, -1.686, 0.377, Y + R - k - h + 0.414, 0.296)
    winding(g, [
      bow(X, Y, R, -PI / 2, PI / 2),
      line([X, Y + R, 0], [u, Y + R, r]),
      bow(u, Y + R - k, k, PI / 2, PI, r),
      line([x, Y + R - k, r], [x, y, r]),
      f => [x, y - r * sin(PI * f), r * cos(PI * f)],
      line([x, y, -r], [x, Y - R - k, -r]),
      bow(u, Y - R - k, k, PI, PI / 2, -r),
      line([u, Y - R, -r], [X, Y - R, 0]),
    ])
    return {
      move(t) {
        top.rotation.z = t
        rear.rotation.z = (t * R) / r
        rollers[0].rotation.z = (t * R) / k
        rollers[1].rotation.z = (-t * R) / k
      },
      labels: [tag('导向轮', rollers[0], 0, 0, 0.27, -1), tag('输出轴', rear, 0, 0, 0.38, 1, 1)],
      metric: '输出转速比 ' + round(R / r, 3),
    }
  },
})
