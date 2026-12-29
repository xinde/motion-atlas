import {
  PI,
  cos,
  sin,
  acos,
  bench,
  model,
  range,
  round,
  pin,
  bore,
  ring,
  box,
  tag,
  steel,
  iron,
  orange,
  dark,
  paint,
} from '../lib/solid.js'
import { bevel, lateral, gearbox } from '../lib/bevel.js'

export default model({
  refs: [200],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['换向', '变速'], scene: ['工业传动', '机床'] },
  title: '斜置锥轮双速输出',
  type: '单轮输入 → 两档反转',
  desc: '输入轴略微倾斜，同一只锥齿轮便能同时啮合两只直径不同的锥齿轮。',
  detail:
    '上、下两只齿轮有共同轴线，但可以各自转动。轴线倾角由两个节锥的几何关系计算。改变下轮齿数，可以看到倾角和两个输出速度如何联动。',
  english: {
    title: 'Two-speed cone drive',
    summary:
      'Tilting the input shaft slightly lets one bevel gear mesh with two bevel gears of different diameters.',
    detail:
      'The upper and lower gears share an axis but can turn independently. The geometry of the pitch cones determines the shaft tilt. Vary the lower gear’s tooth count and watch the inclination and both output speeds change together.',
  },
  controls: [range('上轮齿数', 16, 22, 2, 18, ' 齿'), range('下轮齿数', 24, 30, 2, 26, ' 齿')],

  build(g, [a, b]) {
    const n = 22,
      m = 0.102,
      beta = acos((b - a) / (2 * n)),
      h = -2.757
    bench(g, h, 7.032, 3.938)
    const root = gearbox(g, -0.816),
      down = lateral(root, 1, PI),
      shaft = lateral(root, 1, beta)
    const upper = bevel(root, a, n, m, iron, beta),
      lower = bevel(down, b, n, m, steel, PI - beta),
      input = bevel(shaft, n, a, m, orange, beta)
    pin(root, 0, 0, h, 2.216)
    pin(shaft, 0, 0, 0.487, 3.423)
    ring(root, dark, 0, 0, -2.103, 0.312, bore, 1.253).rotation.z = 0.1
    box(g, paint, 3.006, -0.776, -0.764, 0.269, 3.947, 0.326)
    box(g, iron, 3.003, 1.331, -0.204, 0.272, 0.317, 1.312)
    const supportX = -0.816 + 2.883 * sin(beta)
    box(g, steel, (3.003 + supportX) / 2, 1.331, 0, 3.003 - supportX, 0.236, 0.316)
    ring(shaft, iron, 0, 0, 2.883, 0.271, bore, 0.442)
    box(g, iron, supportX, (1.54 + 2.883 * cos(beta)) * 0.5, 0, 0.197, 1.12 - 2.883 * cos(beta), 0.315)
    return {
      move(t) {
        input.rotation.z = t
        upper.rotation.z = PI / a + ((PI - t) * n) / a
        lower.rotation.z = PI + PI / b - (t * n) / b
      },
      labels: [
        tag('上轮', upper, 0, 0, upper.userData.d + 0.181, -1),
        tag('输入轮', input, 0, 0, input.userData.d + 0.21),
      ],
      metric: '输出转速 ' + round(n / a, 2) + '× / ' + round(-n / b, 2) + '×',
    }
  },
})
