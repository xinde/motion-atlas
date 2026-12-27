import {
  PI,
  sin,
  tan,
  turned,
  tag,
  range,
  pick,
  model,
  round,
  group,
  bench,
  post,
  pin,
  bore,
  box,
  ring,
  rodY,
  bolt,
  steel,
  dark,
  orange,
  iron,
  paint,
} from '../lib/solid.js'
import { screw, scroll } from '../lib/helix.js'
import { gear } from '../lib/gears.js'
import { lateral } from '../lib/bevel.js'

const worm = model(
  [31, 264, 202],
  '齿轮',
  '蜗杆蜗轮',
  '旋转运动 → 交错轴减速',
  '一根螺旋齿依次推过蜗轮的齿槽。切到双轮模式，观察只差一个齿的两只轮如何逐渐错开。',
  '弧面模式用微凹的螺纹外形展示包络趋势。单头蜗杆每转一圈，蜗轮前进一个齿。双轮模式在同一轴上使用两段匹配各轮齿距的螺纹，便于观察原图 264 的差动原理。齿数相邻时，慢轮和快轮相差一整圈需要的输入圈数是两齿数的乘积。',
  [
    range('蜗轮齿数', 18, 36, 1, 24, ' 齿'),
    range('蜗杆头数', 1, 2, 1, 1, ' 头'),
    pick('配置', ['单蜗轮', '差一齿双轮', '弧面蜗杆']),
  ],
  (g, [n, k, kind]) => {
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
  {
    aliases: { 31: '蜗杆蜗轮', 264: '差齿双蜗轮', 202: '弧面蜗杆' },
    presets: { 264: [24, 1, 1], 202: [24, 1, 2] },
    keywords: '螺旋 蜗轮减速 差动',
  }
)

const flat = model(
  29,
  '齿轮',
  '端面螺旋蜗盘',
  '平面螺旋 → 逐齿转动',
  '将蜗杆的螺纹展开在圆盘端面。平面螺旋转过一周，小齿轮刚好前进一齿。',
  '切换到侧面观察螺纹的凸起。螺线转一圈时，接触处的径向位移为一个螺距，恰好等于小轮节圆上的齿距。改变齿数可以看到每次推进角度的差别。',
  [range('小轮齿数', 12, 22, 1, 16, ' 齿'), range('螺距', 0.375, 0.503, 0.002, 0.423)],
  (g, [n, p]) => {
    const X = 0.408 + p * 2,
      m = p / PI,
      r = (n * m) / 2,
      P = 0.408 + 3 * p,
      R = P + 0.231,
      h = -R - 0.296
    bench(g, h, 5.17, 5.084, 0, 0.593)
    post(g, 0, 0, h, -1.021, -0.074)
    const body = group(g)
    ring(body, iron, 0, 0, -1.185 * m - 0.169, R, bore, 0.331)
    scroll(body, orange, -1.2 * m, 0.408, P, p, 1.87 * m, 0.091 * p)
    ring(body, dark, 0, 0, -1.2 * m + 0.019, R - 0.051, R - 0.123, 0.068, 0.008)
    const ax = group(g, X, 0, r)
    ax.rotation.x = -PI / 2
    const w = gear(ax, 0, 0, 0, n, m, steel, { d: 0.278, window: 0, width: 0.199, add: 0.761 })
    pin(ax, 0, 0, h, 1.462)
    rodY(g, dark, X, (h - 0.429) / 2, r, 0.238, -h - 0.429)
    return {
      move(t) {
        body.rotation.z = t
        w.rotation.z = PI / 2 + PI / n + t / n
      },
      labels: [tag('螺旋导齿', body, -1.028, 0, 0.086, -1), tag('小齿轮', w, 0, 0, 0.209)],
      metric: '每圈前进 ' + round(360 / n, 1) + '°',
    }
  }
)

const skew = model(
  42,
  '齿轮',
  '交错轴斜齿轮',
  '交错轴 → 旋转传动',
  '两根轴在空间中错开，螺旋齿线倾斜，啮合处的齿面沿彼此滑动。',
  '沿着一只轮的轴向看另一只轮的倾角。两个螺旋角共同决定轴线交叉角。本例采用相同的螺旋角，并按节圆尺度示意速比。',
  [range('交错角', 12, 42, 1, 29, '°'), range('输出轮齿数', 18, 28, 2, 22, ' 齿')],
  (g, [degrees, N]) => {
    const n = 18,
      m = 0.128,
      r = (m * n) / 2,
      R = (m * N) / 2,
      A = (degrees * PI) / 180,
      d = 0.783,
      h = -R - 0.624
    bench(g, h, 7.226, 4.24)
    post(g, -R, 0, h, -1.23, 0.514)
    const a = gear(g, -R, 0, 0, n, m, orange, { d, add: 0.69, helix: (d * tan(A / 2)) / r, width: 0.185 })
    const frame = group(g, r, 0, 0)
    frame.rotation.x = -A
    pin(frame, 0, 0, -1.581, 0.634)
    ring(frame, dark, 0, 0, -1.177, 0.372, 0.118, 0.412)
    const b = gear(frame, 0, 0, 0, N, m, iron, { d, add: 0.69, helix: (d * tan(A / 2)) / R, width: 0.185 })
    box(g, dark, r, (h - 1.314 * sin(A)) / 2, -1.484, 0.462, -h - 1.314 * sin(A), 0.327)
    box(g, iron, r, -1.228 * sin(A), -1.31, 0.384, 0.244, 0.566)
    return {
      move(t) {
        a.rotation.z = t
        b.rotation.z = PI + PI / N - (t * n) / N
      },
      labels: [tag('输入轮', a, 0, 0, 0.584, -1), tag('倾斜轴', b, 0, 0, 0.717)],
      metric: '螺旋角 ' + round(degrees / 2) + '°',
    }
  }
)
export default [worm, flat, skew]
