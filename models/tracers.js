import {
  PI,
  TAU,
  cos,
  sin,
  sqrt,
  asin,
  xy,
  place,
  face,
  angle,
  dist,
  crossing,
  round,
  group,
  model,
  range,
  pick,
  arm,
  slotted,
  pin,
  bore,
  box,
  rodX,
  rodY,
  disc,
  tag,
  orange,
  iron,
  dark,
  steel,
  brass,
} from '../lib/solid.js'
import { board, trace, pencil, ink } from '../lib/drawing.js'
import { connecting } from '../lib/linkage.js'
import { cord } from '../lib/bands.js'

const ellipse = model(
  152,
  '绘图',
  '双滑块椭圆规',
  '正交滑动 → 椭圆轨迹',
  '一根尺上装两根滑销，一根只能水平滑动，一根只能竖直滑动。尺端的笔尖便画出椭圆。',
  '两根滑销的间距固定。笔尖到两根销的距离，正好是所画椭圆的长半轴和短半轴。调节两销间距可直接改变扁率。青色线表示完整一周的笔迹。',
  [range('两销间距', 0.479, 1.125, 0.001, 0.826), range('短半轴', 1.018, 1.789, 0.001, 1.453)],
  (g, [L, b]) => {
    board(g, 6.731, 5.118)
    const a = b + L,
      R = L + 0.231
    for (const x of [-1, 1])
      for (const y of [-1, 1]) {
        box(g, iron, (x * (R + 0.146)) / 2, (y * (R + 0.146)) / 2, 0.114, R - 0.146, R - 0.146, 0.228, 0.024)
      }
    const beam = arm(g, steel, a, 0.591, 0.167, 0.14, {
      bush: false,
      flat: true,
      holes: [
        [0, 0, bore],
        [L, 0, bore],
        [a, 0, 0.087],
      ],
    })
    const studs = [0, 1].map(i => {
      const p = group(g)
      box(p, i ? orange : brass, 0, 0, 0.168, 0.263, 0.263, 0.265, 0.037)
      pin(p, 0, 0, 0.276, 0.702)
      return p
    })
    const tip = pencil(g, 0.595, 0.269)
    trace(g, t => [a * cos(TAU * t), b * sin(TAU * t)], 0.253, ink, 0.018, 168, true)
    return {
      move(t) {
        const u = [0, -L * sin(t)],
          v = [L * cos(t), 0]
        place(studs[0], u)
        place(studs[1], v)
        face(beam, u, v)
        place(tip, [a * cos(t), b * sin(t)])
      },
      labels: [tag('滑销', studs[1], 0, 0, 0.803, -1), tag('笔尖', tip, 0, 0, 0.921)],
      metric: '长轴 ' + round(a * 2) + ' · 短轴 ' + round(2 * b),
    }
  },
  { angle: 38, keywords: '椭圆仪 阿基米德规' }
)

const egg = model(
  172,
  '绘图',
  '连杆卵形轨迹',
  '曲柄旋转 → 非对称曲线',
  '曲柄带着连杆摆动，连杆另一端在水平导轨内滑动。取连杆中间的一点，就会得到一条卵形曲线。',
  '把笔尖移向右边的滑块，曲线会逐渐变扁。再向左移到曲柄销附近，它又接近圆形。这条线并非严格的椭圆，观察左右两端的曲率差别。',
  [range('曲柄半径', 0.59, 1.39, 0.01, 1.12), range('笔尖位置', 21, 78, 1, 42, '%')],
  (g, [r, p]) => {
    board(g, 8.343, 4.602)
    const A = [-1.937, 0],
      L = 3.504,
      F = p * 0.01
    const crank = arm(g, orange, r, 0.294, 0.181, 0.138, { bush: false })
    pin(g, ...A, 0, 0.382)
    pin(crank, r, 0, -0.081, 0.536)
    const rod = arm(g, steel, L, 0.696, 0.176, 0.15, {
      flat: true,
      bush: false,
      holes: [
        [0, 0, bore],
        [L, 0, bore],
        [L * F, 0, 0.081],
      ],
    })
    for (const i of [-1, 1]) box(g, iron, 1.776, 0.312 * i, 0.173, 4.159, 0.183, 0.289)
    const slide = group(g)
    box(slide, dark, 0, 0, 0.177, 0.591, 0.412, 0.31)
    pin(slide, 0, 0, 0.317, 0.814)
    const tip = pencil(g, 0.696, 0.472)
    function pts(t) {
      const P = xy(...A, r, t),
        Q = [P[0] + sqrt(L * L - P[1] * P[1]), 0]
      return [P, Q, [P[0] + F * (Q[0] - P[0]), P[1] * (1 - F)]]
    }
    trace(g, u => pts(u * TAU)[2], 0.441, ink, 0.022, 164, true)
    return {
      move(t) {
        const [p, q, x] = pts(t)
        place(crank, A, t)
        place(slide, q)
        face(rod, p, q)
        place(tip, x)
      },
      labels: [tag('曲柄', crank, r / 2, 0, 0.09, -1), tag('描点', tip, 0, 0, 0.958)],
      metric: '纵向范围 ' + round(2 * r * (1 - F)),
    }
  },
  { angle: 124 }
)

