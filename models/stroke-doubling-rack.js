import {
  PI,
  sin,
  round,
  range,
  model,
  group,
  bench,
  pin,
  guide,
  box,
  disc,
  bolt,
  tag,
  orange,
  brass,
  iron,
  steel,
  dark,
  paint,
} from '../lib/solid.js'
import { gear, rack } from '../lib/gears.js'

export default model({
  refs: [118],
  cat: '齿轮',
  facets: { motion: ['直线 → 直线'], purpose: ['行程调节', '动力传递'], scene: ['自动化', '起重搬运'] },
  title: '齿条倍程机构',
  type: '直线推动 → 双倍行程',
  desc: '小齿轮沿固定齿条滚动，同时推着上方的活动齿条。轮心移动一段，上齿条就移动两段。',
  detail:
    '观察齿轮上下两个接触点。底部接触点相对机架静止，顶部接触点的速度是轮心速度的两倍。改变齿数不会改变倍程关系。',
  english: {
    title: 'Stroke-doubling rack',
    summary:
      'A pinion rolls on a fixed rack and pushes a rack above it. The upper rack travels twice as far as the axle.',
    detail:
      'Watch the two contact points. The bottom point is momentarily at rest relative to the frame. The top point moves at twice the speed of the gear center. Changing the tooth count leaves this doubling effect intact.',
  },
  controls: [range('输入半程', 0.39, 1.34, 0.01, 1.03), range('齿轮齿数', 12, 20, 2, 16, ' 齿')],

  build(g, [s, n]) {
    const m = 0.127,
      r = (n * m) / 2,
      h = -r - 0.829
    bench(g, h, 7.483, 3.126)
    rack(g, 0, -r, 0, 16, m, iron)
    const upper = rack(g, 0, r, 0, 16, m, steel)
    upper.rotation.z = PI
    box(g, dark, 0, h + 0.227, 0, 6.374, 0.448, 0.528)
    box(upper, dark, 0, -0.414, 0, 6.375, 0.104, 0.49)
    const pinion = gear(g, 0, 0, 0, n, m, orange),
      carrier = group(g)
    const H = r + 0.623
    box(g, paint, 0, (H + h) / 2, -0.922, 0.566, H - h, 0.297)
    box(g, iron, 0, H, -0.503, 0.463, 0.251, 0.809)
    disc(g, brass, 0, H, 0.046, 0.15, 0.448)
    bolt(g, 0, H, 0.289, 0.081)
    box(carrier, steel, -1.673, 0, 0.491, 3.614, 0.248, 0.21)
    pin(carrier, 0, 0, -0.219, 0.386)
    disc(carrier, dark, 0, 0, 0.611, 0.141, 0.071)
    box(g, paint, -2.342, h / 2 - 0.167, 0.501, 0.319, -h - 0.333, 0.413)
    guide(g, -2.342, 0, 0.491, 0.414, 0.279, 0.24)
    return {
      move(t) {
        const a = s * sin(t)
        carrier.position.x = pinion.position.x = a
        pinion.rotation.z = -PI / 2 - a / r
        upper.position.x = 2 * a
      },
      labels: [tag('输出齿条', upper, -1.656, -0.284, 0.199), tag('输入杆', carrier, -1.33, 0, 0.612, -1, 1)],
      metric: '输入 ' + round(2 * s) + ' · 输出 ' + round(4 * s),
    }
  },
})
