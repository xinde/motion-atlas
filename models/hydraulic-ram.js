import {
  PI,
  sin,
  mod,
  clamp,
  smooth,
  deg,
  model,
  range,
  group,
  bench,
  box,
  ball,
  rodY,
  ring,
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

export default model({
  refs: [444],
  cat: '水泵',
  facets: {
    motion: ['流体 → 流体'],
    purpose: ['泵送', '升降'],
    scene: ['供水与灌溉', '泵与压缩机'],
    also: ['水力'],
  },
  title: '水锤泵',
  type: '低水头来流 → 脉动提水',
  desc: '泄水阀突然关闭，来水的惯性使管内压力升高，顶开输水阀。少量水进入空气室后被持续压向上方。',
  detail:
    '先观察右边的泄水阀，再看空气室下方的单向阀。前者关闭后后者短暂开启，空气室缓冲压力波动。演示只给出先后次序，喷高不代表实际扬程。',
  english: {
    title: 'Hydraulic ram',
    summary:
      'When the waste valve snaps shut, the moving water creates a pressure surge that opens the delivery valve.',
    detail:
      'Watch the waste valve on the right, then the check valve beneath the air chamber. The second opens briefly as the first closes. The air chamber smooths the pulses to sustain upward flow. Jet height illustrates the sequence and does not predict delivery head.',
    keywords: 'water hammer|ram pump',
  },
  controls: [range('关阀相位', 130, 240, 1, 184, '°'), range('阀门开度', 0.116, 0.263, 0.003, 0.203)],
  keywords: '水击泵 液压冲击',
  build(g, [delay, w]) {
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
})
