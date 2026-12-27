import {
  T,
  PI,
  TAU,
  sin,
  cos,
  asin,
  sqrt,
  max,
  xy,
  face,
  place,
  model,
  range,
  pick,
  group,
  arm,
  post,
  bench,
  box,
  ball,
  rodY,
  rodX,
  ring,
  turned,
  pin,
  bore,
  disc,
  plate,
  hole,
  tube,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
  glass,
  water,
} from '../lib/solid.js'
import { flow, pipe, visual, pool, socket, vapor } from '../lib/flow.js'
import { barrel, bandY, checkValve, diaphragm } from '../lib/pumps.js'
import { connecting } from '../lib/linkage.js'
import { sleeve } from '../lib/cylinder.js'

const airPump = model(
  473,
  '气动',
  '水封倒筒气泵',
  '筒体升降 → 吸气排气',
  '内筒倒扣在水里，上升时吸气，下降时把空气从顶部排出。筒口始终在水面以下，水起到活动密封的作用。',
  '观察上下两只止回阀。倒筒上行，筒内可用空间增大，进气管口上方的阀打开。下行时底阀关闭，顶部阀打开排气。原图的吊杆用上方摇梁表示。',
  [range('升降行程', 0.733, 1.378, 0.003, 1.153), range('内筒半径', 0.742, 1.066, 0.003, 0.946)],
  (g, [L, r]) => {
    const h = -2.515,
      R = r + 0.361
    bench(g, h, 5.949, 4.057)
    barrel(g, 0, -1.253, 0, R, 2.283)
    rodY(g, dark, 0, h + 0.074, 0, R + 0.177, 0.152)
    visual(rodY(g, water, 0, -1.381, 0, R - 0.011, 1.934))
    const b = group(g)
    sleeve(b, 0, -1.116, 0, r, r + 0.094, 2.208, orange, 1.897)
    bandY(b, brass, 0, -2.14, 0, r + 0.124, r, 0.128)
    const outlet = checkValve(b, 0.352, 0.043, 0, 0.114, 0.239)
    const lid = new T.Shape()
    lid.absarc(0, 0, r + 0.127, 0, TAU)
    hole(lid, 0.352, 0, 0.182)
    plate(b, steel, lid, 0, 0, 0, 0.139, 0.016).rotation.x = -PI / 2
    bandY(g, iron, -0.286, -1.221, 0, 0.176, 0.118, 2.343)
    const intake = checkValve(g, -0.286, -0.035, 0, 0.129, 0.232)
    const P = [-1.898, 2.456],
      D = 1.899,
      len = 1.011
    post(g, ...P, h, -0.892, 0.247)
    const rocker = arm(g, iron, D, 0, 0.169, 0.161, { bush: false })
    const tail = arm(g, dark, 0.911, 0, 0.187, 0.165, { holes: [[0, 0, bore]], flat: true })
    disc(tail, brass, 0.91, 0, 0.172, 0.155, 0.377)
    const link = connecting(g, brass, len, 0.319)
    rodY(b, iron, 0, 0.212, 0, 0.075, 0.287)
    pin(b, 0, 0.424, -0.081, 0.492)
    pin(rocker, D, 0, 0.074, 0.49)
    const incoming = flow(
      g,
      [
        [-0.286, -1.719, 0.184],
        [-0.286, -0.075, 0.164],
        [-0.286, 0.156, 0],
      ],
      { m: vapor }
    )
    const exhaust = flow(
      b,
      [
        [0.368, -0.123, 0],
        [0.382, 0.136, 0],
        [0.697, 0.823, 0],
      ],
      { m: vapor }
    )
    return {
      move(t) {
        const a = asin((L * sin(t)) / (2 * D)),
          A = xy(...P, D, a)
        place(rocker, P, a)
        place(tail, P, a + PI)
        const Y = A[1] - sqrt(len * len - A[0] ** 2)
        face(link, A, [0, Y])
        b.position.y = Y - 0.424
        const v = Math.tanh(6 * cos(t))
        intake.lift(max(v, 0))
        outlet.lift(max(-v, 0))
        incoming(t * 3, v > 0.031)
        exhaust(t * 3, v < -0.032)
      },
      labels: [tag('倒筒', b, r * 0.906, -1.02, 0.554), tag('进气阀', intake, 0, 0, 0.157, -1)],
    }
  }
)

