import {
  PI,
  TAU,
  sin,
  cos,
  abs,
  sqrt,
  min,
  xy,
  model,
  range,
  group,
  box,
  ring,
  sector,
  bore,
  disc,
  polygon,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { drum, passages } from '../lib/assemblies/pump-drum.js'

export default model({
  refs: [456],
  cat: '水泵',
  facets: {
    motion: ['机械运动 → 流体', '旋转 → 直线'],
    purpose: ['泵送'],
    scene: ['泵与压缩机'],
    also: ['凸轮'],
  },
  title: '心形凸轮滑片泵',
  type: '凸轮约束 → 滑片推水',
  desc: '转鼓带着滑片转动，滑片内端的滚子沿固定凸轮滚动。每当滚子进入凹段，伸出的滑片就让开底部隔块。',
  detail:
    '凸轮轮廓根据滑片的目标伸出量和滚子半径求出。留意两只滑片在相对位置的不同伸出量。前盖已去掉，以便直接看到滚子如何跟随凹段。',
  english: {
    title: 'Cam-driven vane pump',
    summary:
      'Rollers on the vanes follow a fixed cam. A hollow in the cam retracts each vane to clear the bottom divider.',
    detail:
      'The required extension of the vanes and the roller radius determine the cam profile. Compare the two vanes on opposite sides of the drum. The open front lets you see how each roller follows the recessed part of the cam.',
  },
  controls: [range('回缩行程', 0.317, 0.571, 0.002, 0.497), range('凹段宽度', 4, 10, 1, 7)],

  build(g, [d, power]) {
    const R = 2.015,
      r = 0.105,
      L = 0.947,
      base = R - L - 0.032 - d
    drum(g, R)
    const radius = a => base + d * (1 - ((1 - sin(a)) * 0.5) ** power)
    const target = Array.from({ length: 240 }, (_, j) => {
      const a = (TAU * j) / 240
      let result = radius(a) - r
      for (let k = -48; k <= 48; k++) {
        const q = k * 0.005,
          u = radius(a + q),
          x = u * cos(q),
          y = u * sin(q)
        if (abs(y) < r) result = min(result, x - sqrt(r * r - y * y))
      }
      return xy(0, 0, result - 0.008, a)
    })
    polygon(g, iron, target, 0.442, 0.178, [[0, 0, bore]], 0)
    const body = group(g)
    ring(body, dark, 0, 0, -0.359, 1.393, bore, 0.136)
    sector(g, paint, 0, 0, -0.035, R - 0.021, R - d * 0.609, -1.714, -1.428, 0.73)
    const jets = passages(g, -2.019, -PI * 2.5 + 0.479, R)
    const chambers = [0, PI].map(a => {
      const q = group(body)
      q.rotation.z = a
      box(q, steel, 1.223, 0.202, -0.071, 0.478, 0.13, 0.445)
      box(q, steel, 1.223, -0.202, -0.071, 0.478, 0.13, 0.445)
      const b = group(q)
      box(b, orange, L / 2, 0, 0.041, L, 0.229, 0.513, 0.019)
      disc(b, steel, 0, 0, 0.124, 0.115, 0.407)
      disc(b, bright, 0, 0, 0.396, 0.051, 0.216)
      ring(b, brass, 0, 0, 0.438, r, 0.061, 0.169, 0.007)
      return { a, b }
    })
    return {
      move(t) {
        body.rotation.z = -t
        for (const { a, b } of chambers) b.position.x = radius(a - t)
        jets(t * 2)
      },
      labels: [tag('固定凸轮', g, -0.319, 0.385, 0.541, -1), tag('滑片', chambers[0].b, 0.547, 0, 0.311)],
    }
  },
})
