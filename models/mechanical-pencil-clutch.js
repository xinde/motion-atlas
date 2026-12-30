import {
  model,
  range,
  rodX,
  black,
  group,
  box,
  iron,
  brass,
  orange,
  dark,
  steel,
  mod,
  TAU,
  smooth,
  phase,
  deg,
  tag,
} from '../lib/solid.js'
import { panel, rubber, frame, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 12,
  modern: true,
  cat: '夹持',
  facets: { motion: ['直线 → 直线'], purpose: ['进给', '夹紧'], scene: ['办公文具'] },
  title: '自动铅笔夹芯爪',
  type: '直线 → 直线',
  desc: '锥套控制夹头松紧，尾部止退圈留住已送出的笔芯。',
  detail:
    '按下时夹爪带着铅芯前移。夹爪越出锥套后分开，回程由前方小胶圈保留送出的长度。为循环观察，末段将铅芯退回初始位置。',
  english: {
    title: 'Mechanical pencil clutch',
    summary: 'The chuck advances the lead and then opens outside its collar.',
    detail:
      'As the jaws return, the nose retainer prevents the lead from following. The final stage resets the exposed length to repeat the demonstration.',
  },
  keywords: '按程 夹头锥角',
  angle: 155,
  controls: [range('按程', 0.35, 0.8, 0.05, 0.65), range('夹头半角', 9, 21, 1, 14, '°')],
  build(g, [travel, cone]) {
    panel(g, 7.38, 2.57)
    const lead = rodX(g, black, -0.34, 0, 0.148, 0.086, 5.575)
    const jaws = []
    const p = group(g)
    for (const s of [-1, 1]) {
      box(g, iron, 2.144, s * 0.263, 0.123, 0.326, 0.314, 0.218)
      box(g, rubber, 2.144, s * 0.155, 0.124, 0.199, 0.117, 0.219)
      const jaw = group(p, 0, 0, 0.126)
      box(jaw, brass, -0.222, s * 0.218, 0, 2.638, 0.219, 0.22)
      box(jaw, orange, 1.008, s * 0.39, 0, 0.326, 0.216, 0.217)
      jaws.push([s, jaw])
      box(g, dark, 0.537, s * 0.59, 0.105, 0.566, 0.178, 0.182)
      box(g, steel, -1.734, s * 0.628, 0.145, 2.26, 0.212, 0.251)
    }
    frame(g, steel, 0.65, 0, 0.322, 0.742, 1.35, 0.153, 0.133)
    box(p, orange, -2.449, 0, 0.443, 0.45, 1.164, 0.234)
    box(p, iron, -1.711, 0, 0.341, 1.081, 0.717, 0.167)
    return rig(
      t => {
        const x = mod(t, TAU) / TAU
        p.position.x = travel * (smooth(phase(x, 0, 0.37)) - smooth(phase(x, 0.51, 0.824)))
        const opening =
          Math.tan(cone * deg) * 0.348 * (smooth(phase(x, 0.27, 0.43)) - smooth(phase(x, 0.74, 0.86)))
        jaws.forEach(([s, o]) => (o.position.y = s * opening))
        lead.position.x = -0.34 + travel * (smooth(phase(x, 0, 0.37)) - smooth(phase(x, 0.86, 1)))
      },
      tag('夹芯爪', jaws[1][1], 0.287, 0.223, 0.116),
      tag('铅芯', lead, 0, 0, 2.664, 1, 1),
      tag('按压钮', p, -2.45, 0, 0.585, -1)
    )
  },
})
