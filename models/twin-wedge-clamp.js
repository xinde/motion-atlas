import {
  cos,
  place,
  range,
  model,
  round,
  group,
  box,
  polygon,
  bolt,
  bench,
  tag,
  orange,
  dark,
  iron,
  brass,
} from '../lib/solid.js'
import { timber } from '../lib/assemblies/woodwork.js'

export default model({
  refs: [381],
  cat: '夹持',
  facets: { motion: ['直线 → 直线'], purpose: ['夹紧', '增力'], scene: ['木工', '手动工具'] },
  title: '双楔木工夹',
  type: '沿槽推进 → 两侧夹紧',
  desc: '把两片楔块沿斜面推入，平行内侧面便会同时靠近木板。',
  detail:
    '斜面把长距离的纵向进给变成短距离横向夹紧。斜率越小，单位行程内的开口变化越小。模型展示理想刚体约束，不估算摩擦与自锁。',
  english: {
    title: 'Twin wedge clamp',
    summary:
      'Push the wedges along their sloping guides. Both inner faces move toward the board and stay parallel.',
    detail:
      'The slopes convert a long forward stroke into a short sideways squeeze. A shallower slope gives less change in opening for the same stroke. The model uses rigid geometry and omits friction and self-locking.',
  },
  controls: [range('楔面斜率', 0.14, 0.328, 0.002, 0.244), range('板宽', 0.674, 1.536, 0.002, 1.12)],

  build(g, [s, w]) {
    const b = -2.812
    bench(g, b, 6.741, 3.427)
    box(g, dark, 0, -0.073, -0.673, 6.175, 5.465, 0.323)
    box(g, timber, 0, 0, -0.116, w, 5.317, 0.718, 0.026)
    const rows = [-1, 1].map(i => {
      const p = group(g)
      p.scale.x = i
      const d = w / 2 + 0.472
      polygon(
        p,
        iron,
        [
          [d, -1.655],
          [2.744, -1.655],
          [2.744, 2.124],
          [d + 3.779 * s, 2.124],
        ],
        0,
        0.987,
        [],
        0.01
      )
      for (const y of [-1.138, 1.583]) bolt(p, 2.467, y, 0.508)
      const slide = group(p)
      polygon(
        slide,
        orange,
        [
          [0, 0],
          [0.403, 0],
          [0.403 + 1.676 * s, 1.676],
          [0, 1.676],
        ],
        0,
        0.775,
        [],
        0.011
      )
      box(slide, brass, 0.286, 1.802, 0, 0.531, 0.267, 0.826)
      return slide
    })
    return {
      move(t) {
        const f = 0.794 * (1 + cos(t))
        rows.forEach(o => place(o, [w / 2 + 0.026 + f * s, -1.651 + f]))
      },
      labels: [tag('楔块', rows[0], 0.211, 1.403, 0.412, -1), tag('斜面', g, 1.928, 0.187, 0.501)],
      metric: '开口变化 ' + round(3.176 * s),
    }
  },
})
