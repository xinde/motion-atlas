import {
  PI,
  TAU,
  cos,
  sin,
  mod,
  model,
  range,
  round,
  bench,
  post,
  pulley,
  rodY,
  tag,
  orange,
  iron,
  brass,
} from '../lib/solid.js'
import { tangent } from '../lib/bands.js'
import { turnwheel, line, winding, bow } from '../lib/assemblies/belt-routing.js'

export default model({
  refs: [4],
  cat: '带传动',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力传递', '换向'], scene: ['工业传动', '机床'] },
  title: '共面垂轴交叉带',
  type: '交叉绕带 → 垂轴旋转',
  desc: '上方的两段带交叉后绕过两侧导轮，在下方立轴上包绕一圈。',
  detail:
    '两个主轴的中心线延长后在同一平面内相交。侧视能看到交叉处的错层，以及下方小轮上的轴向错位。两条导向支路把带子引向立轴的切线。',
  english: {
    title: 'Crossed right-angle belt',
    summary:
      'The upper belt runs cross, pass around side guides and wrap once around the vertical shaft below.',
    detail:
      'The extended shaft axes intersect in a common plane. Use the side view to see the clearance at the crossing and the axial offset on the lower pulley. Both guides bring the belt onto the vertical shaft tangentially.',
  },
  controls: [range('上轮半径', 0.48, 0.94, 0.01, 0.7), range('下轮半径', 0.35, 0.58, 0.01, 0.45)],

  build(g, [a, b]) {
    const x = 2.236,
      h = -2.168,
      r = 0.367,
      y = -1.388,
      Y = 1.25,
      R = a + 0.057,
      B = b + 0.057,
      w = 0.232
    bench(g, h, 6.572, 3.683)
    post(g, 0, Y, h, -1.208, 0.367)
    const top = pulley(g, 0, Y, 0, a, orange, 0.53)
    const low = turnwheel(g, 0, y, 0, b, 'y')
    rodY(g, iron, 0, h + 0.231, 0, 0.152, 0.463)
    const wheels = [-1, 1].map(i => {
      post(g, x * i, y + (i * w) / 2 + r, h, -0.798, B + 0.239)
      return pulley(g, x * i, y + (i * w) / 2 + r, B, r - 0.057, brass, 0.349, 0)
    })
    const circles = [
      [-x, y - w / 2 + r, r],
      [x, y + w / 2 + r, r],
      [0, Y, -R],
    ]
    const A = tangent(circles[1], circles[2]),
      C = tangent(circles[2], circles[0])
    const a1 = A[2],
      a2 = C[2]
    const u = mod(a1 + PI),
      v = u - mod(a1 - a2)
    const run = (p, q, s) => f => {
      const b = line(p, q)(f)
      b[2] += 0.131 * s * sin(f * PI) ** 2
      return b
    }
    winding(g, [
      f => [B * sin(TAU * f), y - w / 2 + w * f, B * cos(TAU * f)],
      line([0, y + w / 2, B], [x, y + w / 2, B]),
      bow(x, y + w / 2 + r, r, -PI / 2, -PI / 2 + mod(a1 + PI / 2), B),
      run([...A[0], B], [...A[1], 0], 1),
      bow(0, Y, R, u, v),
      run([...C[0], 0], [...C[1], B], -1),
      bow(-x, y - w / 2 + r, r, a2, a2 + mod(-PI / 2 - a2), B),
      line([-x, y - w / 2, B], [0, y - w / 2, B]),
    ])
    return {
      move(t) {
        top.rotation.z = -t
        low.rotation.z = (t * R) / B
        wheels.forEach(v => (v.rotation.z = (t * R) / r))
      },
      labels: [tag('导轮', wheels[0], 0, 0, 0.29, -1), tag('立轴轮', low, 0, 0, 0.368)],
      metric: '输出转速比 ' + round(R / B, 3),
    }
  },
})
