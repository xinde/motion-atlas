import {
  sin,
  cos,
  sqrt,
  model,
  range,
  group,
  arm,
  post,
  bench,
  box,
  ball,
  strut,
  disc,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { bearing } from '../lib/transmission.js'
import { lateral } from '../lib/bevel.js'
import { rail } from '../lib/linkage.js'

export default model({
  refs: [417],
  cat: '空间运动',
  facets: {
    motion: ['旋转 → 直线', '空间复合运动'],
    purpose: ['往复驱动'],
    scene: ['泵与压缩机', '发动机'],
    also: ['连杆'],
  },
  title: '弯轴球铰滑块',
  type: '空间旋转 → 水平往复',
  desc: '上端球铰沿着空间圆周转动，下端球铰只能沿底座平移，两端之间始终保持固定距离。',
  detail:
    '从俯视图观察斜杆的前后摆动。两只球铰允许杆件在不同平面中改变方向，横向行程由杆长和上下两轴之间的垂直距离共同决定。',
  english: {
    title: 'Bent shaft slider',
    summary:
      'The upper ball joint follows a circle while the lower joint slides along the base. A rigid rod links them.',
    detail:
      'From above, watch the inclined rod swing forward and back. The ball joints let it change direction in more than one plane. Rod length and the vertical separation of the two axes together determine the horizontal stroke.',
  },
  controls: [range('偏置半径', 0.349, 0.858, 0.001, 0.721), range('空间杆长', 3.811, 4.933, 0.003, 4.489)],

  build(g, [r, L]) {
    const h = -2.419,
      x = 1.25,
      Y = 1.069,
      H = -1.406,
      z = 0.677
    bench(g, h, 8.525, 4.482)
    const G = lateral(g),
      input = group(G, 0, Y, x)
    post(g, x + 0.966, Y, h, -0.751, -0.345)
    bearing(g, x + 1.092, Y, h)
    disc(input, bright, 0, 0, 1.449, 0.103, 2.489)
    strut(input, orange, [0, 0, 0.416], [0, r, -0.274], 0.149)
    ball(input, brass, 0, r, -0.274, 0.224)
    const hand = arm(input, iron, 0.823, 2.625, 0.137, 0.211, { holes: [], flat: true })
    disc(hand, orange, 0.823, 0, 0.246, 0.096, 0.423)
    const slide = group(g, 0, H, z)
    ball(slide, brass, 0, 0, 0, 0.224)
    box(slide, dark, 0, -0.312, 0, 0.915, 0.354, 0.818)
    rail(g, h + 0.211, -1.876, 4.328, z)
    box(g, paint, -1.876, h + 0.106, z, 4.328, 0.216, 0.901)
    const link = strut(g, steel, [0, 0, 0], [1, 1, 0], 0.103)
    return {
      move(t) {
        input.rotation.z = t
        const P = [x - 0.274, Y + r * cos(t), r * sin(t)]
        const X = P[0] - sqrt(L * L - (P[1] - H) ** 2 - (P[2] - z) ** 2),
          Q = [X, H, z]
        slide.position.x = X
        const adjust = (p, q) => p.map((v, i) => v + ((q[i] - v) * 0.229) / L)
        link.join(adjust(P, Q), adjust(Q, P))
      },
      labels: [tag('弯轴', input, 0, r, -0.274), tag('球铰', slide, 0, 0, 0.21, -1)],
    }
  },
})
