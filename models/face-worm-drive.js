import {
  PI,
  tag,
  range,
  model,
  round,
  group,
  bench,
  post,
  pin,
  bore,
  ring,
  rodY,
  steel,
  dark,
  orange,
  iron,
} from '../lib/solid.js'
import { scroll } from '../lib/helix.js'
import { gear } from '../lib/gears.js'

export default model({
  refs: [29],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['减速'], scene: ['仪器仪表', '工业传动'], also: ['螺旋'] },
  title: '端面螺旋蜗盘',
  type: '平面螺旋 → 逐齿转动',
  desc: '将蜗杆的螺纹展开在圆盘端面。平面螺旋转过一周，小齿轮刚好前进一齿。',
  detail:
    '切换到侧面观察螺纹的凸起。螺线转一圈时，接触处的径向位移为一个螺距，恰好等于小轮节圆上的齿距。改变齿数可以看到每次推进角度的差别。',
  english: {
    title: 'Face worm drive',
    summary:
      'A spiral on the disc face acts like a worm thread. Each full turn advances the pinion by one tooth.',
    detail:
      'Turn to the side to see the raised thread. In one revolution the contact point moves radially by one spiral pitch, equal to the tooth pitch on the pinion’s pitch circle. Vary the tooth count and compare the angle of each step.',
  },
  controls: [range('小轮齿数', 12, 22, 1, 16, ' 齿'), range('螺距', 0.375, 0.503, 0.002, 0.423)],

  build(g, [n, p]) {
    const X = 0.408 + p * 2,
      m = p / PI,
      r = (n * m) / 2,
      P = 0.408 + 3 * p,
      R = P + 0.231,
      h = -R - 0.296
    bench(g, h, 5.17, 5.084, 0, 0.593)
    post(g, 0, 0, h, -1.021, -0.074)
    const body = group(g)
    ring(body, iron, 0, 0, -1.185 * m - 0.169, R, bore, 0.331)
    scroll(body, orange, -1.2 * m, 0.408, P, p, 1.87 * m, 0.091 * p)
    ring(body, dark, 0, 0, -1.2 * m + 0.019, R - 0.051, R - 0.123, 0.068, 0.008)
    const ax = group(g, X, 0, r)
    ax.rotation.x = -PI / 2
    const w = gear(ax, 0, 0, 0, n, m, steel, { d: 0.278, window: 0, width: 0.199, add: 0.761 })
    pin(ax, 0, 0, h, 1.462)
    rodY(g, dark, X, (h - 0.429) / 2, r, 0.238, -h - 0.429)
    return {
      move(t) {
        body.rotation.z = t
        w.rotation.z = PI / 2 + PI / n + t / n
      },
      labels: [tag('螺旋导齿', body, -1.028, 0, 0.086, -1), tag('小齿轮', w, 0, 0, 0.209)],
      metric: '每圈前进 ' + round(360 / n, 1) + '°',
    }
  },
})
