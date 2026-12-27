import {
  PI,
  sin,
  cos,
  sqrt,
  xy,
  angle,
  crossing,
  face,
  place,
  round,
  deg,
  model,
  range,
  group,
  arm,
  post,
  bench,
  box,
  ball,
  strut,
  sector,
  turned,
  slotted,
  pin,
  pulley,
  bore,
  disc,
  path,
  plate,
  slotPath,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { bearing } from '../lib/transmission.js'
import { lateral } from '../lib/bevel.js'
import { connecting, rail } from '../lib/linkage.js'
import { cord } from '../lib/bands.js'

const bent = model(
  417,
  '空间运动',
  '弯轴球铰滑块',
  '空间旋转 → 水平往复',
  '上端球铰沿着空间圆周转动，下端球铰只能沿底座平移，两端之间始终保持固定距离。',
  '从俯视图观察斜杆的前后摆动。两只球铰允许杆件在不同平面中改变方向，横向行程由杆长和上下两轴之间的垂直距离共同决定。',
  [range('偏置半径', 0.349, 0.858, 0.001, 0.721), range('空间杆长', 3.811, 4.933, 0.003, 4.489)],
  (g, [r, L]) => {
    const h = -2.419,
      x = 1.25,
      Y = 1.069,
      H = -1.406,
      z = 0.677
    bench(g, h, 8.525, 4.482)
    const G = lateral(g),
      input = group(G, 0, Y, x)
    post(g, x + 0.966, Y, h, -0.751, -0.345)
    bearing(g, x + 1.092, Y, h)
    disc(input, bright, 0, 0, 1.449, 0.103, 2.489)
    strut(input, orange, [0, 0, 0.416], [0, r, -0.274], 0.149)
    ball(input, brass, 0, r, -0.274, 0.224)
    const hand = arm(input, iron, 0.823, 2.625, 0.137, 0.211, { holes: [], flat: true })
    disc(hand, orange, 0.823, 0, 0.246, 0.096, 0.423)
    const slide = group(g, 0, H, z)
    ball(slide, brass, 0, 0, 0, 0.224)
    box(slide, dark, 0, -0.312, 0, 0.915, 0.354, 0.818)
    rail(g, h + 0.211, -1.876, 4.328, z)
    box(g, paint, -1.876, h + 0.106, z, 4.328, 0.216, 0.901)
    const link = strut(g, steel, [0, 0, 0], [1, 1, 0], 0.103)
    return {
      move(t) {
        input.rotation.z = t
        const P = [x - 0.274, Y + r * cos(t), r * sin(t)]
        const X = P[0] - sqrt(L * L - (P[1] - H) ** 2 - (P[2] - z) ** 2),
          Q = [X, H, z]
        slide.position.x = X
        const adjust = (p, q) => p.map((v, i) => v + ((q[i] - v) * 0.229) / L)
        link.join(adjust(P, Q), adjust(Q, P))
      },
      labels: [tag('弯轴', input, 0, r, -0.274), tag('球铰', slide, 0, 0, 0.21, -1)],
    }
  }
)

const slideValve = model(
  418,
  '配气',
  '弧槽减压滑阀',
  '双向导向 → 水平滑移',
  '连杆上端沿竖槽滑动，中间滚销沿弧形轨道走，底端的阀体保持水平。',
  '两个导向面共同限制阀杆姿态。按滑阀底端的水平轨迹反算滚销路径，做成贯通的弯槽。原设计还可调节悬挂位置来改变承载，模型只演示运动关系。',
  [range('阀体半程', 0.691, 1.477, 0.003, 1.186), range('滚销位置', 27, 61, 1, 38, '%')],
  (g, [a, k]) => {
    const Y = -1.532,
      L = 3.531,
      h = Y - 0.456,
      f = k / 100
    bench(g, h, 5.151, 3.747)
    const top = slotted(g, dark, 1.516, -0.477, 0.239, 0.187, 0.141, 1.283, 0.117, [])
    place(top, [0, 1.147], PI / 2)
    const curve = x => [(1 - f) * x, Y + f * sqrt(L * L - x * x)]
    const pts = Array.from({ length: 90 }, (_, i) => curve((a + 0.216) * (i / 44.5 - 1)))
    const s = path([
      ...pts.map(([x, y]) => [x * (1 + 0.254 / pts.at(-1)[0]), y + 0.367]),
      ...pts
        .slice()
        .reverse()
        .map(([x, y]) => [x * (1 + 0.254 / pts.at(-1)[0]), y - 0.367]),
    ])
    s.holes.push(slotPath(pts.slice(1, -1), 0.142))
    plate(g, iron, s, 0, 0, 0.544, 0.172, 0.011)
    for (const i of [-1, 1]) {
      box(g, paint, i * 1.934, 0.257, -0.896, 0.237, 4.467, 0.316)
      box(g, steel, i * 1.934, pts[0][1] - 0.179, -0.073, 0.221, 0.217, 1.366)
      box(
        g,
        iron,
        (i * (1.974 + pts.at(-1)[0])) / 2,
        pts[0][1] - 0.18,
        0.539,
        2.046 - pts.at(-1)[0],
        0.15,
        0.176
      )
    }
    box(g, dark, 0, 2.396, -0.694, 4.038, 0.268, 0.526)
    const bar = connecting(g, steel, L, 0.021, 0.164, {
      holes: [
        [0, 0, bore],
        [L, 0, 0.106],
        [f * L, 0, bore],
      ],
      flat: true,
    })
    pin(bar, L, 0, -0.654, 0.162, 0.094)
    pin(bar, f * L, 0, -0.096, 0.713, 0.09)
    pin(bar, 0, 0, -0.106, 0.483, 0.103, 0)
    const slider = box(g, orange, 0, Y, 0.743, 0.791, 0.369, 0.456)
    box(g, iron, 0, Y - 0.314, 0.743, 4.565, 0.243, 0.733)
    return {
      move(t) {
        const x = a * sin(t)
        face(bar, [x, Y], [0, Y + sqrt(L * L - x * x)])
        slider.position.x = x
      },
      labels: [tag('弧槽', g, 0, curve(0)[1], 0.668), tag('阀体', slider, 0, 0, 0.231, -1, 1)],
      metric: '阀门总行程 ' + round(2 * a),
    }
  }
)

const cradle = model(
  419,
  '连杆',
  '双带摇床机构',
  '曲柄回转 → 弧底摇摆',
  '小轮的偏心销带动大轮来回摆，两根带子轮流牵拉两侧立柱，让弧底在底座上滚动。',
  '下方摇床的弧底与地面相切。示例把大轮相对中位的角度换算成摇床的摆角，绳带显示牵引方向，未模拟松弛和弹性。',
  [range('曲柄半径', 0.257, 0.539, 0.003, 0.413), range('摇床半径', 2.73, 3.81, 0.01, 3.36)],
  (g, [r, R]) => {
    const h = -3.192,
      A = [0, -0.919],
      B = [0, 1.165],
      L = 2.201,
      D = 0.972
    bench(g, h, 8.311, 4.011)
    post(g, ...A, h, -1.419, 0.296)
    post(g, ...B, h, -0.811, 0.287)
    const crank = pulley(g, ...A, 0, r + 0.201, orange, 0.452, 0)
    pin(crank, r, 0, 0.198, 0.681)
    const large = pulley(g, ...B, 0, 1.223, iron, 0.427)
    pin(large, D, 0, 0.196, 0.673)
    const bar = connecting(g, steel, L, 0.504)
    const p = group(g, 0, h + R, 1.489),
      span = 0.851
    sector(p, dark, 0, 0, 0, R - 0.017, R - 0.251, -PI / 2 - span, -PI / 2 + span, 0.444, 0.017)
    const w = R * sin(0.741),
      bottom = -R * cos(0.741),
      top = 2.428 - (h + R)
    const ropes = [-1, 1].map(i => {
      box(p, iron, i * w, (top + bottom) / 2, 0, 0.187, top - bottom, 0.151)
      disc(p, brass, i * w, top, 0, 0.139, 0.327)
      return strut(g, brass, [0, 0, 0], [0, 1, 0], 0.039)
    })
    box(p, steel, 0, bottom, 0, 2 * w, 0.213, 0.446)
    const rest = angle(B, crossing(B, A, D, L))
    return {
      move(t) {
        const P = xy(...A, r, t),
          Q = crossing(B, P, D, L),
          a = angle(B, Q)
        crank.rotation.z = t
        large.rotation.z = a
        face(bar, P, Q)
        const u = (a - rest) * 0.213
        p.rotation.z = u
        p.position.x = -u * R
        for (const [j, o] of ropes.entries()) {
          const i = 2 * j - 1
          const start = [i * 0.812, 2.036, 0.28],
            end = [
              p.position.x + i * w * cos(u) - top * sin(u),
              p.position.y + i * w * sin(u) + top * cos(u),
              1.271,
            ]
          o.join(start, end)
        }
      },
      labels: [tag('摇轮', large, 0.646, 0, 0.236, -1), tag('摇床', p, 1.442, bottom, 0.243)],
    }
  }
)

const bell = model(
  420,
  '连杆',
  '回弹撞钟机构',
  '提拉杠杆 → 击打回弹',
  '提拉左端让撞锤靠近钟壁。松手后弹片把它推开，给钟体留下振动空间。',
  '只在相位经过击打位置的一小段时间里，撞锤靠近钟体。改变回弹幅度，观察撞击后的间距。此处只演示机构运动，不合成钟声。',
  [range('摆动角度', 19, 44, 1, 32, '°')],
  (g, [a]) => {
    const x = 1.535,
      y = 0.737,
      h = -2.28,
      P = [-1.23, -0.434]
    bench(g, h, 7.272, 3.395)
    post(g, ...P, h, -0.842, 0.47)
    const outline = [
      [0, 1.297],
      [0.166, 1.296],
      [0.356, 1.169],
      [0.791, 0.946],
      [1.373, 0.835],
      [1.686, 0.658],
      [1.818, 0.241],
      [1.805, 0],
    ]
    turned(g, brass, x, y - 0.736, 0, outline, 0.047).rotation.x = -PI / 2
    box(g, paint, x, h + 2.061, -1.414, 0.226, 4.114, 0.261)
    box(g, dark, x, 1.842, -0.682, 0.262, 0.179, 1.546)
    const rocker = group(g, ...P)
    const striking = connecting(rocker, iron, 1.304, 0.216)
    ball(striking, orange, 1.304, 0, 0, 0.216)
    const tail = connecting(rocker, dark, 1.428, 0)
    tail.rotation.z = PI
    disc(striking, bright, 1.013, 0, 0.331, 0.071, 0.519)
    box(g, iron, P[0] - 0.285, (h + P[1] - 0.539) * 0.5, 0.634, 0.178, P[1] - 0.539 - h, 0.214)
    const spring = cord(g, brass, 0.041, 66)
    return {
      move(t) {
        const u = 0.331 + (1 - cos(t)) * 0.5 * a * deg
        rocker.rotation.z = u
        spring.setPath(f => [
          P[0] - 0.285 + f * (0.285 + 1.013 * cos(u)),
          P[1] - 0.496 + (0.38 + 1.013 * sin(u)) * f * f,
          0.634,
        ])
      },
      labels: [tag('撞锤', striking, 1.347, 0, 0.172, -1), tag('钟体', g, x, 0.69, 0.91)],
    }
  }
)
export default [bent, slideValve, cradle, bell]
