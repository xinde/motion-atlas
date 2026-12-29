import {
  PI,
  sin,
  tan,
  tag,
  range,
  model,
  round,
  group,
  bench,
  post,
  pin,
  box,
  ring,
  dark,
  orange,
  iron,
} from '../lib/solid.js'
import { gear } from '../lib/gears.js'

export default model({
  refs: [42],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力传递', '换向'], scene: ['工业传动', '机床'] },
  title: '交错轴斜齿轮',
  type: '交错轴 → 旋转传动',
  desc: '两根轴在空间中错开，螺旋齿线倾斜，啮合处的齿面沿彼此滑动。',
  detail:
    '沿着一只轮的轴向看另一只轮的倾角。两个螺旋角共同决定轴线交叉角。本例采用相同的螺旋角，并按节圆尺度示意速比。',
  english: {
    title: 'Crossed helical gears',
    summary:
      'The shafts pass each other at an angle. Their helical teeth slide against each other as they mesh.',
    detail:
      'Look along one shaft to see the inclination of the other. Together, the two helix angles set the angle between the shafts. The example uses equal helix angles and shows the speed ratio at the pitch circles.',
  },
  controls: [range('交错角', 12, 42, 1, 29, '°'), range('输出轮齿数', 18, 28, 2, 22, ' 齿')],

  build(g, [degrees, N]) {
    const n = 18,
      m = 0.128,
      r = (m * n) / 2,
      R = (m * N) / 2,
      A = (degrees * PI) / 180,
      d = 0.783,
      h = -R - 0.624
    bench(g, h, 7.226, 4.24)
    post(g, -R, 0, h, -1.23, 0.514)
    const a = gear(g, -R, 0, 0, n, m, orange, { d, add: 0.69, helix: (d * tan(A / 2)) / r, width: 0.185 })
    const frame = group(g, r, 0, 0)
    frame.rotation.x = -A
    pin(frame, 0, 0, -1.581, 0.634)
    ring(frame, dark, 0, 0, -1.177, 0.372, 0.118, 0.412)
    const b = gear(frame, 0, 0, 0, N, m, iron, { d, add: 0.69, helix: (d * tan(A / 2)) / R, width: 0.185 })
    box(g, dark, r, (h - 1.314 * sin(A)) / 2, -1.484, 0.462, -h - 1.314 * sin(A), 0.327)
    box(g, iron, r, -1.228 * sin(A), -1.31, 0.384, 0.244, 0.566)
    return {
      move(t) {
        a.rotation.z = t
        b.rotation.z = PI + PI / N - (t * n) / N
      },
      labels: [tag('输入轮', a, 0, 0, 0.584, -1), tag('倾斜轴', b, 0, 0, 0.717)],
      metric: '螺旋角 ' + round(degrees / 2) + '°',
    }
  },
})
