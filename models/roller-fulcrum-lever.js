import { xy, dist, angle, place, bench, post, model, range, pulley, tag, steel, brass } from '../lib/solid.js'
import { crankDisk, connecting } from '../lib/linkage.js'

export default model({
  refs: [268],
  cat: '连杆',
  facets: { motion: ['旋转 → 摆动'], purpose: ['往复驱动', '行程调节'], scene: ['机床', '自动化'] },
  title: '滚轮支点摆杆',
  type: '曲柄转动 → 起伏与滑移',
  desc: '长杆一端跟着曲柄销转，另一端搭在固定滚轮上，沿支点同时滑动和摆动。',
  detail: '滚轮与直杆保持相切，不把接触点当作固定铰链。曲柄转过一周时，滚轮的转角取决于杆沿切线滑过的距离。',
  english: {
    title: 'Roller fulcrum lever',
    summary: 'One end of the bar follows the crankpin. The bar rocks and slides over a roller on a fixed axle.',
    detail:
      'The roller stays tangent to the straight bar as the contact point moves along it. Over one crank revolution, the distance the bar travels along this tangent determines how far the roller turns.',
  },
  controls: [range('曲柄长度', 0.471, 0.993, 0.003, 0.792), range('托轮半径', 0.269, 0.674, 0.005, 0.484)],

  build(g, [r, R]) {
    const h = -1.819,
      A = [1.787, 0],
      B = [-1.924, -0.232],
      L = 5.223
    bench(g, h, 8.956, 3.376, -0.342)
    const wheel = crankDisk(g, A, r, h, -0.572, 1.39)
    post(g, ...B, h, -0.872, 0.821)
    const roll = pulley(g, ...B, 0.49, R, brass, 0.39, 4)
    const stick = connecting(g, steel, L, 0.528, 0.171)
    return {
      move(t) {
        wheel.rotation.z = t
        const P = xy(...A, r, t),
          u = angle(P, B) - Math.asin((R + 0.178) / dist(P, B))
        place(stick, P, u)
        roll.rotation.z = dist(P, B) / R
      },
      labels: [tag('曲柄', wheel, r, 0, 0.651), tag('滚动支点', roll, 0, 0, 0.44, -1)],
    }
  },
})
