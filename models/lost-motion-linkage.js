import {
  PI,
  sqrt,
  min,
  max,
  mod,
  round,
  xy,
  face,
  place,
  model,
  range,
  bench,
  slotted,
  tag,
  steel,
} from '../lib/solid.js'
import { crankDisk } from '../lib/linkage.js'
import { pad } from '../lib/assemblies/sliding-pad.js'

export default model({
  refs: [166],
  cat: '连杆',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 间歇'],
    purpose: ['行程调节', '往复驱动'],
    scene: ['金属加工', '自动化'],
    also: ['间歇'],
  },
  title: '空行程连杆',
  type: '连续旋转 → 两端停歇',
  desc: '长圆孔比曲柄销宽出一段。曲柄反转推力时，销先在孔里走空程，滑块要等到另一侧接触才移动。',
  detail:
    '把槽内余量调大，观察两端停留时间怎样增加。曲柄回转半径不变时，有效行程会相应缩短。假设滑块在失去驱动时由摩擦保持原位。',
  english: {
    title: 'Lost-motion linkage',
    summary:
      'The slot leaves room for the crankpin to move freely. The slider waits until the pin reaches the opposite end.',
    detail:
      'Increase the slot clearance to extend the dwell at each end. For a fixed crank radius, the useful stroke gets shorter as the clearance grows. The model assumes that friction holds the slider still while the pin is out of contact.',
    keywords: 'clearance|brick press|backlash',
  },
  controls: [range('曲柄半径', 0.651, 1.19, 0.001, 0.936), range('槽内余量', 0.075, 0.993, 0.003, 0.624)],
  keywords: '间隙 砖机 空走 失动',
  build(g, [r, s]) {
    const h = -1.846,
      A = [-2.086, 0],
      L = 3.912
    bench(g, h, 8.243, 3.186)
    const wheel = crankDisk(g, A, r, h, -0.173, 0.994)
    const rod = slotted(g, steel, L + s, 0.569, 0.216, 0.19, L, L + s, 0.122)
    const slide = pad(g, h, A[0] + L + s / 2, 3.48)
    return {
      move(t) {
        wheel.rotation.z = t
        const p = xy(...A, r, t)
        const x =
          mod(t) <= PI
            ? min(A[0] + r + L, p[0] + sqrt((L + s) ** 2 - p[1] ** 2))
            : max(A[0] - r + L + s, p[0] + sqrt(L ** 2 - p[1] ** 2))
        place(slide, [x, 0])
        face(rod, [x, 0], p)
      },
      labels: [tag('空程槽', rod, L + s * 0.5, 0, 0.123, -1), tag('滑块', slide, 0, 0, 1.282)],
      metric: '有效行程 ' + round(2 * r - s, 3),
    }
  },
})
