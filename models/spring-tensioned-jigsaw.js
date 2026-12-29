import {
  PI,
  sqrt,
  xy,
  face,
  group,
  bench,
  pin,
  box,
  coil,
  tag,
  range,
  round,
  model,
  steel,
  brass,
  dark,
  iron,
  paint,
} from '../lib/solid.js'
import { connecting, crankDisk } from '../lib/linkage.js'
import { blade } from '../lib/assemblies/woodwork.js'

export default model({
  refs: [392],
  cat: '加工',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['切削与成形', '往复驱动', '张紧'],
    scene: ['木工', '机床'],
    also: ['连杆'],
  },
  title: '弹簧张紧曲线锯',
  type: '曲柄旋转 → 锯片上下往复',
  desc: '曲柄通过连杆拉动竖直锯片，顶部弹簧在整个行程中保持张力。',
  detail: '把曲柄转到下止点，弹簧伸得最长。工作台中部专门留了一条通槽，让锯片在上下行程中自由通过。',
  english: {
    title: 'Spring-tensioned jigsaw',
    summary:
      'A crank and connecting rod pull the vertical saw blade down. A spring above keeps it taut throughout the stroke.',
    detail:
      'Turn the crank to bottom dead center to see the spring at its greatest extension. A slot through the middle of the table lets the blade pass freely on both the upstroke and the downstroke.',
  },
  controls: [range('曲柄半径', 0.304, 0.623, 0.001, 0.503), range('连杆长度', 1.741, 2.245, 0.003, 1.948)],

  build(g, [r, L]) {
    const y = -2.12,
      h = -3.388,
      H = y + L + 3.832
    bench(g, h, 4.836, 3.347)
    const crank = crankDisk(g, [0, y], r, h, -0.411, 0.984)
    const rod = connecting(g, steel, L, 0.397)
    const moving = group(g)
    pin(moving, 0, 0, 0.271, 0.836)
    for (const s of [0, 2.432]) box(moving, iron, 0, s, 0.702, 0.512, 0.212, 0.215)
    const tooth = blade(moving, 2.409, 0.142, 0.713)
    tooth.rotation.z = PI / 2
    tooth.position.x = 0.054
    for (const i of [-1, 1]) {
      box(g, dark, i * 1.263, 0.95, 0.314, 2.068, 0.166, 1.817)
      box(g, iron, i * 1.771, -1.219, 0.137, 0.249, 4.333, 0.647)
    }
    box(g, paint, -1.644, (H + h) / 2, -0.571, 0.268, H - h, 0.427)
    box(g, iron, -0.776, H, 0.003, 2.064, 0.236, 1.642)
    const spring = coil(g, brass, [0, H - 1, 0.711], [0, H - 0.134, 0.711], 0.113, 0.018, 12)
    return {
      move(t) {
        const P = xy(0, y, r, t),
          Y = P[1] + sqrt(L * L - P[0] ** 2)
        crank.rotation.z = t
        face(rod, P, [0, Y])
        moving.position.y = Y
        spring.join([0, Y + 2.584, 0.711], [0, H - 0.181, 0.711])
      },
      labels: [tag('张紧簧', g, 0, H - 0.481, 0.75, -1), tag('锯片', moving, 0, 1.504, 0.788)],
      metric: '锯程 ' + round(2 * r),
    }
  },
})