const circle = model(
  403,
  '绘图',
  '远心圆弧规',
  '定角滑动 → 圆弧轨迹',
  '两把直尺组成固定夹角，分别沿着两个定位销滑动。笔尖在两尺交点，不用找到圆心也能画圆弧。',
  '同一条弦所对的圆周角不变。两尺的夹角固定，交点便始终留在通过两枚定位销的同一条圆弧上。弓高越小，圆弧半径越大。',
  [range('半弦长', 1.434, 2.379, 0.005, 2.104), range('弓高', 0.316, 1.381, 0.005, 0.931)],
  (g, [c, h]) => {
    board(g, 8.653, 6.477)
    const R = (c * c + h * h) / (2 * h),
      y = 0.241
    const pins = [
      [-c, y],
      [c, y],
    ]
    const arms = pins.map(([x, y], i) => {
      pin(g, x, y, 0, 0.731, 0.083)
      return slotted(
        g,
        i ? orange : steel,
        1.846 * c,
        0.288 + i * 0.253,
        0.184,
        0.147,
        0.396,
        1.697 * c,
        0.098,
        [[0, 0, 0.086]]
      )
    })
    const tip = pencil(g)
    const f = u => [u, y + h - R + sqrt(R * R - u * u)]
    trace(g, u => f(c * (u * 2 - 1)))
    return {
      move(t) {
        const pos = f(c * 0.333 * sin(t))
        arms.forEach((o, i) => face(o, pos, pins[i]))
        place(tip, pos)
      },
      labels: [tag('定位销', g, -c, y, 0.796, -1), tag('描点', tip, 0, 0, 1)],
      metric: '圆弧半径 ' + round(R),
    }
  }
)

const flexible = model(
  [404, 407],
  '绘图',
  '弯尺圆弧规',
  '调节约束 → 改变弧度',
  '移动中间螺杆，弹性尺条向上拱起。换到尖拱模式，尺条从一侧竖直起始，端点由拉索定位。',
  '图 404 从中间调节弓高，图 407 在底部保持切向。这里按给定几何约束绘制理想弧形，忽略材料刚度和回弹。拖动相位比较不同拱高。',
  [pick('形式', ['对称圆弧', '单侧尖拱']), range('调节范围', 0.362, 1.177, 0.005, 0.912)],
  (g, [k, v]) => {
    board(g, 7.04, 5.313)
    const c = 2.304,
      y = -0.894
    box(g, iron, 0, y - 0.236, 0.167, 5.759, 0.246, 0.281)
    const rule = cord(g, brass, 0.067, 167),
      pen = pencil(g, 0.758, 0.557)
    if (k) disc(g, steel, -c, y, 0.197, 0.179, 0.355)
    else for (const i of [-1, 1]) pin(g, i * c, y, 0, 0.32, 0.099)
    const guide = rodY(g, orange, 0, 0, 0.687, 0.065, 1)
    const end = group(g)
    if (!k) rodX(end, dark, 0, 0, 0.692, 0.082, 0.968)
    else box(end, orange, 0, 0, 0.412, 0.362, 0.342, 0.244)
    return {
      move(t) {
        const H = (k ? 1.807 : 0.531) + v * (1 + sin(t)) * 0.5
        const L = k ? 2.316 + v * 0.448 : c
        const R = (L * L + H * H) / (2 * (k ? L : H))
        rule.setPath(u => {
          if (k) {
            const a = (PI / 2 + asin((L - R) / R)) * u
            return [-c + R * (1 - cos(a)), y + R * sin(a), 0.469]
          }
          const a = asin(c / R) * (2 * u - 1)
          return [R * sin(a), y + H - R + R * cos(a), 0.481]
        })
        const X = k ? L - c : 0,
          Y = y + H
        place(pen, [X, Y])
        place(end, [X, y - (k ? 0.236 : 0.811)])
        guide.scale.z = Y - end.position.y - 0.214
        guide.position.set(X, (Y + end.position.y) / 2, 0.716)
      },
      labels: [tag('尺端', pen, 0, 0, 0.957), tag(k ? '滑座' : '旋柄', end, 0, 0, 0.723, -1, 1)],
    }
  },
  { presets: { 407: [1, 0.912] }, aliases: { 404: '弹性弧尺', 407: '尖拱描绘器' } }
)

