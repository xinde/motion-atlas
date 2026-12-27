import {
  PI,
  TAU,
  sin,
  cos,
  acos,
  abs,
  mod,
  sqrt,
  clamp,
  smooth,
  xy,
  dist,
  angle,
  round,
  deg,
  model,
  range,
  pick,
  group,
  arm,
  post,
  bench,
  box,
  rodY,
  rodX,
  ring,
  sector,
  turned,
  pin,
  bore,
  disc,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
  glass,
  water,
  teal,
} from '../lib/solid.js'
import { flow, socket, visual, pipe } from '../lib/flow.js'
import { barrel, bandY } from '../lib/pumps.js'

const sluice = model(
  463,
  '水力',
  '双扇自动冲沙闸',
  '水位升高 → 闸门联动',
  '水位升高，上扇闸门向下游倾倒，底端同时把下扇闸门推向上游。靠近河床的开口由此增大。',
  '上下门轴错开少许。为看清接触处，用上扇底端的圆头沿下扇平面滑动，反求下扇转角。水位只是动作信号，未模拟水压与阻力的平衡。',
  [range('最大倾角', 19, 49, 1, 41, '°'), range('下门臂长', 0.671, 1.073, 0.003, 0.857)],
  (g, [v, L]) => {
    const y = 0.956,
      A = [0, y],
      B = [-0.28, y - 0.924 - L],
      h = B[1] - 0.774
    bench(g, h, 6.479, 4.469)
    for (const P of [A, B]) post(g, ...P, h, ...(P === A ? [-1.846, 1.241] : [-1.413, 1.244]))
    const upper = group(g, ...A),
      lower = group(g, ...B)
    for (const [item, m, above, below] of [
      [upper, orange, 1.544, 0.924],
      [lower, iron, L + 0.395, 0.731],
    ]) {
      ring(item, dark, 0, 0, 0, 0.181, bore, 2.275)
      for (const [s, l] of [
        [1, above],
        [-1, below],
      ])
        box(item, m, 0, ((l + 0.126) / 2) * s, 0, 0.212, l - 0.118, 2.126, 0.017)
    }
    disc(upper, brass, 0, -0.924, 0, 0.167, 2.234)
    const high = visual(box(g, water, -1.841, 0, 0, 2.412, 1, 2.239, 0.013))
    const lowerStream = flow(
      g,
      [
        [-2.927, h + 0.117, 0.276],
        [-0.941, h + 0.117, 0.276],
        [0.971, h + 0.109, 0.276],
        [2.876, h + 0.107, 0.276],
      ],
      { count: 18, fill: 0.067 }
    )
    const curve = flow(
      g,
      u => [
        -2.872 + 5.818 * u,
        h + high.scale.y - 0.084 - 1.848 * smooth(clamp((u - 0.563) / 0.433, 0, 1)),
        0.043,
      ],
      { count: 19 }
    )
    return {
      move(t) {
        const f = 0.5 - 0.5 * cos(t)
        const a = v * deg * smooth(clamp((f - 0.268) / 0.724, 0, 1))
        upper.rotation.z = -a
        const end = xy(...A, 0.924, -PI / 2 - a)
        lower.rotation.z = angle(B, end) - acos(0.28 / dist(B, end))
        high.scale.y = 2.183 + f * 1.826
        high.position.y = h + high.scale.y / 2
        curve(t * 2, f > 0.644)
        lowerStream(t * 3, a > 0.443)
      },
      labels: [tag('上扇闸门', upper, 0, 0.92, 1.114), tag('接触圆头', upper, 0, -0.924, 1.148, -1)],
    }
  },
  { angle: 144 }
)

