import {
  model,
  range,
  bench,
  rodX,
  iron,
  rodY,
  steel,
  dark,
  group,
  bright,
  teal,
  ball,
  box,
  orange,
  brass,
  deg,
  smooth,
  phase,
  cos,
  sin,
  tag,
} from '../lib/solid.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 28,
  modern: true,
  cat: '折展结构',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['折叠与展开', '锁定与释放'],
    scene: ['家用电器'],
  },
  title: '洗碗机折叠碗架',
  type: '摆动 → 摆动',
  desc: '拨动侧杆让整排支齿一起放倒，弹性卡位固定不同倾角。',
  detail:
    '同排支齿焊接在一条横轴上，右端拨杆带动整排转动。拨杆越过止点时簧片让位，抵达设定角度后弹回卡住拨杆。',
  english: {
    title: 'Folding tine rack',
    summary: 'Tilting the side lever lays a whole row of tines down.',
    detail:
      'The tines share a common shaft. Near the selected detent, a spring tab yields to the lever and then springs back into place.',
  },
  keywords: '齿距 卡位角',
  angle: 77,
  controls: [range('支齿间距', 0.48, 0.74, 0.02, 0.62), range('卡位角', 38, 81, 1, 67, '°')],
  build(g, [pitch, detent]) {
    bench(g, -1.243, 7.343, 4.943, 0, 0.652)
    for (const z of [-0.951, -0.184, 0.571, 1.355, 2.132]) {
      rodX(g, iron, 0, -1.117, z, 0.081, 6.43)
      for (const x of [-3, 3]) rodY(g, steel, x, -0.836, z, 0.082, 0.597)
    }
    for (const x of [-3, 3]) rodX(g, dark, x, -0.531, 0, 0.213, 0.242)
    const rack = group(g, 0, -0.531, 0)
    rodX(rack, bright, 0, 0, 0, 0.104, 5.746)
    for (let i = -3; i <= 3; i++) {
      const tooth = group(rack, i * pitch, 0.074, 0)
      rodY(tooth, steel, 0, 1.011, 0, 0.077, 2.028)
      rodY(tooth, teal, 0, 1.927, 0, 0.096, 0.208)
      ball(tooth, teal, 0, 2.031, 0, 0.095)
    }
    box(rack, orange, 2.578, 0.573, 0, 0.233, 1.285, 0.224)
    const spring = gridSurface(g, brass, 18, 4)
    box(g, iron, 2.772, -1.114, 0, 0.146, 0.268, 0.183)
    const target = detent * deg
    return rig(
      (t, u) => {
        rack.rotation.x = target * u
        const f = smooth(phase(u, 0.67, 0.941)) - smooth(phase(u, 0.943, 1))
        spring.reshape((v, w, i, j) => [
          2.767 + 0.061 * f * v + (j === 1 || j === 2 ? 0.043 : -0.043),
          -0.531 + v * 1.135 * cos(target) - 0.439 * (1 - v) ** 2,
          v * 1.135 * sin(target) + (j === 2 || j === 3 ? 0.039 : -0.039),
        ])
      },
      tag('支齿轴', rack, -1.337, 0, 0.129, -1),
      tag('侧拨杆', rack, 2.578, 1.156, 0.107),
      tag('卡位簧片', spring, 0.355, 0.096, 0.113)
    )
  },
})
