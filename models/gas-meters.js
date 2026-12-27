import {
  T,
  PI,
  TAU,
  sin,
  cos,
  asin,
  sqrt,
  xy,
  face,
  place,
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
  pin,
  pulley,
  bore,
  disc,
  plate,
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
import { flow, visual, pipe, vapor } from '../lib/flow.js'
import { bandY, barrel, bellows } from '../lib/pumps.js'
import { sleeve } from '../lib/cylinder.js'
import { cord } from '../lib/bands.js'
import { connecting } from '../lib/linkage.js'
import { vanes } from '../lib/runner.js'

const gasometer = model(
  [479, 480],
  '气动',
  '湿式储气柜',
  '进出气 → 钟罩升降',
  '下面开口的钟罩浸在水槽里。进气时罩子升高，放气时下降。水面封住罩子下端，让容积可以改变。',
  '配重式用两根越过滑轮的绳子平衡一部分罩重。导管式改用同轴套管限制方向。切到正面看进出气管口，它们始终高于水面、低于钟罩顶部。',
  [
    pick('结构', ['双侧配重', '中央导向管']),
    range('升降行程', 0.71, 1.505, 0.003, 1.283),
    range('钟罩半径', 0.854, 1.292, 0.003, 1.163),
  ],
  (g, [tubeGuide, H, r]) => {
    const h = -2.696,
      R = r + 0.333
    bench(g, h, 6.678, 4.328)
    barrel(g, 0, -1.423, 0, R, 2.291)
    rodY(g, dark, 0, h + 0.095, 0, R + 0.152, 0.189)
    visual(rodY(g, water, 0, -1.486, 0, R - 0.017, 2.037))
    const b = group(g)
    sleeve(b, 0, -1.175, 0, r, r + 0.071, 2.35, steel, 1.794)
    bandY(b, orange, 0, -2.309, 0, r + 0.103, r, 0.115)
    bandY(b, orange, 0, 0, 0, r + 0.144, tubeGuide ? 0.242 : 0.093, 0.168)
    const jets = []
    for (const i of [-1, 1]) {
      rodY(g, i < 0 ? brass : iron, i * 0.533, -1.361, 0, 0.111, 2.386)
      jets.push(
        flow(
          g,
          [
            [i * 0.533, -0.171, 0],
            [i * 0.533, 0.063, 0.11],
            [i * 0.496, 0.167, 0.259],
          ],
          { m: vapor, r: 0.05, count: 5 }
        )
      )
    }
    const balances = []
    if (tubeGuide) {
      rodY(g, bright, 0, 0.015, 0, 0.152, 5.19)
      bandY(b, dark, 0, 0.117, 0, 0.263, 0.166, 1.133)
      rodY(g, iron, 0, 2.615, 0, 0.411, 0.149)
    } else
      for (const i of [-1, 1]) {
        const x = i * (r + 0.496),
          Y = 2.617,
          R = 0.358
        post(g, x, Y, h, -1.857, 0.316)
        const pulleyWheel = pulley(g, x, Y, 0, R - 0.043, iron, 0.402, 0)
        const line = cord(g, dark, 0.034, 96)
        const weight = group(g, x + i * R)
        rodY(weight, dark, 0, -0.221, 0, 0.229, 0.439)
        rodY(weight, brass, 0, -0.253, 0, 0.252, 0.176)
        box(b, brass, x - i * R, 0, 0, 0.184, 0.131, 0.203)
        balances.push(y => {
          weight.position.y = 2.079 - y
          pulleyWheel.rotation.z = (-i * y) / R
          line.wrap(
            [
              [x - i * R, y + 0.086, 0],
              [x, Y, -i * (R - 0.043)],
              [x + i * R, weight.position.y, 0],
            ],
            0
          )
        })
      }
    return {
      move(t) {
        const y = 0.224 + (H * (1 + sin(t))) / 2
        b.position.y = y
        balances.forEach(f => f(y))
        jets[0](2 * t, cos(t) > 0)
        jets[1](-2 * t, cos(t) < 0)
      },
      labels: [tag('钟罩', b, -r + 0.13, -0.431, 0.56, -1), tag('水槽', g, R, -1.211, 0.252)],
      metric: '容积变化约 ' + round(PI * r * r * H),
    }
  },
  { aliases: { 479: '配重式储气柜', 480: '导管式储气柜' }, presets: { 480: [1, 1.283, 1.163] } }
)

const wet = model(
  481,
  '气动',
  '湿式气体流量计',
  '分室进气 → 转数计量',
  '转鼓有若干个容积相同的气室。气体轮流顶开各室内的水，气室转过上方后再重新进水。',
  '水面略高于轴心，使各室轮流形成水封。观察进气口附近的弯叶，再调整气室数量。完整转过一周，各室都完成一次充气和排气。',
  [range('气室数量', 3, 6, 1, 4, ' 室'), range('水面高于轴心', 0.066, 0.339, 0.003, 0.192)],
  (g, [n, level]) => {
    const R = 1.882,
      h = -2.513
    bench(g, h, 5.38, 3.605)
    post(g, 0, 0, h, -1.323, 0.836)
    ring(g, iron, 0, 0, 0, R + 0.282, R + 0.116, 1.348)
    ring(g, dark, 0, 0, -0.663, R + 0.139, bore, 0.111)
    disc(g, glass, 0, 0, 0.671, R + 0.11, 0.054)
    for (const i of [-1, 1]) box(g, paint, i * 0.886, h + 0.36, 0, 0.271, 0.72, 0.674)
    const drum = group(g)
    ring(drum, steel, 0, 0, -0.462, R, bore, 0.156)
    vanes(drum, 0.249, R, n, -1.18, 0.036, 0.894, orange, 0.068)
    ring(drum, bright, 0, 0, 0.481, R, R - 0.054, 0.082)
    ring(drum, brass, 0, 0, 0.02, 0.217, bore, 1.026)
    const s = new T.Shape(),
      a = asin(level / (R + 0.064))
    s.absarc(0, 0, R + 0.064, PI - a, TAU + a)
    s.closePath()
    visual(plate(g, water, s, 0, 0, 0, 1.164, 0.009))
    const air = flow(
      g,
      [
        [0, level, 0],
        [-0.08, 0.46, 0.027],
        [-0.264, 0.931, 0.041],
        [-0.341, 1.662, 0.116],
      ],
      { count: 10, m: vapor }
    )
    return {
      move(t) {
        drum.rotation.z = t
        air(t * n)
      },
      labels: [tag('转鼓', drum, 1.416, 0.323, 0.546), tag('水封', g, -1.188, level, 0.648, -1)],
    }
  }
)

const regulator = model(
  482,
  '调速',
  '气压反馈调节器',
  '气压变化 → 反向节流',
  '大罩感受压力，抬升时带动另一端的小阀罩下沉。阀口逐渐被液面遮住，使流量减小。',
  '两只罩子用摇梁连接。大罩上升时小罩下降，压力降低后动作反过来。液面用蓝色表示。调节杠杆比例，比较同一压力端行程对应的阀口位移。',
  [range('阀侧力臂', 0.857, 1.574, 0.003, 1.256), range('摇梁摆幅', 9, 19, 1, 14, '°')],
  (g, [D, v]) => {
    const h = -2.369,
      Y = 1.889,
      L = 1.014,
      W = 1.635
    bench(g, h, 6.847, 3.993)
    post(g, 0, Y, h, -1.583, 0.509)
    const beam = arm(g, orange, W + D, 0.265, 0.171, 0.149, {
      holes: [
        [0, 0, bore],
        [W, 0, bore],
        [W + D, 0, bore],
      ],
      flat: true,
      bush: false,
    })
    const groups = [-W, D].map((x, j) => {
      const r = j ? 0.423 : 0.891
      barrel(g, x, h + 0.951, 0, r + 0.219, 1.737)
      rodY(g, dark, x, h + 0.125, 0, r + 0.336, 0.25)
      visual(rodY(g, water, x, -1.353, 0, r + 0.207, 1.601))
      rodY(g, steel, x, -1.346, 0, 0.144, 1.902)
      const top = group(g, x)
      sleeve(top, 0, -0.714, 0, r - 0.128, r, 1.428, j ? brass : steel, j ? 0.613 : 1.638)
      rodY(top, iron, 0, 0, 0, r + 0.041, 0.113)
      rodY(top, steel, 0, 0.253, 0, 0.066, 0.402)
      ring(top, brass, 0, 0.552, 0, 0.173, bore, 0.193)
      pin(top, 0, 0.552, -0.147, 0.606)
      pin(beam, j ? W + D : 0, 0, -0.114, 0.345)
      const link = connecting(g, dark, L, 0.449)
      const jet = flow(
        g,
        [
          [x, -1.991, 0.249],
          [x, -0.596, 0.237],
          [x, -0.238, 0],
        ],
        { m: vapor, count: 8 }
      )
      return { x, top, link, jet }
    })
    return {
      move(t) {
        const a = v * deg * sin(t)
        place(beam, xy(0, Y, -W, a), a)
        for (const { x, top, link, jet } of groups) {
          const A = xy(0, Y, x, a),
            B = [x, A[1] - sqrt(L * L - (x - A[0]) ** 2)]
          top.position.y = B[1] - 0.552
          face(link, B, A)
          jet(t * 3, x < 0 || sin(t) > -0.436)
        }
      },
      labels: [
        tag('感压罩', groups[0].top, -0.416, -0.325, 0.592, -1),
        tag('节流罩', groups[1].top, 0.196, -0.687, 0.319),
      ],
      metric: '位移比 ' + round(D / W),
    }
  }
)

const dry = model(
  483,
  '气动',
  '双膜盒干式气表',
  '交替充排 → 往复计量',
  '两只伸缩气室面对面。一个膨胀，另一个就被压缩。中间隔板带动上方配气滑阀，切换进出气路。',
  '从正面看两端的固定压板。中间隔板每走一个全行程，都会排出一侧对应的气体。褶皱用等距波纹表示，不模拟膜材变形阻力。',
  [range('计量半程', 0.34, 1.06, 0.003, 0.838), range('膜盒半径', 0.754, 1.165, 0.003, 0.913)],
  (g, [a, r]) => {
    const h = -1.892,
      D = 1.982
    bench(g, h, 5.355, 3.716)
    const slider = group(g)
    rodX(slider, orange, 0, 0, 0, r + 0.134, 0.162)
    box(slider, steel, 0, r + 0.513, 0, 0.124, 1.01, 0.196)
    box(slider, orange, 0, r + 1.027, 0, 0.742, 0.226, 0.529)
    const bags = [-1, 1].map(i => {
      const bag = bellows(g, i * D, 0, 0, r, 5, i < 0 ? iron : brass)
      bag.rotation.set(0, (-i * PI) / 2, 0)
      rodX(g, dark, i * (D + 0.119), 0, 0, r + 0.087, 0.212)
      box(g, paint, i * (D + 0.123), (h - 0.483) / 2, 0, 0.208, -h + 0.589, 0.872)
      return bag
    })
    const y = r + 1.036
    for (const i of [-1, 1]) box(g, iron, 0, y, i * 0.391, 3.438, 0.36, 0.184)
    for (const i of [-1, 1]) {
      const x = (D + 0.113) * i
      pipe(
        g,
        [
          [x, r - 0.058, 0],
          [x, y - 0.228, 0],
          [x - 0.129 * i, y, 0],
          [i * 1.553, y, 0],
        ],
        0.168,
        steel
      )
      box(g, dark, 1.671 * i, y, 0, 0.204, 0.473, 1.046)
    }
    return {
      move(t) {
        const x = a * sin(t)
        slider.position.x = x
        bags[0].scale.z = D + x - 0.083
        bags[1].scale.z = D - x - 0.083
      },
      labels: [tag('隔板', slider, 0, r, 0.221, -1), tag('配气滑阀', slider, 0.178, y, 0.248)],
      metric: '隔板全行程 ' + round(2 * a),
    }
  }
)
export default [gasometer, wet, regulator, dry]