const fountain = model(
  464,
  '水力',
  '希罗喷泉',
  '水位差 → 空气传压喷水',
  '上盘的水沿右管流到底瓶，压缩空气。空气经另一根管子进入中瓶，把水挤进中央喷管。',
  '右侧下水管与左侧通气管承担不同作用。中瓶水位逐渐下降，能量来自水的重力势能。中瓶排空后喷泉停止，演示末段回到加水状态以便重复观察。',
  [range('初始储水量', 42, 83, 1, 68, '%'), range('容器半径', 0.869, 1.391, 0.003, 1.166)],
  (g, [v, r]) => {
    const h = -2.638
    bench(g, h, 4.831, 3.814)
    const layers = []
    for (const Y of [-1.746, 0.022]) {
      bandY(g, glass, 0, Y, 0, r, r - 0.031, 1.469)
      for (const i of [-1, 1]) {
        rodY(g, steel, 0, Y + i * 0.729, 0, r + 0.063, 0.107)
        bandY(g, dark, 0, Y + i * 0.674, 0, r + 0.076, r, 0.096)
      }
      layers.push(visual(rodY(g, water, 0, Y, 0, r - 0.047, 1)))
    }
    rodY(g, dark, 0, h + 0.079, 0, r + 0.161, 0.158)
    for (const i of [-1, 1]) rodY(g, iron, i * r, 0.058, -0.539, 0.099, 3.282)
    rodY(g, brass, 0, 1.516, 0, r + 0.197, 0.101)
    bandY(g, steel, 0, 1.714, 0, r + 0.216, r + 0.144, 0.439)
    visual(rodY(g, water, 0, 1.687, 0, r + 0.14, 0.219))
    const x = 0.664 * r
    const fill = [
      [x, 1.675, 0],
      [r + 0.481, 1.395, 0],
      [r + 0.499, -1.662, 0],
      [0.879 * r, -1.995, 0],
    ]
    const air = [
      [-x, -1.224, 0],
      [-r - 0.268, -0.947, 0],
      [-r - 0.219, 0.392, 0],
      [-x, 0.534, 0],
    ]
    const duct = [
      [0, -0.479, 0],
      [0, 0.467, 0],
      [0, 2.177, 0],
    ]
    const streams = [fill, air, duct].map((pts, j) => {
      pipe(g, pts, 0.118, glass)
      return flow(g, pts, { count: 11, r: 0.046, fill: j === 1 ? 0 : 0.061 })
    })
    socket(g, 0, 2.179, 0, 0.123)
    const sprays = Array.from({ length: 7 }, (_, i) =>
      flow(
        g,
        u => [
          u * 0.824 * cos((TAU * i) / 7),
          2.21 + 3.214 * u * (1 - u) - 0.463 * u,
          0.824 * u * sin((TAU * i) / 7),
        ],
        { count: 10, r: 0.032 }
      )
    )
    return {
      move(t) {
        const q = mod(t) / TAU,
          u = clamp(q / 0.851, 0, 1) - smooth(clamp((q - 0.89) / 0.11, 0, 1))
        layers.forEach((o, i) => {
          o.scale.y = 0.099 + v * 0.0128 * (i ? 1 - u : u)
          o.position.y = (i ? -0.634 : -2.407) + o.scale.y / 2
        })
        for (const f of [...streams, ...sprays]) f(t * 3, q < 0.851)
      },
      labels: [tag('储水瓶', g, -r, 0.334, 0.191, -1), tag('下水管', g, r + 0.498, 0.119, 0.084)],
    }
  },
  { angle: 135 }
)

const press = model(
  [466, 467],
  '水力',
  '液压增力装置',
  '小活塞长行程 → 大活塞短行程',
  '小活塞压下，等体积的液体推动面积更大的活塞。输出力变大，输出端走过的距离相应缩短。',
  '两端压强相等时，理想增力倍数等于面积比，也就是直径比的平方。切换到千斤顶，固定的是柱塞，带托爪的外套向上移动。动画展示一次压送和回流，忽略液体压缩与摩擦。',
  [
    pick('装配', ['液压机', '移动套筒千斤顶']),
    range('活塞直径比', 1.5, 3.5, 0.1, 2.2, '×'),
    range('压入行程', 0.876, 1.656, 0.003, 1.467),
  ],
  (g, [jack, k, d]) => {
    const h = -2.419,
      x = -1.643,
      X = 1.117,
      r = 0.219,
      R = k * r,
      B = h + 0.297,
      Y = B + 0.386
    bench(g, h, 6.641, 3.604)
    barrel(g, x, Y + d / 2, 0, r, d + 0.563)
    rodY(g, dark, x, h + 0.204, 0, r + 0.182, 0.408)
    const plunger = group(g, x)
    rodY(plunger, orange, 0, 0, 0, r - 0.014, 0.209)
    rodY(plunger, steel, 0, 1.147, 0, 0.09, 2.289)
    rodX(plunger, dark, 0, 2.263, 0, 0.111, 0.923)
    const channel = [
      [x, B + 0.201, 0],
      [x + 0.561, B + 0.201, 0],
      [X - 0.237, B + 0.201, 0],
      [X, B + 0.201, 0],
    ]
    pipe(g, channel, 0.115)
    const stream = flow(g, channel, { fill: 0.075, count: 11, r: 0.043 })
    const q = group(g, X)
    rodY(g, dark, X, h + 0.158, 0, R + 0.228, 0.316)
    if (jack) {
      rodY(g, steel, X, B + 0.891, 0, R, 1.743)
      barrel(q, 0, B + 1.144, 0, R + 0.023, 1.59)
      rodY(q, orange, 0, B + 2.097, 0, R + 0.186, 0.319)
      box(q, brass, R + 0.344, B + 0.498, 0, 0.618, 0.217, 0.664)
      box(q, brass, R + 0.627, B + 0.572, 0, 0.148, 0.311, 0.701)
    } else {
      barrel(g, X, B + 0.817, 0, R, 1.628)
      rodY(q, brass, 0, Y + 0.021, 0, R - 0.011, 0.223)
      rodY(q, steel, 0, Y + 0.922, 0, R * 0.739, 1.701)
      rodY(q, orange, 0, Y + 1.822, 0, R + 0.209, 0.189)
      for (const i of [-1, 1]) rodY(g, iron, X + i * 1.24, -0.388, 0, 0.104, 4.035)
      box(g, dark, X, 1.673, 0, 2.786, 0.293, 1.456)
    }
    const yellow = visual(rodY(g, water, x, Y, 0, r - 0.017, 1))
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t)
        plunger.position.y = Y + d * (1 - u)
        q.position.y = (d * u) / (k * k)
        yellow.position.y = B + 0.202 + (d * (1 - u)) / 2
        yellow.scale.y = 0.165 + d * (1 - u)
        stream(4 * TAU * u)
      },
      labels: [
        tag('小柱塞', plunger, 0, 0.27, 0.139, -1),
        tag(jack ? '移动外套' : '压台', q, 0, jack ? B + 2.09 : Y + 1.876, R + 0.179),
      ],
      metric: '理想增力 ' + round(k * k) + ' 倍 · 输出行程 ' + round(d / (k * k), 3),
    }
  },
  {
    aliases: { 466: '液压机', 467: '液压千斤顶' },
    presets: { 467: [1, 1.7, 1.488] },
    keywords: '千斤顶 帕斯卡 液压压机',
  }
)