const jetPump = model(
  [475, 476],
  '气动',
  '射流引水泵',
  '高速喷流 → 卷吸排水',
  '喷嘴朝排出管喷气，把周围的水卷入混合流。吸水管中的流体不断补进来，泵体内部没有往复零件。',
  '金色点代表动力气流，蓝色点代表被引入的水。切换单管和双管，可以看到两种汇流路径。流点沿预定路径移动，不代表实际流量或真空度。',
  [
    pick('吸入口', ['单管侧喷', '双管汇流']),
    range('喷嘴半径', 0.083, 0.185, 0.003, 0.125),
    range('喷流相对速度', 1, 4, 0.1, 2.2, '×'),
  ],
  (g, [dual, r, v]) => {
    const h = -2.761
    bench(g, h, 5.814, 3.476)
    pool(g, 0, h + 0.788, 0, 5.509, 2.918, 0.696)
    const body = turned(
      g,
      glass,
      0,
      0,
      0,
      [
        [-0.953, dual ? 0.766 : 0.369],
        [-0.724, 0.835],
        [-0.282, 0.849],
        [0.169, 0.642],
        [0.67, 0.347],
        [1.043, 0.29],
        [1.693, 0.417],
        [2.446, 0.477],
      ],
      0.265
    )
    body.rotation.x = -PI / 2
    socket(g, 0, 2.357, 0, 0.48)
    socket(g, 0, 0.921, 0, 0.324, 'y', dark)
    const paths = []
    for (const i of dual ? [-1, 1] : [0]) {
      const x = i * 1.142
      const points = [
        [x, -2.429, 0],
        [x, -1.633, 0],
        [x * 0.869, -1.243, 0],
        [i * 0.483, -0.877, 0],
        [i * 0.301, -0.388, 0],
        [i * 0.201, 0.331, 0.065],
        [0, 1.166, 0.015],
        [0.108 * i, 2.369, 0],
      ]
      paths.push(flow(g, points, { r: 0.057, fill: 0.086, count: 22 }))
      pipe(g, points.slice(0, 4), 0.257)
      socket(g, x, -2.286, 0, 0.269)
    }
    const steam = dual
      ? [
          [2.161, 0.584, 0],
          [1.829, 0.028, 0.44],
          [1.328, -0.427, 0.654],
          [0, -0.436, 0.264],
          [0, -0.048, 0],
        ]
      : [
          [2.326, -0.411, 0.191],
          [1.233, -0.411, 0.175],
          [0.243, -0.411, 0.076],
          [0, -0.278, 0],
          [0, -0.048, 0],
        ]
    tube(g, orange, steam, r + 0.072, true)
    box(g, dark, dual ? 2.121 : 2.236, dual ? -1.114 : -1.511, 0.094, 0.244, dual ? 3.294 : 2.393, 0.329)
    const jet = flow(
      g,
      [
        [0, -0.149, 0],
        [0, 1.147, 0],
        [0, 2.446, 0],
      ],
      { r: r * 0.731, count: 15, m: vapor }
    )
    return {
      move(t) {
        paths.forEach(f => f(t))
        jet(v * t)
      },
      labels: [
        tag('动力喷嘴', g, 0.292, -0.375, 0.213),
        tag('吸水管', g, dual ? -1.142 : 0, -1.619, 0.279, -1),
      ],
    }
  },
  {
    aliases: { 475: '单管喷射排水泵', 476: '双管蒸汽虹吸泵' },
    presets: { 476: [1, 0.125, 2.2] },
    keywords: '蒸汽喷射 引射器 虹吸',
  }
)

