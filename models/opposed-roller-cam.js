import {
  PI,
  TAU,
  cos,
  sin,
  atan2,
  xy,
  group,
  bench,
  post,
  pin,
  ring,
  box,
  rodX,
  round,
  model,
  range,
  pick,
  tag,
  steel,
  iron,
  bright,
  paint,
  dark,
} from '../lib/solid.js'
import { cam, roller } from '../lib/cam.js'

export default model({
  refs: [117, 276],
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动'], scene: ['自动化'] },
  title: '对置滚子凸轮',
  type: '凸轮转动 → 双向推移',
  desc: '两只滚子夹着凸轮，两侧的接触点一推一让，推动框架在导轨里往复移动。',
  detail:
    '图 276 的三瓣轮在每一圈中让从动件往返三次。将两只滚子的中心约束在同一直径上，按滚子半径向内偏置节曲线生成凸轮，确保两侧滚子始终与轮廓相切。',
  english: {
    title: 'Opposed roller cam',
    summary:
      'A cam turns between two rollers, pushing one out as the other moves in. Their frame slides back and forth.',
    detail:
      'The three-lobed cam in Fig. 276 gives three complete cycles per turn. Both roller centers stay on the same diameter. Offsetting the pitch curve inward by the roller radius gives a profile tangent to both rollers throughout the cycle.',
    aliases: { 117: 'Opposed roller followers', 276: 'Three-lobe cam' },
  },
  controls: [pick('节曲线', ['单峰', '三峰']), range('起伏幅度', 0.129, 0.374, 0.005, 0.274)],
  aliases: { 117: '双滚子夹持凸轮', 276: '三叶等径凸轮' },
  presets: { 276: [1, 0.304] },
  build(g, [k, a]) {
    const R = 1.339,
      r = 0.197,
      n = k ? 3 : 1,
      h = -2.233
    bench(g, h, 7.059, 3.023)
    post(g, 0, 0, h, -1.082, 0.335)
    const pts = Array.from({ length: 384 }, (_, i) => {
      const u = (TAU * i) / 384,
        rho = R + a * cos(n * u),
        N = u - atan2(-n * a * sin(n * u), rho)
      return xy(...xy(0, 0, rho, u), -r - 0.009, N)
    })
    const wheel = cam(g, 0, 0, 0, pts)
    const frame = group(g)
    const rolls = [-1, 1].map(i => {
      const roll = roller(frame, i * R, 0, 0, r)
      pin(frame, i * R, 0, -0.756, 0.186, 0.071)
      rodX(frame, bright, i * (R + 1.014), 0, 0, 0.113, 1.564)
      const u = i * 2.649
      box(g, paint, u, h / 2 - 0.123, 0, 0.442, -h - 0.246, 0.657)
      ring(g, iron, u, 0, 0, 0.317, 0.123, 0.471, 0.009).rotation.y = PI / 2
      return roll
    })
    for (const i of [-1, 1]) {
      box(frame, dark, i * 1.879, 0, -0.322, 0.321, 0.287, 0.841)
      box(frame, steel, i * 1.879, -0.922, -0.631, 0.222, 2.061, 0.198)
    }
    box(frame, steel, 0, -1.932, -0.631, 3.873, 0.209, 0.196)
    return {
      move(t) {
        wheel.rotation.z = t
        frame.position.x = a * cos(n * t)
        rolls.forEach((o, i) => (o.rotation.z = -((R - r) * t + ((i ? 1 : -1) * a * sin(n * t)) / n) / r))
      },
      labels: [tag('凸轮', wheel, 0, 0, 0.417, -1), tag('滚子', rolls[1], 0, 0, 0.18)],
      metric: '每圈往复 ' + n + ' 次 · 行程 ' + round(2 * a, 3),
    }
  },
})
