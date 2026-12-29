import {
  PI,
  sin,
  xy,
  place,
  bench,
  post,
  arm,
  box,
  tag,
  model,
  range,
  round,
  orange,
  steel,
  dark,
} from '../lib/solid.js'

export default model({
  refs: [363],
  cat: '连杆',
  facets: { motion: ['摆动 → 摆动'], purpose: ['平衡与补偿', '换向'], scene: ['日用器具', '教学演示'] },
  title: '跷跷板',
  type: '一端升高 → 另一端降低',
  desc: '最简单的双臂杠杆。改变支点的位置，两侧移动的距离就不一样。',
  detail:
    '梁上各点绕同一条轴摆动。离支点越远，扫过的弧长越大。这里按规定的摆角运动，忽略乘坐者质量和重力平衡。',
  english: {
    title: 'Seesaw',
    summary:
      'A seesaw is a two-armed lever. Move the pivot to change the distance each end travels during the same swing.',
    detail:
      'Every point on the beam turns through the same angle about one axis. Points farther from the pivot sweep longer arcs. The model sets the swing angle and omits rider mass and the balance of gravitational forces.',
  },
  controls: [range('支点位置', 32, 68, 1, 50, '%'), range('最大摆角', 6, 26, 1, 18, '°')],

  build(g, [v, a]) {
    const L = 6.331,
      x = (L * v) / 100,
      H = -2.328
    bench(g, H, 7.895)
    post(g, 0, 0, H, -0.558, 0.587, 0.14, 0.487, 0.494)
    const frame = arm(g, steel, L, 0.178, 0.24, 0.371, { holes: [[x, 0, 0.159]], flat: true, bush: false })
    for (const i of [0, 1]) {
      const X = i * L + (i ? -0.427 : 0.427)
      box(frame, orange, X, 0.277, 0, 1.102, 0.201, 0.897)
      box(frame, dark, i * L, 0.582, 0, 0.15, 0.672, 0.849)
    }
    return {
      move(t) {
        const u = ((a * PI) / 180) * sin(t)
        place(frame, xy(0, 0, -x, u), u)
      },
      labels: [tag('支点', g, 0, 0, 0.657, -1, 1), tag('杠杆', frame, L - 0.926, 0.115, 0.197)],
      metric: '力臂比 ' + round(v / (100 - v), 3),
    }
  },
})
