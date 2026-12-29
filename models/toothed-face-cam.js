import {
  PI,
  TAU,
  sin,
  cos,
  sqrt,
  min,
  max,
  mod,
  range,
  pick,
  model,
  group,
  bench,
  pulley,
  ring,
  rodX,
  box,
  ball,
  pin,
  tag,
  steel,
  brass,
  orange,
  dark,
  bright,
  paint,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'
import { sweep } from '../lib/helix.js'
import { bearing } from '../lib/transmission.js'

export default model({
  refs: [136],
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动'], scene: ['自动化', '机床'] },
  title: '齿形端面凸轮',
  type: '连续旋转 → 短程振动',
  desc: '端面的斜坡轮流经过顶杆。轮廓变了，顶杆起落的快慢也跟着变。',
  detail:
    '选择缓升陡降，比较顶杆的推进行程和回程。切到波形轮廓，两个方向的速度变化就对称了。为了看清接触，省略原图顶住从动件的弹簧。',
  english: {
    title: 'Toothed face cam',
    summary:
      'A series of ramps on the rotating face lifts the follower. The profile sets the speed of its rise and fall.',
    detail:
      'Choose a gradual rise and steep drop to compare the working and return strokes. A wave profile gives symmetrical speed changes in both directions. The spring that holds the follower against the cam in the original drawing is omitted for clarity.',
  },
  controls: [
    range('轮廓齿数', 3, 12, 1, 7, ' 齿'),
    pick('曲线', ['缓升陡降', '正弦']),
    range('升程', 0.173, 0.471, 0.001, 0.366),
  ],

  build(g, [n, k, H]) {
    const h = -1.84,
      X = -1.153,
      R = 1.521,
      S = 1.222
    bench(g, h, 6.461, 3.758)
    const axis = lateral(g)
    pin(axis, 0, 0, -2.972, 0.209)
    bearing(g, -2.628, 0, h)
    const wheel = pulley(axis, 0, 0, X, R, orange, 0.256, 6)
    const z = u => {
      const a = mod(n * (PI / 2 - u), TAU) / TAU
      return H * (k ? 0.5 - 0.5 * cos(TAU * a) : min(a / 0.793, (1 - a) / 0.207))
    }
    sweep(
      wheel,
      steel,
      t => {
        const a = TAU * t
        return [
          [1.073, 0.124],
          [1.073, z(a) + 0.223],
          [1.412, z(a) + 0.223],
          [1.412, 0.124],
        ].map(([r, d]) => [r * cos(a), r * sin(a), d])
      },
      n * 46
    )
    const slider = group(g, 0, S, 0)
    ball(slider, brass, 0, 0, 0, 0.09)
    rodX(slider, bright, 1.774, 0, 0, 0.084, 3.399)
    const seat = group(g, 1.42, S, 0)
    ring(seat, dark, 0, 0, 0, 0.301, 0.101, 0.738).rotation.y = PI / 2
    box(g, paint, 1.42, (h + S) / 2 - 0.09, 0, 0.421, S - h - 0.18, 0.42)
    return {
      move(t) {
        wheel.rotation.z = t
        let x = 0
        for (let i = -14; i <= 14; i++) {
          const u = (0.09 * i) / 14
          x = max(x, z(PI / 2 - t + u / S) + sqrt(0.09 ** 2 - u * u))
        }
        slider.position.x = X + 0.237 + x
      },
      labels: [tag('端面', wheel, 1.214, 0, 0.311, -1), tag('从动杆', slider, 1.061, 0, 0.096)],
      metric: '每圈推动 ' + n + ' 次',
    }
  },
})
