import {
  PI,
  sqrt,
  model,
  range,
  group,
  bench,
  box,
  ring,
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
} from '../lib/solid.js'
import { flow, pool, pipe, vapor } from '../lib/flow.js'
import { vanes } from '../lib/runner.js'
import { bevel, lateral, gearbox, bevelAngle } from '../lib/bevel.js'
import { screw } from '../lib/helix.js'

export default model({
  refs: [469],
  cat: '气动',
  facets: {
    motion: ['流体 → 机械运动', '机械运动 → 流体'],
    purpose: ['动力转换'],
    scene: ['教学演示'],
    also: ['水轮'],
  },
  title: '双水槽温差装置',
  type: '螺旋输气 → 气泡推动水轮',
  desc: '左边螺杆把空气赶进管道，气泡从右边的叶轮下方升起。两边通过锥齿轮连接，构成原书提出的循环。',
  detail:
    '这是历史构想的运动示意。即使气泡在热水中会膨胀，也不能据此断定装置能够自行维持运转。模型由播放轴驱动，没有模拟能量收支或水温维持过程。',
  english: {
    title: 'Two-tank thermal drive',
    summary:
      'A screw sends air through a pipe to bubble up under the wheel in the other tank. Bevel gears link the two shafts.',
    detail:
      'This historical proposal relies on bubbles expanding in warmer water. Expansion alone does not establish that the device could sustain its own motion. Playback drives the model, which omits the energy balance and the means of maintaining the temperature difference.',
  },
  controls: [range('螺旋圈数', 3, 6, 1, 4, ' 圈'), range('水轮叶片', 9, 18, 1, 14, ' 片')],

  build(g, [n, k]) {
    const h = -2.316,
      Y = 1.509
    bench(g, h, 8.458, 3.489)
    for (const i of [-1, 1]) pool(g, i * 2.009, -0.136, 0, 3.66, 2.94, 2.08)
    const base = group(g, 0, Y, 0)
    base.rotation.z = 0.75 * PI
    const input = gearbox(base),
      other = lateral(input, -1)
    const shaft = bevel(input, 18, 18, 0.055, steel)
    const output = bevel(other, 18, 18, 0.055, orange)
    for (const [i, a] of [
      [-1, input],
      [1, other],
    ]) {
      pin(a, 0, 0, 0.229, 3.613)
      ring(a, dark, 0, 0, 1.119, 0.316, bore, 0.271)
      const X = 1.119 / sqrt(2)
      box(g, paint, i * X, (h + Y - X) / 2, -0.985, 0.243, Y - X - h, 0.221)
      disc(g, iron, i * X, Y - X, -0.647, 0.091, 0.763)
    }
    const worm = screw(input, orange, 0, 0, 2.415, 0.177, 0.517, 2.126 / n, 2.127, {
      h: bore,
      width: 0.083,
      top: 0.041,
    })
    ring(input, glass, 0, 0, 2.415, 0.563, 0.526, 2.169)
    const rotor = group(other, 0, 0, 2.841)
    ring(rotor, brass, 0, 0, 0, 0.429, bore, 0.647)
    ring(rotor, steel, 0, 0, -0.288, 1.093, bore, 0.143)
    vanes(rotor, 0.422, 1.066, k, 0.262, 0, 0.441, orange, 0.071)
    const path = [
      [-2.497, -1.132, 0.29],
      [-2.84, -1.212, 0.714],
      [-3.423, -0.84, 0.791],
      [-3.431, 1.923, 0.81],
      [-3.153, 2.783, 0.811],
      [-1.713, 2.863, 0.811],
      [2.499, 2.863, 0.811],
      [3.446, 2.684, 0.811],
      [3.684, 0.153, 0.811],
      [3.594, -1.605, 0.811],
      [2.299, -1.77, 0.696],
      [2.163, -1.38, 0.668],
    ]
    pipe(g, path, 0.119)
    const air = flow(g, path, { count: 40, m: vapor, r: 0.057 })
    const stream = flow(
      g,
      [
        [2.163, -1.38, 0.668],
        [2.124, -0.883, 0.774],
        [2.063, 0.028, 0.899],
      ],
      { count: 8, m: vapor }
    )
    return {
      move(t) {
        shaft.rotation.z = worm.rotation.z = t
        output.rotation.z = rotor.rotation.z = bevelAngle(t, 18, 18, -1)
        air(t)
        stream(t * 2)
      },
      labels: [tag('输气螺杆', worm, 0.273, 0.168, 0, -1), tag('气泡轮', rotor, 0.749, 0, 0.218)],
    }
  },
})
