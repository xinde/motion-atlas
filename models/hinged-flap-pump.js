import {
  PI,
  abs,
  mod,
  clamp,
  smooth,
  xy,
  deg,
  model,
  range,
  group,
  arm,
  box,
  ring,
  sector,
  pin,
  bore,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { drum, passages } from '../lib/assemblies/pump-drum.js'

export default model({
  refs: [455],
  cat: '水泵',
  facets: { motion: ['机械运动 → 流体', '旋转 → 摆动'], purpose: ['泵送'], scene: ['泵与压缩机'] },
  title: '铰接翻板回转泵',
  type: '回转 → 翻板开合',
  desc: '两片弧形翻板沿着外壳内壁推水。经过右下方的固定挡块前，翻板向内折起，让开挡块后再展开。',
  detail:
    '翻板的支点固定在转鼓上，叶尖沿圆弧缩回。改变挡块宽度，会改变两片翻板保持闭合的角度范围。动作示意忽略水压引起的冲击和延迟。',
  english: {
    title: 'Hinged flap pump',
    summary:
      'Two hinged flaps push water along the casing. Each folds inward to clear the fixed stop at the lower right.',
    detail:
      'Each flap pivots on the drum, so its tip retracts along an arc and opens again beyond the stop. A wider stop keeps each flap folded for more of the turn. The model omits impacts and delays caused by water pressure.',
  },
  controls: [range('挡块角宽', 17, 39, 1, 27, '°'), range('转鼓半径', 1.009, 1.297, 0.003, 1.156)],
  angle: 132,
  build(g, [a, D]) {
    const R = 2.034,
      L = R - 0.191 - D,
      u = -0.684
    drum(g, R)
    const p = group(g)
    ring(p, iron, 0, 0, -0.367, D + 0.149, bore, 0.168)
    ring(p, steel, 0, 0, -0.134, D - 0.098, bore, 0.301)
    ring(p, dark, 0, 0, 0.143, 0.224, bore, 0.39)
    sector(g, paint, 0, 0, 0.007, R - 0.006, D + 0.295, u - (a * deg) / 2, u + (a * deg) / 2, 0.615)
    const jets = passages(g, 4.648, 0.003, R)
    const blades = [0, PI].map(b => {
      const q = group(p, ...xy(0, 0, D, b), 0.218)
      pin(p, ...xy(0, 0, D, b), -0.316, 0.421)
      const v = arm(q, orange, L, 0, 0.169, 0.268, { holes: [[0, 0, bore]], bush: false, flat: true })
      box(v, brass, L - 0.072, 0, 0, 0.113, 0.273, 0.286)
      return { b, q }
    })
    return {
      move(t) {
        p.rotation.z = -t
        blades.forEach(({ b, q }) => {
          const d = mod(-t + b - u - 0.266 + PI) - PI
          const swing = 1 - smooth(clamp((abs(d) - (a * deg) / 2 - 0.657) / 0.611, 0, 1))
          q.rotation.z = b - 1.974 * swing
        })
        jets(t * 2)
      },
      labels: [
        tag('翻板', blades[0].q, L * 0.719, 0, 0.143),
        tag('挡块', g, ...xy(0, 0, R - 0.167, u), 0.347, 1, 1),
      ],
    }
  },
})
