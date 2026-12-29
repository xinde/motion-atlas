import {
  PI,
  sin,
  cos,
  round,
  model,
  range,
  bench,
  post,
  pin,
  slotted,
  box,
  rodX,
  place,
  tag,
  coil,
  iron,
  dark,
  orange,
  steel,
  bright,
  brass,
} from '../lib/solid.js'
import { lobed, centerline } from '../lib/pitch.js'
import { gear } from '../lib/gears.js'

export default model({
  refs: [35],
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 旋转', '旋转 → 直线'],
    purpose: ['动力传递', '变速'],
    scene: ['工业传动', '自动化'],
  },
  title: '浮动小齿轮',
  type: '非圆轮旋转 → 滑移啮合',
  desc: '弹簧使小齿轮靠向非圆大轮。随着大轮半径改变，小齿轮轴沿槽左右移动。',
  detail:
    '小齿轮的轴线必须在轮廓法线上。这里从接触法线反求小齿轮中心的位置，再沿节曲线累计滚过的距离。减小扁率，浮动行程会缩短。',
  english: {
    title: 'Floating pinion',
    summary:
      'A spring holds the pinion against a noncircular gear. Its shaft slides in a slot as the gear radius varies.',
    detail:
      'The pinion center lies on the normal to the profile at contact. The model finds its position along that line and tracks the rolling distance along the pitch curve. Reduce the flattening of the large gear to shorten the pinion’s travel.',
  },
  controls: [range('轮廓扁率', 4, 18, 1, 14, '%'), range('小轮齿数', 12, 18, 1, 14, ' 齿')],

  build(g, [v, n]) {
    const e = v / 100,
      D = 1.748,
      N = 34,
      curve = centerline(u => (D * (1 - e * e)) / (1 + e * cos(2 * u)))
    const m = curve.L / N / PI,
      r = (m * n) / 2,
      x = -1.292,
      h = -2.34,
      K = x + D + r
    bench(g, h, 8.149, 3.24)
    post(g, x, 0, h, -1.117, 0.586)
    const big = lobed(g, x, 0, 0, curve, N, orange)
    const small = gear(g, K, 0, 0, n, m, steel, { add: 0.72, width: 0.19, window: 4 })
    const rail = slotted(g, iron, K - x + 0.66, 0.462, 0.212, 0.135, K - x - 0.468, K - x + 0.48, 0.13)
    place(rail, [x, 0])
    const spindle = pin(g, K, 0, -0.414, 0.892)
    box(g, dark, 3.738, h / 2, -0.421, 0.319, -h + 0.289, 0.566)
    rodX(g, bright, 3.218, 0, 0.754, 0.064, 1.138)
    const spring = coil(g, brass, [K, 0, 0.754], [3.781, 0, 0.754], 0.103, 0.014, 9)
    box(g, dark, 3.734, 0, 0.192, 0.267, 0.296, 1.294)
    return {
      move(t) {
        big.rotation.z = t
        let a = -t - 0.771,
          b = -t + 0.771
        for (let i = 0; i < 24; i++) {
          const u = (a + b) * 0.5,
            p = curve.at(u)
          if (p.x * sin(t) + p.y * cos(t) + r * sin(t + p.normal) > 0) b = u
          else a = u
        }
        const q = curve.at(a),
          X = x + q.x * cos(t) - q.y * sin(t) + r * cos(t + q.normal)
        small.rotation.z = t + q.normal + PI - PI / n + curve.length(a) / r
        small.position.x = spindle.position.x = X
        spring.join([X + 0.16, 0, 0.754], [3.557, 0, 0.754])
      },
      labels: [tag('长槽', rail, 1.286, 0, 0.078, -1), tag('浮动轴', spindle, 0, 0, 0.975)],
      metric: '轴向行程 ' + round(2 * D * e),
    }
  },
})
