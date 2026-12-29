import {
  PI,
  sin,
  hypot,
  xy,
  place,
  group,
  arm,
  pin,
  bench,
  post,
  box,
  orange,
  iron,
  brass,
  steel,
  model,
  range,
  round,
  tag,
} from '../lib/solid.js'
import { cord } from '../lib/bands.js'
import { load, sheave } from '../lib/hoist.js'

export default model({
  refs: [126],
  cat: '连杆',
  facets: { motion: ['直线 → 直线', '摆动 → 摆动'], purpose: ['换向', '行程调节'], scene: ['发动机', '机床'] },
  title: '直角杠杆',
  type: '竖向牵引 → 横向拉动',
  desc: '绕同一支点转动的两个杠杆臂互成直角。调节其中一臂的长度，比较两端的位移。',
  detail: '手拉一侧经定滑轮改变方向，右侧牵引绳随下臂摆动。两端扫过相同角度，但长臂经过的弧长更大。',
  english: {
    title: 'Bell crank',
    summary:
      'Two arms at right angles swing about one pivot. Change the length of one arm and compare the travel at each tip.',
    detail:
      'A fixed pulley redirects the pull on one side. The cord on the right follows the lower arm. Both arms sweep the same angle, but the tip of the longer arm traces a longer arc.',
  },
  controls: [range('输入臂', 1.17, 2.119, 0.001, 1.719), range('输出臂', 0.87, 1.593, 0.001, 1.346)],

  build(g, [a, b]) {
    const h = -2.538,
      r = 0.41,
      Y = 1.982
    bench(g, h, 7.081)
    const p = group(g)
    post(g, 0, 0, h, -0.859, 0.453)
    const u = arm(p, orange, a, 0),
      v = arm(p, steel, b, 0.239)
    u.rotation.z = PI
    v.rotation.z = -PI / 2
    pin(u, a, 0, 0.11, 0.732)
    pin(v, b, 0, 0.109, 0.531)
    post(g, -a - r, Y, h, -0.849, 0.912)
    const w = sheave(g, -a - r, Y, 0.61, r, iron)
    const c = cord(g, brass, 0.035, 128),
      e = cord(g, brass, 0.035, 28)
    const block = load(g, -a - 2 * r - 0.047, 0, 0.61, 0.504, 0.466)
    const handle = group(g)
    box(handle, orange, 0, 0, 0.61, 0.189, 0.547, 0.163)
    return {
      move(t) {
        const q = 0.476 * sin(t)
        p.rotation.z = q
        const P = xy(0, 0, a, q + PI),
          Q = xy(0, 0, b, q - PI / 2)
        const L = hypot(-a - r - P[0], Y - P[1])
        block.position.y = L - 1.995
        w.rotation.z = L / r
        c.wrap(
          [
            [-a - 2 * r - 0.047, block.position.y + 0.008, 0],
            [-a - r, Y, -r],
            [P[0], P[1] + 0.12, 0],
          ],
          0.61
        )
        place(handle, [Q[0] + 2.46, Q[1]])
        e.setPath(s => [Q[0] + 0.11 + s * 2.253, Q[1], 0.61])
      },
      labels: [tag('输入臂', u, 0.782, 0, 0.136, -1), tag('输出臂', v, 0.593, 0, 0.137, 1, 1)],
      metric: '臂长比 ' + round(b / a),
    }
  },
})
