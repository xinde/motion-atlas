import {
  T,
  PI,
  TAU,
  sin,
  cos,
  abs,
  mod,
  clamp,
  smooth,
  xy,
  place,
  round,
  deg,
  model,
  range,
  pick,
  group,
  post,
  bench,
  box,
  ball,
  strut,
  rodY,
  ring,
  pin,
  bore,
  disc,
  polygon,
  tube,
  mesh,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  paint,
  glass,
  water,
} from '../lib/solid.js'
import { pool, flow, visual, pipe, socket } from '../lib/flow.js'
import { wheel, vanes } from '../lib/runner.js'

const noria = model(
  [441, 442],
  '水泵',
  '提水筒车',
  '水轮转动 → 循环提水',
  '小桶在轮底浸入水中，升到高处再向水槽倾倒。切换装配，比较活动悬桶和固定水筒的姿态。',
  '波斯轮的弯曲叶板可把一部分水引向中心。轮缘另有悬桶，在高处触发翻转。筒车则把水筒直接固定在轮缘上，靠转轮本身改变倾角。水量与翻桶动作按转角示意。',
  [
    pick('桶的安装', ['铰接悬桶', '固定水筒']),
    range('桶数', 6, 12, 1, 8, ' 个'),
    range('轮半径', 1.436, 2.054, 0.003, 1.88),
  ],
  (g, [fixed, n, R]) => {
    const h = -R - 0.854
    bench(g, h, 2 * R + 2.425, 4.759)
    pool(g, 0, -R + 0.171, 0, R * 2 + 2.112, 3.462, 0.931)
    post(g, 0, 0, h, -1.417, 0.401)
    const p = group(g)
    wheel(p, R + 0.119, 6, -0.429, 0.151, iron, 0.163)
    wheel(p, R + 0.119, 6, 0.229, 0.126, steel, 0.145)
    ring(p, dark, 0, 0, -0.147, 0.31, bore, 0.874)
    vanes(p, fixed ? R - 0.268 : 0.282, R + 0.062, n, fixed ? -0.226 : 0.957, -0.11, 0.594, orange, 0.073)
    const buckets = [],
      r = 0.219
    for (let j = 0; j < n; j++) {
      const a = (TAU * j) / n
      const P = xy(0, 0, R, a),
        bin = group(g, ...P, 0.763)
      pin(p, ...P, 0.292, 0.504, 0.071, 0)
      ring(bin, brass, 0, 0, 0, r, 0.189, 0.482, 0.01).rotation.x = -PI / 2
      rodY(bin, dark, 0, -0.229, 0, r, 0.036)
      ring(bin, orange, 0, 0.217, 0, 0.239, 0.192, 0.051, 0.008).rotation.x = -PI / 2
      ring(bin, steel, 0, 0, -0.231, 0.116, 0.079, 0.096, 0.007)
      const fill = visual(rodY(bin, water, 0, 0, 0, 0.184, 0.392))
      buckets.push({ a, bin, fill })
    }
    const x = -R * 0.548,
      Y = R * 0.666
    box(g, iron, x - 0.291, Y, 1.453, 2.627, 0.128, 0.573)
    for (const i of [-1, 1]) box(g, brass, x - 0.289, Y + 0.038, 1.453 + i * 0.287, 2.625, 0.224, 0.072)
    box(g, dark, x - 0.929, (h + Y) / 2, 1.444, 0.218, Y - h, 0.324)
    const jet = flow(g, u => [x + 0.431 * (1 - u), Y + 0.142 + R * 0.231 * (1 - u * u), 0.814 + 0.659 * u], {
      count: 6,
      r: 0.039,
    })
    return {
      move(t) {
        p.rotation.z = t
        let pour = false
        for (const { bin, a, fill } of buckets) {
          const b = t + a,
            phase = mod(b + PI / 2)
          const tip = Math.exp(-((phase - 3.471) ** 2) / 0.083)
          place(bin, xy(0, 0, R, b), fixed ? b : tip * 2.169)
          fill.visible = phase < 3.519
          if (abs(phase - 3.519) < 0.208) pour = true
        }
        jet(t * 6, pour)
      },
      labels: [
        tag('提水桶', buckets[0].bin, 0.147, 0.193, 0.139),
        tag('出水槽', g, x - 0.534, Y + 0.121, 1.733, -1),
      ],
    }
  },
  {
    aliases: { 441: '波斯提水轮', 442: '河流提水筒车' },
    presets: { 442: [1, 12, 1.91] },
    keywords: '灌溉 筒车 水车',
  }
)