const trap = model(
  477,
  '配气',
  '膜盒式疏水阀',
  '感温膨胀 → 自动关阀',
  '蒸汽到达时，密封膜盒受热鼓起，推动阀芯关闭。凝结水聚集使膜盒冷却，阀芯下移排水。',
  '沿剖面看阀芯肩部和上方阀座之间的间隙。膜盒下表面抵在固定桥架上，膨胀时盒体向上移动。示例放大形变，用相位表示冷热交替。',
  [range('冷态阀隙', 0.115, 0.355, 0.003, 0.232), range('膜盒直径', 1.111, 1.747, 0.003, 1.51)],
  (g, [gap, D]) => {
    const h = -2.367
    bench(g, h, 4.221, 3.26)
    barrel(g, 0, 0, 0, 1.114, 2.221)
    bandY(g, iron, 0, 1.154, 0, 1.278, 0.342, 0.184)
    bandY(g, brass, 0, 0.994, 0, 0.627, 0.279, 0.146)
    bandY(g, dark, 0, 1.886, 0, 0.459, 0.334, 1.298)
    bandY(g, dark, 0, -1.159, 0, 1.232, 0.27, 0.188)
    bandY(g, iron, 0, -1.764, 0, 0.366, 0.254, 1.047)
    for (const i of [-1, 1]) box(g, paint, i * 0.788, (h - 1.216) / 2, 0, 0.268, -1.201 - h, 0.388)
    box(g, iron, 0, -0.931, 0, 2.25, 0.159, 0.326)
    const p = group(g)
    rodY(p, steel, 0, 0.731, 0, 0.408, 0.134)
    rodY(p, orange, 0, 0.387, 0, 0.193, 1.647)
    rodY(p, brass, 0, -0.314, 0, D / 2, 0.351)
    const film = diaphragm(p, 0, -0.491, 0, D / 2, orange, 0.11)
    rodY(g, steel, 0, -0.837, 0, 0.109, 0.103)
    const stream = flow(
      g,
      [
        [0.277, 1.781, 0],
        [0.282, 0.883, 0],
        [0.949, 0.527, 0],
        [0.934, -0.822, 0.165],
        [0.145, -1.131, 0.21],
        [0, -2.266, 0.132],
      ],
      { count: 17 }
    )
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t)
        p.position.y = 0.121 - gap * u
        film.lift(-0.786 + 0.491 - p.position.y)
        stream(t * 3, u > 0.187)
      },
      labels: [tag('阀座', g, 0.554, 0.984, 0.258), tag('感温膜盒', p, -D * 0.365, -0.314, 0.373, -1)],
    }
  }
)

const expanding = model(
  478,
  '配气',
  '管胀式疏水阀',
  '管长变化 → 出口开闭',
  '固定端不动，受热的长管朝塞头伸长，直到端口关闭。冷凝水使管子缩短，水便从球腔下方排走。',
  '用滑杆观察塞头与管口的间隙。右侧配重把塞头压向限位，改变限位位置会改变冷态开度。为了便于观察，热膨胀量经过放大。',
  [range('冷态间隙', 0.176, 0.563, 0.003, 0.398), range('热胀量', 0.239, 0.689, 0.003, 0.545)],
  (g, [gap, d]) => {
    const h = -1.828
    bench(g, h, 7.756, 3.53)
    const C = 0.646,
      x = -3.107
    ball(g, glass, C, 0, 0, 1.091)
    rodY(g, iron, C, h + 0.473, 0, 0.257, 0.946)
    for (const X of [x + 0.316, 2.008]) {
      box(g, dark, X, (h - 0.296) / 2, 0, 0.394, -0.296 - h, 0.472)
      ring(g, steel, X, 0, 0, 0.404, 0.26, 0.459).rotation.y = PI / 2
    }
    const line = ring(g, orange, x, 0, 0, 0.227, 0.144, 1)
    line.rotation.y = PI / 2
    const rod = rodX(g, iron, 1.407, 0, 0, 0.147, 1)
    const plug = disc(g, brass, C, 0, 0, 0.299, 0.136)
    plug.rotation.y = PI / 2
    post(g, 2.576, 0.765, h, -0.714, 0.516)
    const rocker = group(g, 2.576, 0.765, 0.238)
    arm(rocker, steel, 0.794, 0, 0.177, 0.136, { bush: false, holes: [[0, 0, bore]] }).rotation.z = -PI / 2
    arm(rocker, dark, 0.715, 0, 0.186, 0.159, { holes: [[0, 0, bore]] })
    ball(rocker, brass, 0.747, 0, 0, 0.235)
    const drain = flow(
      g,
      [
        [C - 0.327, 0, 0],
        [C, -0.277, 0.072],
        [C, -1.521, 0.277],
      ],
      { count: 9 }
    )
    return {
      move(t) {
        const dx = (d * (1 - cos(t))) / 2,
          end = C - gap + dx,
          X = max(C, end)
        line.scale.z = end - x
        line.position.x = (x + end) * 0.5
        plug.position.x = X + 0.077
        rod.position.x = (X + 2.651) / 2
        rod.scale.z = 2.329 - X
        rocker.rotation.z = asin((X - C) / 0.794)
        drain(3 * t, end < C - 0.025)
      },
      labels: [tag('膨胀管', line, 0, 0, 0, -1), tag('塞头', plug, 0, 0.246, 0.067)],
    }
  }
)
export default [airPump, jetPump, trap, expanding]
