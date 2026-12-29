import {
  PI,
  sin,
  round,
  place,
  model,
  pick,
  range,
  bench,
  post,
  pin,
  bore,
  arm,
  slotted,
  box,
  disc,
  tag,
  orange,
  iron,
  dark,
  steel,
} from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'

export default model({
  refs: [56],
  cat: '离合',
  facets: {
    motion: ['摆动 → 直线', '触发 → 启停', '旋转 → 旋转'],
    purpose: ['离合'],
    scene: ['机床', '工业传动'],
    also: ['齿轮'],
  },
  title: '偏心移轴离合',
  type: '摆动手柄 → 进退啮合',
  desc: '拨动手柄，轴承座沿着直槽移动，两只齿轮靠近或分开。',
  detail:
    '偏心机构把手柄的转动变成短行程的径向偏移。选择啮合，观察输入齿轮怎样带动另一根轴反转。原图中的曲槽用等行程的偏心臂示意。',
  english: {
    title: 'Eccentric shaft clutch',
    summary:
      'Move the handle to slide the bearing block along a straight guide, bringing the gears into or out of mesh.',
    detail:
      'The eccentric converts handle rotation into a short radial shift. Engage the gears to see the input reverse the direction of the other shaft. An eccentric arm with the same travel represents the curved slot in the original drawing.',
  },
  controls: [pick('啮合状态', ['分离', '啮合'], 1), range('从动轮齿数', 16, 26, 1, 22, ' 齿')],

  build(g, [on, N]) {
    const n = 24,
      m = 0.116,
      D = ((n + N) * m) / 2,
      x = 1.155,
      X = x - D - (on ? 0 : 0.489),
      h = -2.081
    bench(g, h, 8.491, 3.266, -0.352)
    post(g, x, 0, h, -0.868, 0.346)
    const a = gear(g, x, 0, 0, n, m, orange),
      b = gear(g, X, 0, 0, N, m, iron)
    const guide = slotted(g, dark, 2.845, 0.647, 0.301, 0.18, 0.212, 2.511, 0.14, [])
    guide.position.x = -3.348
    pin(g, X, 0, -0.275, 1.192)
    box(g, iron, -3.348, h / 2, 0.647, 0.38, -h, 0.345)
    const c = x - D - 0.2445
    const lever = arm(g, steel, 2.542, 0.944, 0.153, 0.133, {
      holes: [
        [0, 0, bore],
        [0.89, 0, bore],
      ],
      bush: false,
    })
    const ang = PI / 2 + (on ? -1 : 1) * Math.asin(0.2445 / 0.89)
    place(lever, [c, -0.89 * sin(ang)], ang)
    pin(g, c, -0.89 * sin(ang), 0.706, 1.053)
    box(g, dark, c, -1.391, 0.644, 0.396, 1.38, 0.229)
    disc(lever, orange, 2.551, 0, 0, 0.203, 0.231)
    return {
      move(t) {
        a.rotation.z = t
        b.rotation.z = on ? meshAngle(t, n, N, PI) : PI / N
      },
      labels: [tag('拨杆', lever, 1.973, 0, 0.092, -1), tag('主动轮', a, 0, 0, 0.423)],
      metric: on ? '啮合 · 速比 ' + round(n / N, 3) : '脱离啮合',
    }
  },
})
