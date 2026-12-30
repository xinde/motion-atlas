import {
  model,
  range,
  bench,
  rodX,
  teal,
  steel,
  iron,
  orange,
  group,
  box,
  rodY,
  cos,
  PI,
  hypot,
  atan2,
  sin,
  tag,
} from '../lib/solid.js'
import { pillar, ceramic, blue, rig } from '../lib/assemblies/exhibit.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [],
  project: 152,
  modern: true,
  cat: '振动',
  facets: {
    motion: ['摆动 → 摆动', '柔性变形'],
    purpose: ['动力传递', '减振与缓冲'],
    scene: ['清洁护理', '家用电器'],
  },
  title: '电动牙刷扭振轴',
  type: '摆动 → 摆动',
  desc: '交变转矩驱动刷头绕弹性轴小角度振荡，观察共振峰。',
  detail:
    '刷头末端相对手柄绕长轴振荡。转动幅值由带阻尼的扭振响应给出。改变刚度会移动共振峰，轴上的色带显示各截面的相对扭角。频率和刚度使用相对量。',
  english: {
    title: 'Torsional resonant toothbrush',
    summary: 'A driven torsion bar oscillates about the brush handle axis.',
    detail:
      'The response of a damped torsional oscillator sets the amplitude. Vary stiffness to shift the resonance. A colored stripe shows local twist. Frequency and stiffness are relative.',
  },
  keywords: '驱动频率 扭杆刚度',
  angle: 79,
  controls: [range('驱动频率', 0.55, 1.64, 0.01, 1.04), range('扭杆刚度', 0.63, 1.61, 0.01, 1.08)],
  build(g, [freq, rate]) {
    bench(g, -1.242, 9.339, 3.443)
    for (const x of [-2.881, -0.417]) pillar(g, x, -1.242, -0.571, 0, 0.493, 0.895)
    rodX(g, teal, -1.912, 0, 0, 0.621, 4.178)
    rodX(g, steel, 0.337, 0, 0, 0.531, 0.286)
    const shaft = rodX(g, iron, 1.379, 0, 0, 0.182, 1.728)
    const stripe = cord(g, orange, 0.026, 51, 7)
    const head = group(g, 2.273, 0, 0)
    box(head, ceramic, 0.946, 0, 0, 1.918, 0.329, 0.966, 0.152)
    for (let i = 0; i < 7; i++)
      for (let k = -1; k <= 1; k++)
        rodY(
          head,
          i % 3 ? blue : teal,
          0.294 + 0.237 * i,
          0.585,
          0.276 * k,
          0.087,
          0.853 + 0.11 * cos((i * PI) / 3)
        )
    const amp = 0.123 / hypot(rate - freq * freq, 0.203 * freq)
    const lag = atan2(0.203 * freq, rate - freq * freq)
    return rig(
      t => {
        const a = (head.rotation.x = amp * sin(4 * t * freq - lag))
        stripe.setPath(v => [0.509 + 1.731 * v, 0.218 * cos(a * v), 0.218 * sin(a * v)])
        shaft.rotation.z = a / 2
      },
      tag('扭振轴', shaft, 0, 0, 0.162),
      tag('刷毛束', head, 1.169, 0.958, 0.271),
      tag('手柄', g, -2.386, 0.236, 0.541, -1)
    )
  },
})
