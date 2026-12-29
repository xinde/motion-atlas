import {
  sqrt,
  model,
  range,
  round,
  bench,
  post,
  pin,
  box,
  pulley,
  rodX,
  coil,
  tag,
  orange,
  iron,
  steel,
  brass,
  paint,
  dark,
} from '../lib/solid.js'

export default model({
  refs: [373],
  cat: '量具',
  facets: {
    motion: ['状态变化 → 位移', '旋转 → 直线'],
    purpose: ['计数与测量'],
    scene: ['仪器仪表', '教学演示'],
  },
  title: '滚动阻力演示车',
  type: '车轮滚动 → 弹簧指示',
  desc: '试验车停在转鼓上方，拉簧的伸长表示水平方向的牵引阻力。',
  detail:
    '原装置分别改变转鼓速度和载重。这里按原书的简化假设，阻力与载重成比例，转速只改变滚动速度。该关系不能直接代替真实车辆的阻力测量。',
  english: {
    title: 'Rolling resistance cart',
    summary:
      'A cart rests above a rotating drum. The stretch of a horizontal spring indicates the force resisting rolling.',
    detail:
      'The original apparatus varied drum speed and load separately. Following the book’s simplified assumption, resistance scales with load while speed only changes the rate of rolling. This model cannot predict the measured resistance of a real vehicle.',
  },
  controls: [range('载荷档位', 1, 5, 1, 3, ' 档'), range('转鼓转速', 0.4, 2, 0.1, 1, '×')],

  build(g, [k, v]) {
    const x = -0.817,
      h = -2.716,
      y = -0.617,
      r = 1.692,
      a = 0.413,
      H = y + sqrt((r + a + 0.008) ** 2 - 0.68 ** 2)
    bench(g, h, 7.372, 3.289)
    post(g, x, y, h, -0.914, 0.467)
    const drum = pulley(g, x, y, 0, r, iron, 0.727, 6)
    const wheels = [-1, 1].map(i => {
      const c = x + i * 0.68
      const o = pulley(g, c, H, 0, a, dark, 0.417, 4)
      pin(g, c, H, -0.513, 0.31)
      box(g, steel, c, H + 0.217, -0.432, 0.213, 0.675, 0.162)
      return o
    })
    box(g, orange, x, H + 0.528, -0.139, 2.138, 0.202, 1.011)
    for (let i = 0; i < k; i++)
      box(g, iron, x, H + 0.748 + i * 0.216, -0.142, 1.519 - i * 0.109, 0.213, 0.689, 0.046)
    const U = x + 1.074,
      Y = H + 0.527
    coil(g, brass, [U, Y, 0], [1.728 + k * 0.153, Y, 0], 0.14, 0.021)
    rodX(g, dark, 2.287 + k * 0.071, Y, 0, 0.09, 1.145 - k * 0.145)
    box(g, paint, 2.858, (h + Y + 0.147) / 2, 0, 0.338, Y + 0.147 - h, 0.434)
    return {
      move(t) {
        drum.rotation.z = t * v
        wheels.forEach(o => (o.rotation.z = (-t * v * r) / a))
      },
      labels: [tag('载荷', g, x, H + 0.721, 0.283, -1), tag('指示弹簧', g, 1.586, Y, 0.113)],
      metric: '示意伸长 ' + round(k * 0.153, 3),
    }
  },
})
