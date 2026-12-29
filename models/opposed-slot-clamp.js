import {
  PI,
  deg,
  sin,
  cos,
  tan,
  place,
  pin,
  group,
  box,
  rodY,
  bench,
  slotted,
  ring,
  tag,
  model,
  range,
  round,
  iron,
  orange,
  steel,
  brass,
  bright,
  dark,
} from '../lib/solid.js'

export default model({
  refs: [252],
  cat: '连杆',
  facets: {
    motion: ['直线 → 直线'],
    purpose: ['夹紧', '导向与支承'],
    scene: ['机床', '自动化'],
    also: ['夹持'],
  },
  title: '对称斜槽夹持',
  type: '竖直输入 → 同步开合',
  desc: '升降一对斜槽，两只滚子就会沿着水平导槽相向或背向滑动。',
  detail:
    '两条槽斜率的绝对值相等，因此左右滚子走过的距离也相等。增大槽的倾角，同样的竖直输入会带来更大的横向位移。',
  english: {
    title: 'Opposed slot clamp',
    summary:
      'Raise or lower a pair of inclined slots to move two rollers toward or away from each other in a horizontal guide.',
    detail:
      'The slopes are equal in magnitude and opposite in direction, so both rollers travel equal distances. Increase the slot angle to get more horizontal travel from the same vertical input.',
  },
  controls: [range('槽与竖直夹角', 19, 43, 1, 29, '°'), range('半行程', 0.395, 0.902, 0.003, 0.698)],

  build(g, [angle, h]) {
    const a = angle * deg,
      L = 1.121 / cos(a),
      X = 1.398,
      Y = -0.245
    bench(g, -2.887, 6.749)
    const yoke = group(g)
    const rail = slotted(g, dark, 5.662, 0.487, 0.257, 0.219, 0.322, 5.338, 0.151, [])
    place(rail, [-2.831, Y])
    const slides = [-1, 1].map(i => {
      const p = slotted(yoke, orange, 2 * L, 0, 0.207, 0.208, 0.105, 2 * L - 0.105, 0.136, [])
      place(p, [i * (X + L * sin(a)), Y - L * cos(a)], PI / 2 + i * a)
      box(g, iron, i * 2.831, -1.618, 0.487, 0.247, 2.513, 0.219)
      const q = group(g)
      pin(q, 0, 0, -0.186, 0.723, 0.119)
      ring(q, brass, 0, 0, 0.487, 0.143, 0.126, 0.283, 0.005)
      return q
    })
    box(yoke, steel, 0, Y + 1.288, 0, (X - L * sin(a)) * 2 + 0.256, 0.245, 0.25)
    rodY(yoke, bright, 0, Y + 1.911, 0, 0.111, 1.275)
    box(g, dark, 0, -1.416, -0.798, 0.232, 2.936, 0.288)
    return {
      move(t) {
        yoke.position.y = h * sin(t)
        slides.forEach((q, i) => place(q, [(2 * i - 1) * (X + yoke.position.y * tan(a)), Y]))
      },
      labels: [tag('升降架', yoke, 0, Y + 1.442, 0.156, -1), tag('滚子', slides[1], 0, 0, 0.784, 1, 1)],
      metric: '开度变化 ' + round(4 * h * tan(a)),
    }
  },
})