const archimedes = model(
  443,
  '水泵',
  '阿基米德螺旋泵',
  '斜轴旋转 → 沿轴提水',
  '水流推动低处的叶轮，带着整根斜筒转动。被螺旋隔开的水团留在各自的低处，逐圈向上移动。',
  '沿斜轴看，水团总在通道下侧。侧面看，通道转一圈，水团沿轴线前进一个螺距。这里采用原图的螺旋管形式，并把外筒做成透明剖视。',
  [range('螺旋圈数', 4, 9, 1, 6, ' 圈'), range('轴线仰角', 22, 48, 1, 34, '°')],
  (g, [n, angle]) => {
    const a = angle * deg,
      L = 5.289,
      X = cos(a),
      Y = sin(a),
      h = -(L / 2 + 0.338) * Y - 1.626
    bench(g, h, 8.463, 3.712)
    pool(g, 1.567, h + 1.313, 0, 4.863, 3.216, 1.216)
    const frame = group(g)
    frame.rotation.z = PI / 2 - a
    const shaft = group(frame)
    shaft.rotation.x = -PI / 2
    const p = group(shaft)
    disc(p, steel, 0, 0, 0, 0.163, L + 0.984)
    const R = 0.457
    const path = u => [R * cos(-TAU * n * u), R * sin(-TAU * n * u), L * (u - 0.5)]
    tube(
      p,
      brass,
      Array.from({ length: n * 35 + 1 }, (_, i) => path(i / (n * 35))),
      0.096
    )
    ring(p, glass, 0, 0, 0, 0.589, 0.564, L)
    for (const i of [-1, 1]) {
      ring(p, iron, 0, 0, (i * L) / 2, 0.611, 0.16, 0.113)
      const d = i * (L / 2 + 0.389)
      ring(shaft, dark, 0, 0, d, 0.28, 0.18, 0.193)
      const x = -d * X,
        y = d * Y
      box(g, paint, x, (h + y) / 2, -0.927, 0.229, y - h, 0.254)

      disc(g, iron, x, y, -0.67, 0.121, 0.818)
    }
    const w = group(p, 0, 0, -L / 2 + 0.48)
    ring(w, iron, 0, 0, 0, 0.714, 0.554, 0.521)
    vanes(w, 0.679, 1.236, 11, 0.161, 0, 0.537, orange, 0.064)
    ring(w, steel, 0, 0, 0.256, 1.245, 1.124, 0.072)
    const packets = Array.from({ length: n }, () => visual(ball(shaft, water, -R, 0, 0, 0.152)))
    const input = flow(
      g,
      [
        [2.316, h + 1.255, -1.499],
        [2.036, h + 1.299, 0],
        [1.951, h + 1.281, 1.458],
      ],
      { count: 10 }
    )
    const outlet = flow(g, u => [(-L * X) / 2 - R * Y - u * 0.491, (L * Y) / 2 - R * X - u * u * 1.384, 0.1], {
      count: 8,
    })
    return {
      move(t) {
        p.rotation.z = t
        packets.forEach((v, j) => (v.position.z = L * ((j + mod((t - PI) / TAU, 1)) / n - 0.5)))
        input(t * 3)
        outlet(t * 3, sin(t - PI / 2) > 0)
      },
      labels: [tag('螺旋管', p, -R, 0, L * 0.261, -1), tag('驱动叶轮', w, 0.921, 0, 0.271)],
      metric: '每转提升高度 ' + round((L * Y) / n),
    }
  },
  { keywords: '螺杆 提水 阿基米德' }
)

