import {
  T,
  TAU,
  xy,
  place,
  model,
  range,
  group,
  arm,
  post,
  bench,
  box,
  ring,
  pin,
  bore,
  plate,
  hole,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'
import { flow, pool } from '../lib/flow.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [489],
  cat: '船舶',
  facets: {
    motion: ['机械运动 → 流体', '旋转 → 旋转'],
    purpose: ['推进与操舵', '导向与支承'],
    scene: ['船舶'],
    also: ['水轮', '连杆'],
  },
  title: '平移桨板明轮',
  type: '偏心联动 → 桨板竖直',
  desc: '每根短曲柄的一端在主轮上，另一端接在偏心副轮上。两轮以相同角速度转动，桨板就能一直保持竖直。',
  detail:
    '两根中心轴的偏置向量，等于每根短曲柄的方向和长度。转动时四个端点组成平行四边形。比较普通明轮，观察桨板入水时的迎水方向。',
  english: {
    title: 'Feathering paddle wheel',
    summary:
      'Short cranks link the main wheel to an offset wheel. As the wheels turn at equal speed, the paddles stay vertical.',
    detail:
      'Each crank matches the length and direction of the offset between the wheel centers. These centers and the two crank pins form a parallelogram as the wheels turn. Compare how the paddles enter the water with those of an ordinary paddle wheel.',
  },
  controls: [range('桨板数', 4, 7, 1, 5, ' 片'), range('轮心偏置', 0.426, 0.738, 0.003, 0.603)],

  build(g, [n, e]) {
    const R = 1.783,
      h = -2.966,
      u = 0.658,
      Q = xy(0, 0, e, u)
    bench(g, h, 6.858, 4.494)
    pool(g, 0, -1.488, 0, 6.556, 3.219, 1.381)
    post(g, 0, 0, h, -1.511, 1.253)
    const main = group(g),
      follower = group(g, ...Q)
    ring(main, dark, 0, 0, -0.798, 0.307, bore, 0.334)
    const eccentric = new T.Shape()
    eccentric.absarc(...Q, e + 0.175, 0, TAU)
    hole(eccentric, 0, 0, 0.132)
    plate(g, dark, eccentric, 0, 0, 1.027, 0.276, 0.013)
    ring(follower, brass, 0, 0, 0.972, e + 0.341, e + 0.193, 0.169)
    const items = []
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n,
        P = xy(0, 0, R, a)
      const arm1 = arm(main, steel, R, -0.798, 0.165, 0.177, { bush: false, flat: true })
      arm1.rotation.z = a
      const d = e + 0.379
      const arm2 = arm(follower, iron, R - d, 0.971, 0.166, 0.129, {
        holes: [[R - d, 0, bore]],
        flat: true,
        bush: false,
      })
      place(arm2, xy(0, 0, d, a), a)
      const b = group(main, ...P)
      for (const s of [-1, 1]) box(b, orange, 0, s * 0.302, -0.025, 0.142, 0.354, 1.056)
      ring(b, dark, 0, 0, -0.037, 0.151, bore, 1.102, 0.007)
      place(connecting(b, brass, e, 0.678), [0, 0], u)
      pin(b, 0, 0, -0.93, 0.807)
      pin(b, ...Q, 0.542, 1.096)
      items.push({ b, a })
    }
    const stream = flow(
      g,
      [
        [-3.213, -1.547, 0.793],
        [3.221, -1.543, 0.795],
      ],
      { count: 17 }
    )
    return {
      move(t) {
        main.rotation.z = follower.rotation.z = t
        for (const { b } of items) b.rotation.z = -t
        stream(t * 2)
      },
      labels: [tag('竖直桨板', items[0].b, 0, 0.344, 0.512), tag('偏心轮', follower, -e - 0.226, 0, 1.096, -1)],
    }
  },
})
