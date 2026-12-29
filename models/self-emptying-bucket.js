import {
  PI,
  TAU,
  mod,
  max,
  clamp,
  smooth,
  model,
  range,
  group,
  post,
  bench,
  box,
  strut,
  rodY,
  ring,
  pulley,
  tube,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  glass,
  water,
} from '../lib/solid.js'
import { flow, visual } from '../lib/flow.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [439],
  cat: '水泵',
  facets: {
    motion: ['流体 → 机械运动', '直线 → 直线'],
    purpose: ['升降', '配气与控流'],
    scene: ['供水与灌溉', '教学演示'],
    also: ['起重'],
  },
  title: '触底泄水吊桶',
  type: '连续水流 → 配重往复',
  desc: '吊桶注水后下降，底部阀杆触及台座时阀门打开。吊桶排空后，另一边的配重把它重新拉起。',
  detail:
    '观察吊桶降至最低点前后的阀杆。它先被底座顶住，吊桶继续下降一小段，水便从底孔泄出。往返时长和注排水过程按一个循环演示。',
  english: {
    title: 'Self-emptying bucket',
    summary:
      'A filling bucket descends. Its valve opens on contact with the base, and a counterweight lifts the empty bucket.',
    detail:
      'Watch the valve stem at the bottom of the stroke. It stops against the base while the bucket moves down a little farther, opening the drain. The model combines filling, draining and both strokes into one timed cycle.',
  },
  controls: [range('升降距离', 1.325, 2.342, 0.003, 2.009), range('桶半径', 0.358, 0.607, 0.003, 0.502)],
  angle: 97,
  build(g, [H, r]) {
    const h = -2.722,
      y0 = h + 0.549,
      R = 0.992,
      Y = 2.128
    bench(g, h, 5.569, 3.489)
    post(g, 0, Y, h, -1.267, 0.381)
    const wheel = pulley(g, 0, Y, 0, R - 0.054, iron, 0.617, 6)
    const line = cord(g, dark, 0.036, 156)
    const b = group(g, R, y0),
      fixed = group(g, -R)
    ring(b, steel, 0, 0, 0, r + 0.039, 0.128, 0.099).rotation.x = PI / 2
    ring(b, glass, 0, 0.42, 0, r + 0.037, r, 0.81).rotation.x = PI / 2
    ring(b, orange, 0, 0.813, 0, r + 0.062, r, 0.092).rotation.x = PI / 2
    for (const i of [-1, 1]) strut(b, iron, [0, 0.836, i * r], [0, 1.133, i * 0.042], 0.037)
    box(b, brass, 0, 1.162, 0, 0.142, 0.094, 0.193, 0.024)
    const wet = visual(rodY(b, water, 0, 0.409, 0, r - 0.009, 1))
    const valve = group(b)
    rodY(valve, bright, 0, -0.124, 0, 0.061, 0.456)
    rodY(valve, brass, 0, 0.089, 0, 0.155, 0.062)
    rodY(valve, brass, 0, -0.334, 0, 0.088, 0.058)
    rodY(fixed, dark, 0, -0.362, 0, 0.362, 0.721)
    rodY(fixed, brass, 0, -0.224, 0, 0.375, 0.136)
    box(g, iron, R, h + 0.197, 0, 0.424, 0.394, 0.412)
    const jet = flow(
      g,
      u => [R + 0.209 + 0.786 * (1 - u) ** 3, 1.578 + u * (b.position.y + 0.728 - 1.578), 0.157],
      { count: 15 }
    )
    tube(
      g,
      iron,
      [
        [2.33, h, 0],
        [2.33, 0.134, 0],
        [2.316, 1.537, 0.113],
        [2, 1.567, 0.156],
      ],
      0.124
    )
    const leak = flow(b, u => [0.12 + 0.251 * u, -0.037 - 0.489 * u, 0.061], { count: 6, r: 0.043 })
    return {
      move(t) {
        const u = mod(t) / TAU,
          drop = smooth(clamp((u - 0.146) / 0.332, 0, 1)) - smooth(clamp((u - 0.639) / 0.361, 0, 1))
        b.position.y = y0 + H * (1 - drop)
        fixed.position.y = y0 + H * drop + 0.932
        valve.position.y = max(0, h + 0.761 - b.position.y)
        const w = 0.008 + 0.735 * (smooth(clamp(u / 0.364, 0, 1)) - smooth(clamp((u - 0.465) / 0.166, 0, 1)))
        wet.position.y = 0.053 + w / 2
        wet.scale.y = w
        wheel.rotation.z = (-H * drop) / R
        line.wrap(
          [
            [-R, fixed.position.y, 0],
            [0, Y, -R + 0.045],
            [R, b.position.y + 1.209, 0],
          ],
          0
        )
        jet(3 * t, u < 0.436)
        leak(4 * t, valve.position.y > 0.058 && w > 0.016)
      },
      labels: [tag('配重', fixed, 0, -0.285, 0.411, -1), tag('触底阀', valve, 0, -0.261, 0.141, 1, 1)],
    }
  },
})
