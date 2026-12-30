import {
  model,
  range,
  group,
  steel,
  box,
  iron,
  orange,
  teal,
  coil,
  bright,
  hypot,
  mod,
  TAU,
  smooth,
  phase,
  sin,
  atan2,
  tag,
} from '../lib/solid.js'
import { panel, frame, copper, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 171,
  modern: true,
  cat: '电磁',
  facets: {
    motion: ['电磁 → 直线', '旋转 → 直线'],
    purpose: ['减振与缓冲', '往复驱动'],
    scene: ['微机电', '音响与电子'],
    also: ['振动'],
  },
  title: '手机线性振动马达',
  type: '电磁 → 直线',
  desc: '配重块在两侧弹簧之间共振，观察启动和主动制停时的惯性反力。',
  detail:
    '配重在两端簧片约束下沿单轴往复。频率接近固有频率时振幅较大，停机段用反相驱动的包络表示主动制停。机壳的微小反向位移用于提示惯性反力。',
  english: {
    title: 'Linear resonant actuator',
    summary: 'A tuned mass oscillates between two springs inside a phone actuator.',
    detail:
      'Amplitude peaks near resonance. A burst envelope illustrates startup and active braking. The housing has a small opposite displacement to reveal inertial reaction.',
  },
  keywords: '质量 驱动频率',
  angle: 83,
  controls: [range('动子质量', 0.58, 1.52, 0.02, 1.02), range('驱动频率', 0.61, 1.5, 0.01, 0.98)],
  build(g, [mass, freq]) {
    panel(g, 7.488, 3.785)
    const body = group(g)
    frame(body, steel, 0, 0, 0.199, 6.622, 2.911, 0.239, 0.343)
    for (const s of [-1, 1])
      for (let i = 0; i < 18; i++)
        box(body, copper, (i - 8.5) * 0.155, 0.979 * s, 0.221, 0.102, 0.327, 0.378, 0.019)
    const weight = group(body),
      width = 1.436 + 0.682 * mass
    box(weight, iron, 0, 0, 0.208, width, 1.356, 0.361, 0.137)
    for (const s of [-1, 1]) box(weight, s > 0 ? orange : teal, 0.373 * s, 0, 0.473, 0.694, 1.079, 0.136)
    const springs = [-1, 1].map(s =>
      coil(body, bright, [s * 3.022, 0, 0.226], [s * 1.167, 0, 0.226], 0.167, 0.018, 8)
    )
    const amp = 0.157 / hypot(1 - mass * freq ** 2, 0.223 * freq)
    return rig(
      t => {
        const v = mod(t / TAU),
          on = smooth(phase(v, 0, 0.206)) - smooth(phase(v, 0.633, 0.856))
        const d = (weight.position.x = amp * on * sin(freq * 8 * t - atan2(0.223 * freq, 1 - mass * freq ** 2)))
        body.position.x = -0.144 * d * mass
        springs.forEach((o, i) => {
          const s = i ? 1 : -1
          o.join([s * 3.018, 0, 0.226], [d + s * (width / 2 + 0.057), 0, 0.226])
        })
      },
      tag('惯性动子', weight, 0.108, 0.257, 0.559),
      tag('定子线圈', body, -0.966, 0.995, 0.418, -1),
      tag('复位簧', springs[1], 0, 0.711, 0.163, 1, 1)
    )
  },
})
