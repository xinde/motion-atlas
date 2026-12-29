import {
  xy,
  crossing,
  face,
  place,
  tag,
  range,
  model,
  bench,
  post,
  pin,
  arm,
  steel,
  iron,
  orange,
} from '../lib/solid.js'

export default model({
  refs: [],
  cat: '连杆',
  facets: { motion: ['旋转 → 摆动'], purpose: ['往复驱动'], scene: ['汽车', '日用器具', '自动化'] },
  title: '曲柄摇杆机构',
  type: '旋转运动 → 往复摆动',
  desc: '短曲柄做整周旋转，中间连杆牵动另一端的摇杆来回摆动。',
  detail: '机架与三根活动杆构成四杆机构。两个固定轴距保持不变，转到曲柄与连杆共线的位置，摇杆便来到摆动极限。',
  english: {
    title: 'Crank-rocker',
    summary:
      'The short crank turns through full circles while the connecting rod swings the rocker back and forth.',
    detail:
      'The frame and three moving links form a four-bar linkage. The two fixed pivots stay the same distance apart. Turn the crank until it lines up with the connecting rod to find each limit of the rocker’s swing.',
    keywords: 'four-bar linkage|windshield wiper|vibrating sieve|oscillating fan',
  },
  controls: [
    range('曲柄半径', 0.48, 1.23, 0.01, 1),
    range('摇杆长度', 2, 2.78, 0.01, 2.54),
    range('连杆长度', 3.21, 3.95, 0.01, 3.56),
  ],
  legacy: 6,
  angle: 108,
  use: '雨刮器、摆动筛和摇摆风扇',
  keywords: '四杆 连杆',
  build(g, [r, R, L]) {
    const A = [-1.77, -0.612],
      B = [1.77, -0.612]
    bench(g, -2.244, 7.526)
    for (const a of [A, B]) post(g, ...a, -2.244, -0.736, 0.152)
    const crank = place(arm(g, orange, r, 0, 0.23), A),
      lever = place(arm(g, iron, R, 0, 0.237), B)
    const link = arm(g, steel, L, 0.373, 0.225)
    pin(crank, r, 0, -0.124, 0.51)
    pin(lever, R, 0, -0.124, 0.51)
    return {
      move(t) {
        const P = xy(...A, r, t),
          Q = crossing(P, B, L, R)
        crank.rotation.z = t
        face(lever, B, Q)
        face(link, P, Q)
      },
      labels: [tag('曲柄', crank, r * 0.5, 0, 0.107, -1), tag('摇杆', lever, R * 0.51, 0, 0.107)],
      metric: '固定轴距 3.54',
    }
  },
})
