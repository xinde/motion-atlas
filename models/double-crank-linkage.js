import {
  xy,
  crossing,
  place,
  face,
  pin,
  bench,
  post,
  tag,
  model,
  range,
  steel,
  orange,
  iron,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [231],
  cat: '连杆',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速', '动力传递'], scene: ['工业传动'] },
  title: '双曲柄拖杆机构',
  type: '整周输入 → 变速整周输出',
  desc: '两根曲柄都可以完整旋转，中间的拖杆在前后方向传递运动。',
  detail:
    '让最短的一杆作为机架，两侧长杆就能绕相邻的固定点整周转动。观察两端销轴，它们的转速会周期性地一快一慢。杆长范围受四杆闭合条件限制。',
  english: {
    title: 'Double-crank linkage',
    summary:
      'Both cranks can turn through full circles. The drag link between them transmits motion in either direction.',
    detail:
      'Fix the shortest link as the frame and the two longer cranks can revolve about their respective pivots. Follow the crankpins and compare how their speeds vary over a turn. The available link lengths keep the four-bar loop closed.',
    keywords: 'four-bar linkage|drag link',
  },
  controls: [range('固定轴距', 0.574, 1.017, 0.001, 0.88), range('拖杆长度', 1.423, 2.116, 0.003, 1.729)],
  keywords: '双曲柄 四杆机构',
  build(g, [d, L]) {
    const h = -2.548,
      A = [-d / 2, 0],
      B = [d / 2, 0],
      l = 1.757,
      r = 2.026
    bench(g, h, 5.847, 3.462)
    post(g, ...A, h, -0.952, -0.182, 0.104, 0.213, 0.242)
    post(g, ...B, h, 1.323, 1.597, 0.104, 0.213, 0.242)
    pin(g, ...B, 0.107, 1.205, 0.102, -1)
    const a = connecting(g, orange, l, -0.476),
      b = connecting(g, iron, r, 0.239),
      c = connecting(g, steel, L, 0.823)
    pin(a, l, 0, -0.113, 1.424)
    pin(b, r, 0, -0.116, 0.698)
    return {
      move(t) {
        const p = xy(...A, l, t),
          q = crossing(p, B, L, r)
        place(a, A, t)
        face(b, B, q)
        face(c, p, q)
      },
      labels: [tag('输入曲柄', a, 0.939, 0, 0.092, -1), tag('拖杆', c, 0.814, 0, 0.101)],
    }
  },
})
