import {
  sqrt,
  xy,
  face,
  place,
  group,
  bench,
  post,
  pin,
  arm,
  box,
  model,
  range,
  round,
  tag,
  steel,
  orange,
  dark,
  iron,
  paint,
} from '../lib/solid.js'
import { cylinder, piston } from '../lib/cylinder.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [346],
  cat: '活塞',
  facets: {
    motion: ['直线 → 旋转', '旋转 → 直线'],
    purpose: ['动力转换', '往复驱动'],
    scene: ['发动机'],
    also: ['连杆'],
  },
  title: '台式蒸汽机',
  type: '横头升降 ⇄ 双侧曲柄',
  desc: '气缸安装在台架上方，一对侧杆从横头两边绕过气缸，共同驱动下方曲轴。',
  detail:
    '转到俯视图，可以看清两个侧杆分别在气缸的前后通过。两端曲柄相位相同，横头的导向决定了活塞杆的直线路径。',
  english: {
    title: 'Table steam engine',
    summary:
      'A pair of side rods runs from the crosshead around the raised cylinder to the crankshaft underneath.',
    detail:
      'Look down from above to see one rod pass in front of the cylinder and the other behind it. The two end cranks turn in phase. Guides on the crosshead keep the piston rod moving in a straight line.',
  },
  controls: [range('曲柄半径', 0.432, 0.76, 0.004, 0.628), range('侧杆长度', 4.677, 5.677, 0.005, 5.002)],

  build(g, [r, L]) {
    const Y = -2.036,
      H = Y + L,
      C = H - 2.539,
      h = -3.259
    bench(g, h, 5.027, 4.258)
    post(g, 0, Y, h, -0.627, 1.301)
    pin(g, 0, Y, -1.292, -0.726, 0.104, -1)
    const housing = cylinder(g, 0, C, 0, 0.591, 2 * r)
    const ends = [-1, 1].map(i => {
      box(g, paint, i * 1.022, (h + C - r - 0.362) / 2, 0, 0.287, C - r - 0.362 - h, 0.551)
      box(g, dark, i * 1.021, (H + r + C) / 2, 0, 0.187, H + r - C + 0.826, 0.341)
      const crank = arm(g, orange, r, i * 1.123, 0.186, 0.181)
      pin(crank, r, 0, i === 1 ? -0.117 : -0.649, i === 1 ? 0.649 : 0.117)
      const rod = connecting(g, steel, L, i * 1.534)
      return { crank, rod }
    })
    box(g, dark, 0, C - r - 0.468, 0, 2.44, 0.223, 1.386)
    const head = piston(g, 0, H, 0, 0.591, H - C - 0.135)
    const cross = group(g)
    box(cross, iron, 0, 0, 0, 1.849, 0.24, 0.354)
    pin(cross, 0, 0, -1.712, 1.712)
    return {
      move(t) {
        const p = xy(0, Y, r, t),
          q = [0, p[1] + sqrt(L * L - p[0] ** 2)]
        head.position.y = C + q[1] - H
        place(cross, q)
        for (const { crank, rod } of ends) {
          place(crank, [0, Y], t)
          face(rod, p, q)
        }
      },
      labels: [tag('气缸', housing, 0.443, 0.143, 0.342, -1), tag('侧杆', ends[1].rod, L * 0.313, 0, 0.094)],
      metric: '行程 ' + round(2 * r),
    }
  },
})
