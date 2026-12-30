import {
  model,
  range,
  pick,
  box,
  steel,
  iron,
  group,
  orange,
  water,
  rodX,
  dark,
  TAU,
  sin,
  atan2,
  hypot,
  PI,
  tag,
} from '../lib/solid.js'
import { panel, span, rubber, rig } from '../lib/assemblies/exhibit.js'
import { visual, vapor, pipe, flow, bubbles } from '../lib/flow.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 153,
  modern: true,
  cat: '容积机械',
  facets: {
    motion: ['机械运动 → 流体', '柔性变形'],
    purpose: ['泵送', '减振与缓冲'],
    scene: ['清洁护理', '家用电器'],
  },
  title: '冲牙器脉冲蓄压腔',
  type: '机械运动 → 流体',
  desc: '往复泵和弹性气腔共同决定喷口脉动，比较是否带缓冲。',
  detail:
    '往复柱塞周期性压送液体。气腔接入时隔膜随压力弯曲，吸收部分峰值并在回程补流。右侧水柱长度用一阶滤波近似喷口流量，切换旁路可对比脉动。',
  english: {
    title: 'Pulsed irrigator reservoir',
    summary: 'A compressible air pocket smooths pulses from a plunger pump.',
    detail:
      'The diaphragm stores fluid on a pressure peak and releases it on the return. The jet length uses a first-order response. Bypass the chamber to compare pulsation.',
  },
  keywords: '泵频 气腔初容积',
  angle: 45,
  controls: [
    range('泵频', 0.58, 1.58, 0.05, 1.18),
    range('气腔容积', 0.25, 1.2, 0.05, 0.7),
    pick('蓄压腔', ['接入', '旁路'], 0),
  ],
  build(g, [freq, volume, mode]) {
    panel(g, 8.223, 4.854)
    for (const s of [-1, 1]) {
      box(g, steel, -1.923, -0.752 + s * 0.596, 0.204, 3.641, 0.212, 0.364)
      box(g, iron, s * 0.792, 0.789, 0.179, 0.149, 1.959, 0.302)
    }
    const piston = group(g)
    box(piston, orange, 0, 0, 0.228, 0.367, 0.934, 0.403)
    box(piston, steel, -0.828, 0, 0.191, 1.361, 0.239, 0.337)
    const fluid = visual(span(g, water, 0.219, 0.792, 0.302))
    const wall = ribbon(g, rubber, 0.198, 0.087, 0.331, 43)
    box(g, steel, 0, 0.713 + volume * 0.815, 0.183, 1.563, 0.147, 0.314)
    const air = visual(box(g, vapor, 0, 0.616, 0.199, 1.304, 0.413, 0.171))
    const path = [
      [-0.174, -0.721, 0.23],
      [1.337, -0.746, 0.26],
      [1.592, 0.684, 0.214],
      [2.298, 0.93, 0.211],
    ]
    pipe(g, path, 0.16)
    const pulse = flow(g, path, { r: 0.086 })
    rodX(g, dark, 2.136, 0.931, 0.258, 0.256, 0.694)
    const jet = visual(span(g, bubbles, 0.264, 0.121, 0.097))
    return rig(
      t => {
        const a = TAU * freq * t * 0.376
        const x = (piston.position.x = -2.027 + 0.61 * sin(a))
        piston.position.y = -0.742
        fluid.between(x + 0.211, -0.746, -0.179, -0.746)
        const tau = mode ? 0 : 1.934 * volume * freq
        const response = sin(a - atan2(tau, 1)) / hypot(1, tau)
        const bulge = mode ? 0 : 0.186 * (sin(a) - response)
        wall.bend(v => [(v - 0.5) * 1.362, 0.454 + bulge * sin(PI * v)])
        const h = 0.111 + volume * 0.815 - bulge
        air.scale.y = h / 0.413
        air.position.y = 0.518 + bulge + h / 2
        jet.between(2.49, 0.926, 3.306 + 0.638 * response, 0.926)
        pulse(a)
      },
      tag('隔膜', wall, 0.266, 0.492, 0.333),
      tag('泵柱塞', piston, 0, 0, 0.446, -1),
      tag('脉动喷口', g, 2.376, 0.937, 0.464)
    )
  },
})
