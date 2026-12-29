import {
  PI,
  TAU,
  sin,
  xy,
  model,
  range,
  group,
  bench,
  box,
  rodY,
  ring,
  pin,
  tag,
  brass,
  orange,
  dark,
  iron,
} from '../lib/solid.js'
import { flow, vapor } from '../lib/flow.js'
import { wheel } from '../lib/runner.js'

export default model({
  refs: [486],
  cat: '风轮',
  facets: { motion: ['流体 → 机械运动'], purpose: ['动力转换'], scene: ['风能与水能'] },
  title: '变向翼立轴风车',
  type: '风翼收展 → 立轴旋转',
  desc: '每块风翼既跟着立轴公转，又能在端部转向。做功半圈把宽面迎向风，回程半圈转成窄边。',
  detail:
    '切到俯视图观察。风从左向右，处在轮盘下半边的叶片展宽，回到上半边时顺流。本演示按叶片所在的方位角安排转向，便于比较迎风和回程时的投影面积。',
  english: {
    title: 'Folding-vane windmill',
    summary:
      'As the sails orbit, each pivots to face the wind on the power stroke and turn edge-on for the return.',
    detail:
      'Look down from above with the wind blowing left to right. The lower sails open across the wind while the upper ones line up with it. The model uses orbital position to set each sail angle so you can compare the areas facing the wind.',
  },
  controls: [range('风翼数量', 4, 8, 1, 6, ' 片'), range('风翼宽度', 0.621, 1.245, 0.003, 1.08)],
  angle: 302,
  build(g, [n, W]) {
    const h = -1.887,
      R = 1.998
    bench(g, h, 6.142, 5.833)
    const G = group(g)
    G.rotation.x = -PI / 2
    pin(G, 0, 0, h + 0.159, 1.43)
    rodY(g, dark, 0, -1.464, 0, 0.468, 0.813)
    const p = group(G)
    for (const z of [-0.849, 0.849]) wheel(p, R + 0.094, n, z, 0.182, iron, 0.124)
    const blades = []
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n
      pin(p, ...xy(0, 0, R, a), -0.919, 0.974, 0.057)
      const b = group(p, ...xy(0, 0, R, a))
      for (const s of [-1, 1])
        box(b, i === 0 ? brass : orange, s * (W / 4 + 0.046), 0, 0, W / 2 - 0.084, 0.067, 1.457, 0.022)
      ring(b, dark, 0, 0, 0, 0.099, 0.065, 1.53, 0.007)
      blades.push({ b, a })
    }
    const air = Array.from({ length: 5 }, (_, j) =>
      flow(
        G,
        [
          [-3.207, (j - 2) * 1.136, 0.089],
          [3.287, (j - 2) * 1.136, 0.091],
        ],
        { m: vapor, count: 10, r: 0.043 }
      )
    )
    return {
      move(t) {
        p.rotation.z = t
        for (const { b, a } of blades) b.rotation.z = (PI / 4) * (1 - Math.tanh(5 * sin(a + t))) - a - t
        air.forEach(s => s(t * 2))
      },
      labels: [tag('风翼', blades[0].b, W * 0.354, 0.019, 0.394), tag('立轴', G, 0, 0, 1.529, -1)],
    }
  },
})
