import {
  PI,
  atan2,
  asin,
  xy,
  place,
  model,
  range,
  round,
  bench,
  post,
  arm,
  slotted,
  pin,
  bore,
  pulley,
  group,
  polygon,
  tag,
  orange,
  iron,
  brass,
} from '../lib/solid.js'

export default model({
  refs: [100],
  cat: '连杆',
  facets: { motion: ['旋转 → 摆动'], purpose: ['往复驱动', '行程调节'], scene: ['机床', '金属加工'] },
  title: '摆动导杆机构',
  type: '匀速旋转 → 快回摆动',
  desc: '滑块在导杆长槽中来回滑动，导杆在一个方向上摆得更快。',
  detail:
    '曲柄在去程和回程扫过的角度不同。把曲柄销到轮心的距离调大，导杆摆角变大，去程与回程的时间差也更明显。',
  english: {
    title: 'Slotted lever',
    summary:
      'A block slides along the slot as the lever rocks. The lever swings faster in one direction than the other.',
    detail:
      'The crank sweeps different angles on the outward and return strokes. Move the crankpin farther from the wheel center to increase both the lever’s swing and the difference in stroke times.',
    keywords: 'quick return|shaper',
  },
  controls: [range('曲柄半径', 0.51, 1.12, 0.01, 0.99), range('中心距', 1.72, 2.03, 0.01, 1.79)],
  legacy: 11,
  angle: 30,
  keywords: '急回 快回 牛头刨床',
  build(g, [r, d]) {
    const y = -2.02,
      h = y + d
    bench(g, -2.56, 4.963, 3.09)
    post(g, 0, h, -2.56, -0.991, 0.316)
    const w = pulley(g, 0, h, -0.145, 1.382, iron, 0.457)
    arm(w, iron, r, 0.357, 0.226, 0.155)
    pin(w, r, 0, 0.252, 1.069)
    post(g, 0, y, -2.56, 0.351, 0.924, 0.104, 0.269, 0.279)
    const lever = slotted(g, orange, 4.098, 0.773, 0.324, 0.205, d - r - 0.171, d + r + 0.171, 0.215, [
      [0, 0, bore],
      [4.098, 0, bore],
    ])
    place(lever, [0, y])
    pin(lever, 4.098, 0, -0.114, 0.137)
    const pad = group(g, 0, 0, 0.773)
    polygon(
      pad,
      brass,
      [
        [-0.183, -0.183],
        [0.183, -0.183],
        [0.183, 0.183],
        [-0.183, 0.183],
      ],
      0,
      0.237,
      [[0, 0, bore]],
      0.009
    )
    const a = asin(r / d)
    return {
      move(t) {
        w.rotation.z = t
        const b = xy(0, h, r, t),
          u = atan2(b[1] - y, b[0])
        lever.rotation.z = u
        place(pad, b, u)
      },
      labels: [tag('导杆', lever, 3.65, 0, 0.113), tag('滑块', pad, 0, 0, 0.22, -1)],
      metric: '行程速比 ' + round((PI + 2 * a) / (PI - 2 * a)),
    }
  },
})
