import {
  PI,
  cos,
  sin,
  face,
  place,
  model,
  range,
  group,
  post,
  pin,
  bench,
  slotted,
  box,
  rodY,
  tag,
  orange,
  steel,
  iron,
  dark,
  paint,
  bright,
  bore,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [339],
  cat: '连杆',
  facets: { motion: ['直线 → 直线'], purpose: ['换向', '导向与支承'], scene: ['发动机'] },
  title: '斯科特直线机构',
  type: '横向滑动 → 竖直运动',
  desc: '长杆的一端沿水平槽移动，中点由一根恰好半长的杆约束，另一端便沿竖直直线运动。',
  detail:
    '固定铰点、水平滑销和垂直滑销落在同一个直角三角形上。短杆是斜边的中线，长度等于斜边的一半。这组约束使两条轨迹严格垂直。',
  english: {
    title: 'Scott’s linkage',
    summary:
      'One end of a bar slides horizontally. A link half its length guides the midpoint so the other end moves vertically.',
    detail:
      'The fixed pivot and the two sliding pins form a right triangle. The short link joins the right-angle vertex to the midpoint of the hypotenuse and measures half its length. This geometry keeps the two paths exactly perpendicular.',
  },
  controls: [range('半杆长', 1.258, 1.962, 0.004, 1.61), range('角度范围', 14, 26, 1, 21, '°')],

  build(g, [r, a]) {
    const A = [1.547, 1.86],
      h = -3.441
    bench(g, h, 6.409, 3.626)
    post(g, ...A, h, -0.819, 0.13)
    const short = connecting(g, orange, r, 0)
    const long = connecting(g, steel, 2 * r, 0.379, 0.161, {
      holes: [
        [0, 0, bore],
        [r, 0, bore],
        [2 * r, 0, bore],
      ],
      flat: true,
    })
    pin(short, r, 0, -0.119, 0.497)
    const track = slotted(g, iron, 3.441, -0.364, 0.219, 0.183, 0.081, 3.388, 0.124, [])
    place(track, [-2.451, A[1]])
    box(g, paint, -2.459, (h + A[1]) / 2, -0.631, 0.326, A[1] - h, 0.465)
    const slider = pin(g, 0, 0, -0.511, 0.503)
    const post1 = group(g)
    pin(post1, 0, 0, 0.248, 0.795)
    box(post1, dark, 0, 0, 0.979, 0.271, 0.231, 0.327)
    rodY(post1, bright, 0, -0.751, 0.98, 0.104, 1.519)
    return {
      move(t) {
        const u = ((45 + a * sin(t)) * PI) / 180,
          p = [A[0] - 2 * r * cos(u), A[1]],
          q = [A[0], A[1] - 2 * r * sin(u)]
        face(long, p, q)
        place(short, A, PI + u)
        place(slider, p)
        place(post1, q)
      },
      labels: [tag('水平导槽', track, 1.237, 0, 0.128, -1), tag('输出杆', post1, 0, -0.821, 1.104)],
    }
  },
})
