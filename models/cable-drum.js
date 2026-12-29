import {
  T,
  PI,
  TAU,
  cos,
  sin,
  model,
  range,
  pick,
  round,
  bench,
  post,
  pulley,
  ring,
  disc,
  box,
  group,
  tag,
  dark,
  bright,
  iron,
  brass,
  orange,
  rope,
} from '../lib/solid.js'
import { cord } from '../lib/bands.js'
import { gearbox } from '../lib/bevel.js'

export default model({
  refs: [124, 134],
  cat: '带传动',
  facets: {
    motion: ['直线 → 旋转', '旋转 → 直线'],
    purpose: ['动力传递', '换向'],
    scene: ['手动工具', '起重搬运', '木工'],
  },
  title: '绕绳卷筒',
  type: '绳索平移 ⇄ 轴转动',
  desc: '绳索在卷筒上绕一周。可以拉弓让钻轴正反转，也可以转动卷筒牵引绳索。',
  detail:
    '图 124 为弓钻，图 134 将输入和输出互换。侧面可以看到绳子进出卷筒时分处两个高度，避免绳股在交会处摩擦。按不打滑条件，绕绳长度除以有效半径就是转角。',
  english: {
    title: 'Cable drum',
    summary:
      'A cord wraps once around a drum. Pull the bow to spin the drill back and forth or turn the drum to pull the cord.',
    detail:
      'Fig. 124 shows a bow drill. Fig. 134 swaps the input and output. Look from the side to see the cord enter and leave at different heights so the strands clear one another. With no slip, cord travel divided by effective radius gives the angle in radians.',
    aliases: { 124: 'Bow drill', 134: 'Cable drum' },
  },
  controls: [
    pick('输入', ['移动弓架', '转动卷筒']),
    range('鼓轮半径', 0.263, 0.787, 0.001, 0.469),
    range('半行程', 0.67, 1.751, 0.001, 1.203),
  ],
  aliases: { 124: '弓钻', 134: '绕绳卷筒' },
  presets: { 134: [1, 0.746, 1.279] },
  build(g, [k, r, s]) {
    const h = -2.427,
      R = r + 0.043
    bench(g, h, 7.025, 3.469)
    const axis = k ? group(g) : gearbox(g)
    if (k) post(g, 0, 0, h, -1.109, 0.543)
    else {
      box(g, dark, -2.677, 0.149, -0.516, 0.328, 5.151, 0.236)
      box(g, iron, -1.327, 2.619, -0.269, 3.036, 0.249, 0.753)
      ring(axis, dark, 0, 0, 2.322, 0.298, 0.121, 0.394)
    }
    const drum = pulley(axis, 0, 0, 0, r, orange, 0.704, 0)
    if (!k) {
      disc(drum, bright, 0, 0, 0, 0.109, 4.364)
      disc(drum, dark, 0, 0, -1.784, 0.193, 0.346)
      const tip = new T.Mesh(new T.ConeGeometry(0.189, 0.414, 26), iron)
      tip.rotation.x = -PI / 2
      tip.position.z = -2.149
      drum.add(tip)
    }
    const carrier = group(axis),
      c = cord(axis, rope, 0.036, 172)
    const a = 3.082
    if (!k) {
      const bow = cord(carrier, dark, 0.089, 92)
      bow.setPath(f => [a * (2 * f - 1), -R - 1.55 * sin(PI * f) ** 0.67, 0.259 * (2 * f - 1)])
    } else {
      for (const i of [-1, 1]) box(carrier, brass, a * i, -R, i * 0.259, 0.227, 0.277, 0.267)
    }
    return {
      move(t) {
        const u = s * sin(t)
        carrier.position.x = u
        drum.rotation.z = u / R
        c.setPath(f =>
          f < 0.25
            ? [(-a + u + 0.128) * (1 - 4 * f), -R, -0.259]
            : f > 0.75
              ? [(a + u - 0.128) * (4 * f - 3), -R, 0.259]
              : [R * sin(TAU * (2 * f - 0.5)), -R * cos(TAU * (2 * f - 0.5)), (2 * f - 1) * 0.518]
        )
      },
      labels: [tag('卷筒', drum, 0, 0, 0.457, -1), tag(k ? '绳端' : '弓架', carrier, a, -R, 0.259)],
      metric: '单程转动 ' + round((2 * s) / (R * TAU)) + ' 圈',
    }
  },
})
