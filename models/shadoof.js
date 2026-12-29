import {
  sin,
  xy,
  place,
  round,
  model,
  range,
  arm,
  post,
  bench,
  box,
  strut,
  pin,
  bore,
  tag,
  brass,
  dark,
  iron,
} from '../lib/solid.js'
import { pool } from '../lib/flow.js'
import { pail } from '../lib/assemblies/well-bucket.js'

export default model({
  refs: [457],
  cat: '起重',
  facets: {
    motion: ['摆动 → 直线'],
    purpose: ['升降', '平衡与补偿'],
    scene: ['供水与灌溉', '农业机械'],
    also: ['连杆'],
  },
  title: '桔槔汲水',
  type: '长杆俯仰 → 平衡提水',
  desc: '支点两侧一长一短。水桶在长臂末端升降，短臂配重反向运动，为提升盛水的桶提供帮助。',
  detail: '把杆停在水平位置，比较同一摆角下桶与配重走过的距离。忽略杆重时，平衡所需的配重与短臂长度成反比。',
  english: {
    title: 'Shadoof',
    summary:
      'A bucket hangs from the long arm. As the short arm descends, its counterweight helps lift the full bucket.',
    detail:
      'Pause with the beam level and compare the distances the bucket and counterweight travel through the same angle. Ignoring the beam’s own weight, the balancing weight varies inversely with the length of the short arm.',
    keywords: 'well sweep|lever|water bucket|shaduf',
  },
  controls: [range('长臂长度', 2.572, 3.754, 0.003, 3.34), range('短臂长度', 0.862, 1.702, 0.003, 1.426)],
  keywords: '井水 杠杆 桔槔 吊桶',
  build(g, [L, l]) {
    const x = 1.136,
      y = 1.268,
      h = -3.111
    bench(g, h, 7.589, 3.302)
    pool(g, x - L + 0.238, h + 1.034, 0, 2.061, 2.036, 0.939)
    post(g, x, y, h, -0.572, 0.236)
    const lever = arm(g, iron, L + l, 0, 0.211, 0.211, {
      holes: [
        [0, 0, bore],
        [L, 0, bore],
      ],
      flat: true,
    })
    pin(lever, 0, 0, -0.137, 0.407)
    box(lever, dark, L + l, 0, 0, 0.704, 0.715, 0.668)
    box(lever, brass, L + l, 0, 0, 0.127, 0.734, 0.688)
    const { b } = pail(g, 0, 0.404, 0.281),
      line = strut(g, brass, [0, 1, 0], [0, 0, 0], 0.036)
    return {
      move(t) {
        const a = sin(t) * 0.472,
          P = xy(x, y, -L, a)
        place(lever, P, a)
        b.position.set(P[0], P[1] - 1.645, 0.281)
        line.join([P[0], P[1] - 0.105, 0.281], [P[0], b.position.y, 0.281])
      },
      labels: [tag('配重', lever, L + l, 0, 0.336), tag('长臂', lever, L * 0.369, 0, 0.126, -1)],
      metric: '力臂比 ' + round(L / l) + ' ∶ 1',
    }
  },
})