const ram = model(
  444,
  '水泵',
  '水锤泵',
  '低水头来流 → 脉动提水',
  '泄水阀突然关闭，来水的惯性使管内压力升高，顶开输水阀。少量水进入空气室后被持续压向上方。',
  '先观察右边的泄水阀，再看空气室下方的单向阀。前者关闭后后者短暂开启，空气室缓冲压力波动。演示只给出先后次序，喷高不代表实际扬程。',
  [range('关阀相位', 130, 240, 1, 184, '°'), range('阀门开度', 0.116, 0.263, 0.003, 0.203)],
  (g, [delay, w]) => {
    const h = -2.333,
      X = 0.564,
      Y = -1.386
    bench(g, h, 7.595, 3.135)
    box(g, paint, -2.696, (h + 1.149) / 2, -0.348, 0.282, 1.149 - h, 0.433)
    pool(g, -2.709, 1.546, 0, 1.389, 1.238, 0.581)
    const run = [
      [-2.595, 1.132, 0],
      [-2.595, 0.074, 0],
      [-2.591, -1.546, 0],
      [-2.409, -1.848, 0],
      [-0.645, -1.847, 0],
      [2.26, -1.847, 0],
      [2.537, -1.689, 0],
      [2.537, Y, 0],
    ]
    pipe(g, run, 0.191)
    visual(pipe(g, run, 0.143, water))
    const inlet = flow(g, run, { r: 0.061, count: 19 })
    const gate = group(g, X, Y, 0),
      waste = group(g, 2.537, Y, 0)
    for (const [x, valve, s] of [
      [X, gate, 1],
      [2.537, waste, -1],
    ]) {
      rodY(g, glass, x, -1.611, 0, 0.181, 0.573)
      socket(g, x, Y, 0, 0.165, 'y', dark)
      rodY(valve, brass, 0, 0, 0, 0.201, 0.086)
      if (s > 0) rodY(valve, steel, 0, 0.232, 0, 0.051, 0.448)
      box(g, dark, x, h + 0.119, 0, 0.453, 0.238, 0.385)
    }
    rodY(waste, bright, 0, 0.384, 0, 0.054, 1.161)
    ball(waste, orange, 0, 0.971, 0, 0.188)
    ball(g, glass, X, -0.119, 0, 0.882)
    rodY(g, glass, X, -1.015, 0, 0.252, 0.959)
    ring(g, dark, X, -0.955, 0, 0.443, 0.214, 0.148).rotation.x = -PI / 2
    ring(g, bright, X, -0.103, 0, 0.925, 0.864, 0.069).rotation.x = -PI / 2
    const level = visual(ball(g, water, X, -0.449, 0, 0.726))
    rodY(g, iron, X, 0.731, 0, 0.119, 1.838)
    socket(g, X, 1.636, 0, 0.141)
    const rising = flow(
      g,
      [
        [X, -1.788, 0],
        [X, -1.104, 0],
        [X, 0.35, 0],
        [X, 1.669, 0],
      ],
      { count: 16 }
    )
    const jet = flow(g, u => [X + 0.897 * u, 1.656 + 4 * u * (1 - u), 0], { count: 18, fill: 0.048 })
    const spill = flow(g, u => [2.636 + 0.592 * u, Y + 0.411 * sin(u * PI) - 0.588 * u, 0], { count: 8 })
    return {
      move(t) {
        const a = mod(t - delay * deg),
          b = smooth(clamp(a / 0.19, 0, 1)) * smooth(clamp((1.962 - a) / 0.376, 0, 1))
        const pressure = sin(PI * clamp((a - 0.183) / 1.373, 0, 1)) ** 2
        waste.position.y = Y - 0.104 - w * (1 - b)
        gate.position.y = Y + 0.104 + w * pressure
        level.scale.y = 0.584 + 0.196 * pressure
        level.position.y = -0.448 + pressure * 0.071
        spill(3 * t, b < 0.55)
        inlet(t * 3)
        rising(3 * t, pressure > 0.027)
        jet(t * 3)
      },
      labels: [tag('空气室', g, X - 0.391, 0.314, 0.456, -1), tag('泄水阀', waste, 0, 0.931, 0.211)],
    }
  },
  { keywords: '水击泵 液压冲击' }
)

const column = model(
  [445, 446],
  '水泵',
  '振荡水柱',
  '连续落水 → 水位起伏',
  '下管中的圆盘把水冲向四周。水锥逐渐堆高，暂时阻碍上管出水，水位随之上升，水锥散开时又回落。',
  '图 445 与 446 是同一装置的两个瞬间。中间的圆盘、管壁与底座都固定，运动的只有水。模型按原书描述演示水锥形成和消散，未求解实际流场。',
  [range('圆盘半径', 0.479, 0.902, 0.003, 0.737), range('水锥高度', 0.746, 1.409, 0.003, 1.148)],
  (g, [r, H]) => {
    const h = -2.484
    bench(g, h, 5.172, 3.218)
    const upper = 1.023
    ring(g, glass, 0, 1.326, 0, 0.452, 0.407, 2.956).rotation.x = -PI / 2
    ring(g, glass, 0, -1.299, 0, 1.237, 1.176, 2.174).rotation.x = -PI / 2
    for (const y of [-2.367, -0.241]) ring(g, iron, 0, y, 0, 1.31, 1.144, 0.166).rotation.x = -PI / 2
    ring(g, steel, 0, -0.183, 0, 1.193, 0.412, 0.09).rotation.x = -PI / 2
    rodY(g, iron, 0, -1.811, 0, 0.126, 1.34)
    rodY(g, orange, 0, -1.185, 0, r, 0.105)
    rodY(g, dark, 0, h + 0.051, 0, 1.25, 0.112)
    pipe(
      g,
      [
        [-2.365, 1.912, 0],
        [-1.168, 1.922, 0],
        [-0.422, 1.922, 0],
      ],
      0.199,
      steel
    )
    socket(g, 0, 2.757, 0, 0.472)
    pipe(
      g,
      [
        [1.164, -2.051, 0],
        [1.839, -2.051, 0],
        [2.302, -2.051, 0],
      ],
      0.214,
      steel
    )
    const cone = visual(mesh(g, new T.CylinderGeometry(0.16, r - 0.014, 1, 42), water))
    const head = visual(rodY(g, water, 0, upper, 0, 0.391, 1))
    const main = flow(
      g,
      [
        [0, -0.069, 0],
        [0, -0.856, 0],
        [0.211, -1.092, 0],
        [r, -1.067, 0],
        [r + 0.212, -1.856, 0],
        [1.121, -2.019, 0],
        [2.246, -2.041, 0],
      ],
      { count: 19, fill: 0.092 }
    )
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t),
          v = 0.067 + H * u
        cone.scale.y = v
        cone.position.y = -1.124 + v / 2
        const a = 2.074 + 0.667 * u * u
        head.scale.y = a
        head.position.y = a / 2 - 0.133
        main(t * 2 + sin(t))
      },
      labels: [tag('水柱', head, 0.296, 0.338, 0.183, -1), tag('分流盘', g, r * 0.821, -1.184, 0.367)],
    }
  },
  { aliases: { 445: '振荡水柱 · 下降', 446: '振荡水柱 · 壅高' }, angles: { 445: 14, 446: 180 }, angle: 15 }
)

