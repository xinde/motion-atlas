import {
  PI,
  cos,
  round,
  deg,
  group,
  bench,
  post,
  pin,
  arm,
  bore,
  box,
  ring,
  steel,
  dark,
  brass,
  iron,
  orange,
  bright,
  model,
  range,
  tag,
} from '../lib/solid.js'
import { gear, annulus } from '../lib/gears.js'

export default model({
  refs: [120],
  cat: '夹持',
  facets: { motion: ['旋转 → 摆动'], purpose: ['夹紧', '增力'], scene: ['手动工具', '机床'], also: ['齿轮'] },
  title: '内外齿夹钳',
  type: '转动输入 → 双向夹紧',
  desc: '两只小齿轮同轴转动。一只驱动外齿，另一只驱动内齿，使两片钳口同时向内或向外摆动。',
  detail:
    '切到侧面比较两只小齿轮所处的平面。选用不同齿数，使两条传动路线的速比大小相等而方向相反。为看清啮合，模型保留了完整齿圈。',
  english: {
    title: 'Geared tongs',
    summary:
      'Two pinions on one shaft drive external and internal teeth, swinging both jaws inward or outward together.',
    detail:
      'Look from the side to compare the planes of the pinions. Their tooth counts give the two drive paths equal speed ratios in opposite directions. The complete gear rings make the mesh visible throughout the cycle.',
  },
  controls: [range('输入摆角', 27, 105, 1, 72, '°'), range('钳臂长度', 1.758, 2.687, 0.001, 2.318)],

  build(g, [a, L]) {
    const D = 1.436,
      h = -2.741,
      y = -0.178,
      n = 12,
      N = 48
    bench(g, h, 5.621, 4.31)
    post(g, 0, y, h, -1.726, 1.448)
    post(g, 0, y - D, h, -1.169, 0.788)
    const big = gear(g, 0, y, -0.69, N, (2 * D) / (N + n), steel)
    const outside = gear(g, 0, y - D, -0.69, n, (2 * D) / (N + n), orange)
    const rim = annulus(g, 0, y, 0.231, N, (2 * D) / (N - n), dark)
    const inside = gear(g, 0, y - D, 0.231, n, (2 * D) / (N - n), orange)
    ring(g, bright, 0, y - D, -0.204, 0.171, bore, 0.466)
    ring(big, steel, 0, 0, 0.906, 0.162, bore, 1.86)
    const bracket = arm(rim, iron, 2.026, 0.393, 0.303, 0.167, {
      holes: [[0, 0, 0.184]],
      bush: false,
      flat: true,
    })
    bracket.rotation.z = 0
    ring(rim, iron, 0, 0, 0.546, 0.27, 0.18, 0.261)
    box(rim, dark, 2.042, 0, 0.239, 0.157, 0.243, 0.236)
    const pair = [-1, 1].map((sign, i) => {
      const z = i ? 0.947 : 1.237
      const root = group(g, 0, y, z)
      arm(root, i ? iron : steel, L, 0, 0.249, 0.151, {
        bush: false,
        holes: [
          [0, 0, i ? 0.18 : bore],
          [L, 0, bore],
        ],
      })
      box(root, brass, L, 0.189 * sign, 0, 0.381, 0.477, 0.296)
      pin(root, L, 0, -0.094, 0.102)
      return root
    })
    return {
      move(t) {
        const f = (1 - cos(t)) * 0.5 * a * deg
        outside.rotation.z = inside.rotation.z = f
        big.rotation.z = PI / N - (f * n) / N
        rim.rotation.z = PI / N + (f * n) / N
        pair[0].rotation.z = PI / 2 + 0.786 - (f * n) / N
        pair[1].rotation.z = PI / 2 - 0.786 + (f * n) / N
      },
      labels: [tag('左钳臂', pair[0], L, 0, 0.145, -1), tag('同轴小轮', inside, 0, 0, 0.634, 1, 1)],
      metric: '单侧摆角 ' + round((a * n) / N) + '°',
    }
  },
})