const main = model(
  468,
  '水力',
  '铰接式输水管',
  '铰链转动 → 管线俯仰',
  '相邻的两段硬管装在各自的刚性框架里。框架绕水平铰轴转动，球形接头允许两段管线改变夹角。',
  '把模型转到侧面，观察两侧短销轴与管道中心线的交点。两枚轴销都停在球腔以外，流道保持连通。球面密封用剖开的承座表示。',
  [range('允许弯角', 9, 39, 1, 27, '°'), range('管道半径', 0.241, 0.439, 0.003, 0.352)],
  (g, [v, r]) => {
    const h = -2.645,
      L = 3.171
    bench(g, h, 7.379, 3.997)
    const fixed = group(g),
      flex = group(g)
    for (const i of [-1, 1]) {
      const p = i === 1 ? fixed : flex
      const pipe = ring(
        p,
        i > 0 ? steel : orange,
        (i * (L + (i > 0 ? 0.654 : 0.463))) / 2,
        0,
        0,
        r + 0.112,
        r,
        L - (i > 0 ? 0.654 : 0.463)
      )
      pipe.rotation.y = PI / 2
      for (const x of [0.86, L - 0.351]) {
        ring(p, dark, i * x, 0, 0, r + 0.197, r + 0.091, 0.164).rotation.y = PI / 2
        for (const s of [-1, 1]) disc(p, iron, i * x, 0, (s * (0.751 + r)) / 2, 0.096, 0.748 - r)
      }
      for (const s of [-1, 1]) {
        const j = arm(p, i > 0 ? iron : brass, L - 0.073, s * (i > 0 ? 1.011 : 0.774), 0.207, 0.168, {
          holes: [[0, 0, bore]],
          flat: true,
        })
        j.rotation.z = i > 0 ? 0 : PI
        for (const x of [0.86, L - 0.351])
          pin(
            p,
            x * i,
            0,
            s > 0 ? 0.52 : -abs(j.position.z) - 0.085,
            s > 0 ? j.position.z + 0.085 : -0.52,
            0.072,
            s
          )
      }
    }
    for (const s of [-1, 1]) {
      pin(g, 0, 0, s < 0 ? -1.19 : 0.638, s < 0 ? -0.638 : 1.19, 0.104, s)
      sector(g, steel, 0, 0, s * 0.513, 0.643, 0.511, -PI * 0.559, PI * 0.559, 0.171)
    }
    const half = sqrt(0.636 ** 2 - (r + 0.023) ** 2)
    const section = Array.from({ length: 32 }, (_, i) => {
      const a = half * (i / 15.5 - 1)
      return [a, sqrt(0.636 ** 2 - a * a)]
    })
    turned(flex, teal, 0, 0, 0, section, r).rotation.y = PI / 2
    ring(fixed, brass, 0.694, 0, 0, r + 0.16, r, 0.128).rotation.y = PI / 2
    box(g, paint, 2.137, (h - r - 0.08) / 2, 0, 0.369, -r - 0.08 - h, 0.624)
    const jet = flow(
      g,
      u => {
        const x = L * (2 * u - 1),
          a = flex.rotation.z
        return x < 0 ? [x * cos(a), x * sin(a), 0] : [x, 0, 0]
      },
      { count: 21, r: 0.063 }
    )
    return {
      move(t) {
        flex.rotation.z = v * deg * sin(t)
        jet(t * 2)
      },
      labels: [tag('铰轴', g, 0, 0, 1.28, -1), tag('固定管', fixed, 1.804, 0.344, 0.204)],
    }
  },
  { keywords: '柔性管 球铰 接头' }
)

export default [sluice, fountain, press, main]