const conics = model(
  [405, 406],
  '绘图',
  '绳规圆锥曲线',
  '约束距离 → 曲线轨迹',
  '绷紧的绳和直尺共同限制笔尖。选择定焦点或准线，看它画出两类不同的曲线。',
  '双曲线上的点到两个焦点的距离之差为常数。抛物线上的点到焦点和准线的距离相等。青色线为这些条件确定的轨迹，黄线表示绳段。',
  [pick('距离约束', ['两焦点', '焦点与准线']), range('焦点参数', 0.69, 1.21, 0.01, 0.91)],
  (g, [k, c]) => {
    board(g, 7.094, 6.155)
    const tip = pencil(g, 0.783, 0.579),
      a = sqrt(c * c * 0.32),
      F = [0, k ? 0.371 - c : -c]
    const A = [0, k ? 0.371 + c : c],
      d = sqrt(c * c - a * a)
    pin(g, ...F, 0, 0.568, 0.084)
    const f = u => (k ? [u, 0.371 - (u * u) / (4 * c)] : [u, -a * sqrt(1 + (u / d) ** 2)])
    trace(g, u => f(4.677 * (u - 0.5)), 0.134)
    if (!k)
      trace(
        g,
        u => {
          const [x, y] = f(4.677 * (u - 0.5))
          return [x, -y]
        },
        0.134,
        iron,
        0.011
      )
    const ruler = box(g, steel, 0, 0, 0.885, 0.196, k ? 4.092 : 3.65, 0.192)
    if (k) box(g, dark, 0, A[1] + 0.095, 0.179, 5.896, 0.185, 0.316)
    else pin(g, ...A, 0, 0.521, 0.091)
    const wire = cord(g, brass, 0.026, 168)
    box(ruler, dark, -0.132, (k ? 4.092 : 3.65) * 0.5, -0.088, 0.144, 0.216, 0.187)
    return {
      move(t) {
        const P = f(2.081 * sin(t)),
          Q = k ? [P[0], A[1]] : A
        const phi = angle(Q, P),
          tail = xy(...Q, k ? 4.092 : 3.65, phi)
        place(ruler, xy(...xy(...Q, k ? 2.046 : 1.825, phi), 0.244, phi + PI / 2), phi + PI / 2)
        place(tip, P)
        const w = [F, P, tail]
        wire.setPath(f => {
          const j = f < 0.5 ? 0 : 1,
            z = j ? Math.max(2 * f - j, 0.089 / dist(P, tail)) : Math.min(2 * f, 1 - 0.089 / dist(F, P))
          return [w[j][0] * (1 - z) + w[j + 1][0] * z, w[j][1] * (1 - z) + w[j + 1][1] * z, 0.713]
        })
      },
      labels: [tag('焦点', g, ...F, 0.655, -1), tag('笔尖', tip, 0, 0, 1)],
    }
  },
  { aliases: { 405: '双曲线绳规', 406: '抛物线绳规' }, presets: { 406: [1, 0.92] } }
)
export default [ellipse, egg, circle, flexible, conics, pantograph()]

function pantograph() {
  return model(
    246,
    '绘图',
    '缩放描图仪',
    '描点移动 → 等比复制',
    '沿小图形移动描针，另一支笔就按比例画出放大的图形。两支笔始终与固定支点共线。',
    '长短杆构成平行四边形。在两根长杆上移动中间铰点，改变相似三角形的边长比。切换曲线，观察比例变化时对应点到支点的距离。',
    [range('放大倍数', 1.48, 2.78, 0.01, 2), pick('描绘轮廓', ['圆', '三瓣线', '椭圆'])],
    (g, [k, shape]) => {
      board(g, 8.71, 6.813)
      const A = [-1.872, -2.417],
        L = 3.217,
        l = L / k
      pin(g, ...A, 0, 0.389)
      const bars = [0.273, 0.642].map(z =>
        arm(g, z < 0.5 ? iron : steel, L, z, 0.163, 0.112, {
          holes: [
            [0, 0, bore],
            [l, 0, bore],
            [L, 0, bore],
          ],
          flat: true,
          bush: false,
        })
      )
      const u = connecting(g, orange, l, 0.94),
        v = connecting(g, brass, L - l, 1.211)
      pin(bars[0], L, 0, -0.109, 0.477)
      pin(bars[0], l, 0, -0.091, 0.782)
      pin(bars[1], l, 0, -0.092, 0.725)
      const stylus = pencil(g, 0.688),
        smallTip = pencil(g, 1.287)
      function state(t) {
        const r = shape === 1 ? 0.767 + 0.257 * cos(3 * t) : 0.938
        const p = [-0.39 + r * cos(t), 1.484 + r * sin(t) * (shape === 2 ? 0.65 : 1)]
        const d = crossing(A, p, L, L, -1)
        const q = xy(...A, l, angle(A, d)),
          U = xy(...d, l, angle(d, p)),
          tip = xy(...q, l, angle(d, p))
        return { p, d, q, U, tip }
      }
      trace(g, t => state(TAU * t).tip, 0.02, iron, 0.018, 162, true)
      trace(g, t => state(TAU * t).p, 0.02, ink, 0.022, 162, true)
      return {
        move(t) {
          const { p, d, q, U, tip } = state(t)
          face(bars[0], A, d)
          face(bars[1], d, p)
          face(u, q, tip)
          face(v, tip, U)
          place(stylus, p)
          place(smallTip, tip)
        },
        labels: [tag('描针', smallTip, 0, 0, 1.661, -1), tag('绘图笔', stylus, 0, 0, 1.064)],
        metric: '线性缩放 ' + k + '×',
      }
    },
    { angle: 74, keywords: '仿形尺 比例尺 平行四边形' }
  )
}
