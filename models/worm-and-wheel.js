import {
  PI,
  turned,
  tag,
  range,
  pick,
  model,
  round,
  bench,
  post,
  pin,
  bore,
  box,
  ring,
  bolt,
  orange,
  iron,
  paint,
} from '../lib/solid.js'
import { screw } from '../lib/helix.js'
import { gear } from '../lib/gears.js'
import { lateral } from '../lib/bevel.js'

export default model({
  refs: [31, 264, 202],
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['换向', '减速'],
    scene: ['工业传动', '起重搬运', '机床', '汽车'],
    also: ['螺旋'],
  },
  title: '蜗杆蜗轮',
  type: '旋转运动 → 交错轴减速',
  desc: '一根螺旋齿依次推过蜗轮的齿槽。切到双轮模式，观察只差一个齿的两只轮如何逐渐错开。',
  detail:
    '弧面模式用微凹的螺纹外形展示包络趋势。单头蜗杆每转一圈，蜗轮前进一个齿。双轮模式在同一轴上使用两段匹配各轮齿距的螺纹，便于观察原图 264 的差动原理。齿数相邻时，慢轮和快轮相差一整圈需要的输入圈数是两齿数的乘积。',
  english: {
    title: 'Worm and wheel',
    summary:
      'A worm thread advances the wheel tooth by tooth. In twin-wheel mode, watch a one-tooth difference accumulate.',
    detail:
      'A single-start worm advances the wheel one tooth per turn. A concave thread suggests how a globoid worm wraps around the wheel. In the differential of Fig. 264, the model uses two threads on one shaft, each matching its wheel’s pitch. For consecutive tooth counts, multiply them to find the input turns needed for one wheel to gain a full turn.',
    aliases: { 31: 'Worm and wheel', 202: 'Globoid worm', 264: 'Differential worm wheels' },
    keywords: 'worm gear|screw|speed reducer|differential',
  },
  controls: [
    range('蜗轮齿数', 18, 36, 1, 24, ' 齿'),
    range('蜗杆头数', 1, 2, 1, 1, ' 头'),
    pick('配置', ['单蜗轮', '差一齿双轮', '弧面蜗杆']),
  ],
  aliases: { 31: '蜗杆蜗轮', 264: '差齿双蜗轮', 202: '弧面蜗杆' },
  presets: { 264: [24, 1, 1], 202: [24, 1, 2] },
  keywords: '螺旋 蜗轮减速 差动',
  build(g, [n, k, kind]) {
    const pair = kind === 1 ? 1 : 0
    const R = pair ? 1.121 : 1.614,
      r = 0.513,
      y = R + r,
      b = -R - 0.48,
      L = pair ? 3.695 : 2.753
    bench(g, b, 2 * (L + 0.528), 3.786, 0, -0.131)
    const axis = lateral(g)
    pin(axis, 0, y, -L - 0.405, L + 0.405)
    for (const x of [-L, L]) {
      box(g, paint, x, (y + b) / 2 - 0.171, 0, 0.441, y - b - 0.342, 0.644)
      ring(g, iron, x, y, 0, 0.419, 0.127, 0.492, 0.019).rotation.y = PI / 2
      bolt(g, x, b + 0.452, 0.326, 0.127)
    }
    const parts = Array.from({ length: pair + 1 }, (_, i) => {
      const N = n + i,
        m = (2 * R) / N,
        x = pair ? (i ? 1.672 : -1.672) : 0,
        d = 0.462
      post(g, x, 0, b, -0.876, 0.332)
      const w = gear(g, x, 0, 0, N, m, iron, { d, add: 0.78, helix: (d * m * k) / (2 * r * R), width: 0.211 })
      const tool = screw(axis, orange, 0, y, x, r - 1.149 * m, r + 0.761 * m, m * PI, pair ? 2.162 : 3.131, {
        starts: k,
        h: bore,
        root: orange,
        phase: -PI / 2,
        width: 0.268,
        top: 0.083,
      })
      if (kind === 2) {
        // Slightly concave envelope. Clearance at the ends is bounded by
        // the chord of the wheel rather than a constant taper.
        for (const child of tool.children.slice(1)) {
          const geo = child.geometry,
            a = geo.attributes.position
          for (let j = 0; j < a.count; j++) {
            const x = a.getX(j),
              y = a.getY(j),
              z = a.getZ(j)
            if (Math.hypot(x, y) > 0.2) {
              const f = 1 + 0.095 * z * z
              a.setXY(j, x * f, y * f)
            }
          }
          geo.computeVertexNormals()
        }
        const core = tool.children[0]
        tool.remove(core)
        core.geometry.dispose()
        const body = Array.from({ length: 39 }, (_, j) => {
          const z = 3.131 * (j / 38 - 0.5)
          return [z, (r - 1.149 * m) * (1 + 0.095 * z * z)]
        })
        turned(tool, orange, 0, 0, 0, body)
      }
      return { w, tool, N }
    })
    return {
      move(t) {
        for (const { w, tool, N } of parts) {
          tool.rotation.z = t
          w.rotation.z = PI / 2 + PI / N + (t * k) / N
        }
      },
      labels: [tag('蜗杆', axis, 0, y, 0, -1), tag('蜗轮', parts.at(-1).w, 0, 0, 0.432, 1, 1)],
      metric: pair ? '差一圈需输入 ' + round((n * (n + 1)) / k) + ' 圈' : '减速比 ' + round(n / k) + ' ∶ 1',
    }
  },
})