const ferry = model(
  447,
  '船舶',
  '系缆横渡船',
  '水流 → 圆弧横渡',
  '缆绳把船系在上游。改变船和水流之间的夹角，水流会把船推向另一岸，船始终沿以锚点为圆心的弧线移动。',
  '从俯视角看，锚点与船首之间的距离恒定。舵角在接近岸边时反转。船体姿态和行进速度按周期给定，用来说明缆绳约束下的横渡路线。',
  [range('缆绳长度', 2.333, 3.539, 0.003, 3.014), range('横渡半角', 18, 39, 1, 32, '°')],
  (g, [L, v]) => {
    const h = -0.682,
      x = -2.78
    bench(g, h, 7.862, 7.189)
    pool(g, 0, -0.141, 0, 7.51, 6.868, 0.448)
    rodY(g, iron, x, -0.207, 0, 0.13, 0.932)
    ring(g, brass, x, 0.239, 0, 0.194, 0.125, 0.163).rotation.x = -PI / 2
    const p = group(g)
    const body = group(p)
    body.rotation.x = -PI / 2
    polygon(
      body,
      orange,
      [
        [0, 0],
        [0.466, 0.437],
        [1.869, 0.398],
        [2.269, 0.174],
        [2.269, -0.174],
        [1.869, -0.398],
        [0.466, -0.437],
      ],
      -0.082,
      0.337
    )
    polygon(
      body,
      iron,
      [
        [0.179, 0],
        [0.557, 0.354],
        [1.837, 0.322],
        [2.185, 0.098],
        [2.185, -0.098],
        [1.837, -0.322],
        [0.557, -0.354],
      ],
      0.092,
      0.036
    )
    for (const i of [0.655, 1.311]) box(p, brass, i, 0.179, 0, 0.301, 0.141, 0.689)
    rodY(p, bright, 0, 0.111, 0, 0.061, 0.313)
    const cable = strut(g, dark, [x, 0.244, 0], [0, 0.244, 0], 0.041)
    const rudder = group(p, 2.339, 0, 0)
    box(rudder, dark, 0.259, -0.174, 0, 0.493, 0.399, 0.069)
    rodY(rudder, bright, 0, 0, 0, 0.052, 0.488)
    box(p, steel, 2.223, 0.124, 0, 0.105, 0.084, 0.163)
    ring(p, brass, 2.339, 0.124, 0, 0.087, 0.06, 0.108, 0.006).rotation.x = -PI / 2
    const streams = Array.from({ length: 9 }, (_, i) =>
      flow(
        g,
        [
          [-3.735, -0.118, (i - 4) * 0.732],
          [3.736, -0.118, (i - 4) * 0.732],
        ],
        { count: 9, r: 0.042 }
      )
    )
    return {
      move(t) {
        const a = v * deg * sin(t),
          u = 0.302 * cos(t)
        p.position.set(x + L * cos(a), 0, L * sin(a))
        p.rotation.y = u
        rudder.rotation.y = -1.984 * u
        cable.join(
          [x + 0.207 * cos(a), 0.244, 0.207 * sin(a)],
          [p.position.x - 0.066 * cos(a), 0.244, p.position.z - 0.066 * sin(a)]
        )
        for (const s of streams) s(2 * t)
      },
      labels: [tag('锚点', g, x, 0.257, 0, -1), tag('船舵', rudder, 0.271, 0, 0.021)],
      metric: '船首横渡距离 ' + round(2 * L * sin(v * deg)),
    }
  },
  { keywords: '轮渡 摆渡' }
)
export default [noria, archimedes, ram, column, ferry]
