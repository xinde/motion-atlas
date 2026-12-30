import {
  model,
  range,
  group,
  iron,
  box,
  steel,
  paint,
  orange,
  teal,
  bright,
  sin,
  smooth,
  tag,
} from '../lib/solid.js'
import { panel, frame, span, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 173,
  modern: true,
  cat: '电子器件',
  facets: {
    motion: ['状态变化 → 位移', '柔性变形'],
    purpose: ['计数与测量'],
    scene: ['微机电', '仪器仪表'],
    also: ['弹性结构'],
  },
  title: '电容式加速度计',
  type: '状态变化 → 位移',
  desc: '惯性质量相对外壳滞后，使两侧检测电容差动变化。',
  detail:
    '外框沿水平方向振动，中央质量相对基座产生惯性偏移。两侧检测电极之间的间隙一增一减，电容按间距的倒数变化。下方两根色条表示归一化读数。',
  english: {
    title: 'Capacitive accelerometer',
    summary: 'An inertial mass makes two sensing gaps change in opposite directions.',
    detail:
      'The frame moves horizontally. Compliant beams let the proof mass lag. The two bars below show relative capacitance, which varies inversely with electrode separation.',
  },
  keywords: '基座加速度 悬梁刚度',
  angle: 79,
  controls: [range('基座加速度', 0.24, 0.9, 0.02, 0.64), range('悬梁刚度', 0.74, 1.64, 0.03, 1.07)],
  build(g, [drive, stiff]) {
    panel(g, 7.324, 5.203)
    const shell = group(g, 0, 0.38, 0)
    frame(shell, iron, 0, 0, 0.171, 5.977, 3.847, 0.207, 0.318)
    const mass = group(shell)
    box(mass, steel, 0, 0, 0.23, 2.462, 1.349, 0.391)
    for (const s of [-1, 1]) box(mass, paint, s * 1.239, 0, 0.214, 0.136, 1.457, 0.351)
    const sensors = [-1, 1].map(s => {
      const m = s > 0 ? orange : teal
      box(shell, m, s * 2.214, 0, 0.169, 0.482, 1.568, 0.29)
      const bars = [-1, 1].map(k => ({ k, o: ribbon(shell, bright, 0.138, 0.074, 0.237, 32) }))
      const level = span(g, m, 0.154, 0.263, 0.254)
      return { s, bars, level }
    })
    return rig(
      t => {
        const a = drive * sin(t),
          x = (mass.position.x = (-0.447 * a) / stiff)
        shell.position.x = 0.504 * a
        for (const { s, bars, level } of sensors) {
          for (const { k, o } of bars) o.bend(v => [s * 0.837 + x * smooth(v), k * (1.681 - 0.966 * v)])
          level.between(0.151 * s, -1.987, s * (0.151 + 0.467 / (0.662 - s * x)), -1.987)
        }
      },
      tag('惯性质量', mass, 0, 0.143, 0.431),
      tag('检测电极', shell, -2.184, 0.017, 0.346, -1),
      tag('电容读数', sensors[1].level, 0, 0.049, 0.164, 1, 1)
    )
  },
})
