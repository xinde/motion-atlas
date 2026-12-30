import {
  model,
  range,
  bench,
  group,
  rodX,
  dark,
  ring,
  teal,
  orange,
  brass,
  PI,
  bright,
  deg,
  mix,
  cos,
  sin,
  TAU,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { flow } from '../lib/flow.js'

export default model({
  refs: [],
  project: 73,
  modern: true,
  cat: '流体传动',
  facets: { motion: ['旋转 → 旋转', '流体 → 流体'], purpose: ['动力传递', '变速'], scene: ['汽车'] },
  title: '液力变矩器',
  type: '旋转 → 旋转',
  desc: '泵轮和涡轮之间的导轮在不同速比下止转或空转。',
  detail:
    '橙色泵轮带动流体向外，涡轮接收角动量。低速比时中间导轮止转，接近耦合时开始随流体空转。蓝点只表示循环方向，未计算真实变矩比。',
  english: {
    title: 'Torque converter',
    summary: 'Fluid transfers angular momentum between impeller and turbine.',
    detail:
      'At low speed ratio the stator remains stationary. Near coupling it starts to freewheel. The blue tracers illustrate circulation through the blade rows without predicting torque multiplication.',
  },
  keywords: '速比 导叶角',
  angle: 55,
  controls: [range('涡泵速比', 0.1, 1, 0.05, 0.65), range('导叶角', 9, 39, 1, 24, '°')],
  build(g, [ratio, bladeTilt]) {
    bench(g, -2.189, 7.171, 4.464)
    for (const x of [-2.928, 2.928]) pillar(g, x, -2.189, -0.281, 0, 0.435, 0.788)
    const rows = [-1, 0, 1].map(s => {
      const wheel = group(g, s * 1.314, 0, 0),
        R = s ? 1.788 : 1.105
      rodX(wheel, dark, s * 0.858, 0, 0, 0.26, s ? 2.176 : 2.114)
      ring(wheel, s === 1 ? teal : s ? orange : brass, 0, 0, 0, R, 0.274, 0.159).rotation.y = PI / 2
      for (let i = 0; i < 12; i++) {
        const blade = group(wheel)
        blade.rotation.x = (i * PI) / 6
        const vane = gridSurface(blade, s ? bright : brass, 16, 1)
        vane.reshape((u, v) => {
          const a = u * (s ? s * 0.35 : bladeTilt * deg),
            r = mix(0.362, R, v)
          return [s ? -s * (0.086 + 0.726 * u) : 0.537 * (u - 0.5), r * cos(a), r * sin(a)]
        })
      }
      return wheel
    })
    const arrows = flow(g, v => [1.152 * cos(TAU * v), 1.289 + 0.656 * sin(TAU * v), 0.227], {
      count: 17,
      r: 0.068,
    })
    return rig(
      t => {
        rows[0].rotation.x = t
        rows[1].rotation.x = t * smooth(phase(ratio, 0.708, 0.962)) * 0.748
        rows[2].rotation.x = t * ratio
        arrows(t * 1.31)
      },
      tag('泵轮', rows[0], 0, 1.027, 1.364, -1),
      tag('变矩器导轮', rows[1], 0, 0.783, 0.562),
      tag('涡轮', rows[2], 0.132, 1.291, 0.742)
    )
  },
})
