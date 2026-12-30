import {
  model,
  range,
  bench,
  sector,
  glass,
  TAU,
  PI,
  rodY,
  teal,
  paint,
  iron,
  brass,
  rodX,
  orange,
  group,
  dark,
  water,
  smooth,
  phase,
  mix,
  sin,
  tag,
} from '../lib/solid.js'
import { washerY, rig } from '../lib/assemblies/exhibit.js'
import { membrane } from '../lib/assemblies/flexible.js'
import { flow, visual } from '../lib/flow.js'

export default model({
  refs: [],
  project: 185,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['柔性变形', '流体 → 流体'],
    purpose: ['密封', '配气与控流'],
    scene: ['包装设备', '日用器具'],
    also: ['阀门'],
  },
  title: '柔性瓶盖防漏膜',
  type: '柔性变形',
  desc: '按压瓶身使整片预弯膜翻转，中央密封塞脱离座孔，卸压时回吸。',
  detail:
    '瓶内正压达到阈值时，预弯膜片整体翻转并提起中央塞。卸压后膜片复位，塞头重新靠近阀座。蓝点标出开启时的出液路径和关阀前的短暂回吸。',
  english: {
    title: 'Snap-through dispensing membrane',
    summary: 'A precurved diaphragm lifts a central sealing plug as it snaps.',
    detail:
      'Above a pressure threshold the whole membrane inverts. It reseats on release. Blue tracers show the outlet path and brief reverse flow during recovery.',
  },
  keywords: '膜片曲率 挤压量',
  angle: 123,
  controls: [range('膜片拱高', 0.21, 0.44, 0.01, 0.34), range('挤压量', 0.38, 1, 0.02, 0.86)],
  build(g, [rise, press]) {
    bench(g, -2.267, 5.751, 4.81)
    const body = sector(g, glass, 0, -1.202, 0, 1.71, 1.566, 0.611, TAU - 0.611, 1.988)
    body.rotation.x = -PI / 2
    rodY(g, teal, 0, -2.139, 0, 1.687, 0.206)
    washerY(g, paint, 0, -0.108, 0, 1.753, 1.356, 0.187)
    washerY(g, iron, 0, 0.18, 0, 1.644, 1.338, 0.386)
    washerY(g, brass, 0, -0.498, 0, 0.527, 0.323, 0.154)
    for (const s of [-1, 1]) rodX(g, iron, s * 1.026, -0.494, 0, 0.064, 1.037)
    const sheet = membrane(g, orange, 36, 52, 1.614 * PI)
    sheet.rotation.y = -1.744
    const plug = group(g)
    rodY(plug, teal, 0, 0, 0, 0.394, 0.161)
    rodY(plug, dark, 0, -0.18, 0, 0.286, 0.237)
    const flowPath = flow(
      g,
      [
        [0, -1.762, 0],
        [0, -0.49, 0],
        [0.751, -0.174, 0.317],
        [1.306, -0.022, 0.623],
        [1.851, 0.312, 0.632],
      ],
      { r: 0.067 }
    )
    const liquid = visual(rodY(g, water, 0, -1.366, 0, 1.537, 1.224))
    return rig(
      (t, u) => {
        const p = u * press,
          f = smooth(phase(p, 0.305 + rise * 0.314, 0.422 + rise * 0.314))
        const y = (plug.position.y = -0.286 + 2 * rise * f + 0.08 * p)
        sheet.form(v => [0.417 + 0.908 * v, mix(y, 0.142, smooth(v)) + 0.239 * (1 - 2 * f) * sin(PI * v)])
        liquid.scale.z = 1 + 0.144 * p
        flowPath(3.817 * sin(t - 0.713), f > 0.286)
      },
      tag('翻转膜', sheet, -0.892, 0.276, 0.591, -1),
      tag('中央塞', plug, 0, 0.071, 0.39),
      tag('阀座', g, 0.496, -0.521, 0.172, 1, 1)
    )
  },
})
