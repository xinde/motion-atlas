import {
  PI,
  TAU,
  sin,
  asin,
  round,
  model,
  range,
  group,
  bench,
  post,
  ring,
  box,
  tag,
  iron,
  orange,
  steel,
  brass,
  dark,
  bore,
} from '../lib/solid.js'
import { gear, rack } from '../lib/gears.js'

export default model({
  refs: [123],
  cat: '齿轮',
  facets: { motion: ['直线 → 旋转'], purpose: ['单向传动', '动力传递'], scene: ['工业传动', '发动机'] },
  title: '双扇齿换向轮系',
  type: '齿条往复 → 连续旋转',
  desc: '两侧各有一只半周齿轮，它们先后接过上下运动的齿条。后方的中间齿轮始终朝同一方向旋转。',
  detail:
    '转到背面，能看到两只侧齿轮都与中心轮啮合。前面两段扇齿交替工作，把齿条两种方向的运动传给同一输出。模型按理想换向时序运动，省略端部引导挡块。',
  english: {
    title: 'Reversing gear sectors',
    summary:
      'Two half gears alternately engage a rising and falling rack. The central gear behind them keeps turning one way.',
    detail:
      'From behind, notice that both side gears mesh with the center gear. The front sectors take turns transmitting the two rack strokes to a common output. The model assumes ideal timing at reversal and omits the end guides.',
  },
  controls: [range('半轮齿数', 7, 12, 1, 9, ' 齿'), range('节圆半径', 0.913, 1.139, 0.001, 1.016)],

  build(g, [s, R]) {
    const n = s * 2,
      m = (R * 2) / n,
      X = R + 1.23 * m + 0.211,
      D = (X * 2) / 32,
      h = -1.514 * PI * R
    bench(g, h, 6.141, 3.323)
    const center = gear(g, 0, 0, -0.466, 12, D, iron)
    post(g, 0, 0, h, -1.213, -0.153)
    const carriers = group(g)
    const set = [-1, 1].map(i => {
      post(g, i * X, 0, h, -1.214, 0.743)
      const b = gear(g, i * X, 0, -0.466, 20, D, steel)
      ring(b, dark, 0, 0, 0.462, 0.185, bore, 0.564)
      const a = gear(g, i * X, 0, 0.417, n, m, orange, {
        cut: j => Math.min(j, n - j) < n / 4 - 2.02,
        window: 0,
      })
      const q = rack(carriers, i * (X - R), 0, 0.417, n, m, iron, 0.336, 0.183)
      q.rotation.z = (-i * PI) / 2
      return { a, b }
    })
    box(carriers, brass, 0, 0, 0.417, 0.128, TAU * R, 0.238)
    return {
      move(t) {
        carriers.position.y = R * asin(sin(t))
        center.rotation.z = PI / 12 - (t * 20) / 12
        for (const { a, b } of set) a.rotation.z = b.rotation.z = t
      },
      labels: [tag('扇齿', set[0].a, 0, 0, 0.341, -1), tag('双齿条', carriers, 0.238, 1.731, 0.612)],
      metric: '往复行程 ' + round(PI * R),
    }
  },
})
