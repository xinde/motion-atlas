import {
  deg,
  cos,
  sin,
  atan2,
  max,
  model,
  range,
  round,
  bench,
  pin,
  ring,
  rodY,
  box,
  tag,
  orange,
  iron,
  dark,
  paint,
  brass,
} from '../lib/solid.js'
import { bevel, gearbox, lateral, bevelAngle } from '../lib/bevel.js'

export default model({
  refs: [25, 43],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力传递', '换向'], scene: ['工业传动', '汽车', '机床'] },
  title: '锥齿轮传动',
  type: '相交轴 → 变向旋转',
  desc: '两只节锥共用一个锥顶。改变轴夹角，齿面也要随着轴线重新倾斜。',
  detail:
    '齿数相等且轴线垂直时，这对齿轮又叫等径锥齿轮。切到正面看轮齿如何向共同的锥顶收缩。将轴夹角调低，可以比较图 43 中的斜交轴布局。',
  english: {
    title: 'Bevel gears',
    summary:
      'The two pitch cones share an apex. Change the angle between the shafts and watch the tooth faces tilt.',
    detail:
      'Equal tooth counts and shafts at right angles make a pair of miter gears. From the front, notice how the teeth taper toward the common apex. Reduce the shaft angle to compare the oblique arrangement in Fig. 43.',
    aliases: { 25: 'Right-angle bevel gears', 43: 'Oblique bevel gears' },
    keywords: 'miter gears|mitre gears|right angle|perpendicular shafts',
  },
  controls: [
    range('输入齿数', 16, 26, 2, 20, ' 齿'),
    range('输出齿数', 16, 26, 2, 20, ' 齿'),
    range('轴夹角', 65, 94, 1, 90, '°'),
  ],
  aliases: { 25: '直交锥齿轮', 43: '斜交锥齿轮' },
  presets: { 43: [20, 20, 69] },
  keywords: '伞齿轮 等径锥齿轮 垂直轴',
  build(g, [n, N, a]) {
    const b = a * deg,
      m = 2.513 / max(n, N),
      h = -2.113
    const theta = atan2(N * sin(b), n + N * cos(b)),
      c = (((N * m) / 2) * cos(theta)) / sin(theta)
    const span = c + 1.16,
      x0 = -span * 0.361,
      ax = span * sin(b) + x0,
      ay = span * cos(b)
    bench(g, h, 6.29, 3.747)
    const G = gearbox(g, x0, 0),
      A = lateral(G, 1, b)
    const input = bevel(A, N, n, m, orange, b),
      out = bevel(G, n, N, m, iron, b)
    const h1 = input.userData.d,
      h2 = out.userData.d
    pin(G, 0, 0, -2.111, h2 + 0.198)
    pin(A, 0, 0, h1 * 0.65, span + 0.421)
    ring(A, dark, 0, 0, span, 0.311, 0.124, 0.445, 0.017)
    box(g, paint, ax, (h + ay - 0.115) / 2, 0, 0.289, ay - h - 0.115, 0.368)
    rodY(g, iron, x0, h + 0.51, 0, 0.334, 1.026)
    ring(G, brass, 0, 0, -0.792, 0.184, 0.127, 0.561)
    return {
      move(t) {
        out.rotation.z = (t * N) / n
        input.rotation.z = bevelAngle(out.rotation.z, n, N)
      },
      labels: [tag('输入轴', A, 0, 0, span + 0.406, 1, 1), tag('输出轮', out, 0, 0, h2 + 0.22, -1)],
      metric: '转速比 ' + round(N / n, 3),
    }
  },
})
