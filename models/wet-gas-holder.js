import {
  PI,
  sin,
  cos,
  round,
  model,
  range,
  pick,
  group,
  post,
  bench,
  box,
  rodY,
  pulley,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  water,
} from '../lib/solid.js'
import { flow, visual, vapor } from '../lib/flow.js'
import { bandY, barrel } from '../lib/pumps.js'
import { sleeve } from '../lib/cylinder.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [479, 480],
  cat: '气动',
  facets: { motion: ['流体 → 机械运动', '状态变化 → 位移'], purpose: ['平衡与补偿'], scene: ['管道系统'] },
  title: '湿式储气柜',
  type: '进出气 → 钟罩升降',
  desc: '下面开口的钟罩浸在水槽里。进气时罩子升高，放气时下降。水面封住罩子下端，让容积可以改变。',
  detail:
    '配重式用两根越过滑轮的绳子平衡一部分罩重。导管式改用同轴套管限制方向。切到正面看进出气管口，它们始终高于水面、低于钟罩顶部。',
  english: {
    title: 'Wet gas holder',
    summary:
      'An open-bottomed bell rises as gas enters and falls as it leaves. Water seals the rim as the volume changes.',
    detail:
      'In the weighted version two cords over pulleys support part of the bell’s weight. The guided version uses concentric sliding tubes. From the front, check that both gas ports stay above the water and below the top of the bell.',
    aliases: { 479: 'Weighted gas holder', 480: 'Guided gas holder' },
  },
  controls: [
    pick('结构', ['双侧配重', '中央导向管']),
    range('升降行程', 0.71, 1.505, 0.003, 1.283),
    range('钟罩半径', 0.854, 1.292, 0.003, 1.163),
  ],
  aliases: { 479: '配重式储气柜', 480: '导管式储气柜' },
  presets: { 480: [1, 1.283, 1.163] },
  build(g, [tubeGuide, H, r]) {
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
})
