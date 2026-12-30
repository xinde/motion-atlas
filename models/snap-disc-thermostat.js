import {
  model,
  range,
  box,
  iron,
  brass,
  bright,
  disc,
  orange,
  red,
  cos,
  PI,
  sin,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, copper, ceramic, dial, blade, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 22,
  modern: true,
  cat: '弹性结构',
  facets: { motion: ['状态变化 → 位移', '柔性变形'], purpose: ['切换与联锁'], scene: ['家用电器'] },
  title: '电热壶双金属跳片',
  type: '状态变化 → 位移',
  desc: '弧形薄片在阈值附近翻转，带动推杆切换触点。',
  detail:
    '双金属片两端支承在座上。温升经过阈值时弧片曲率迅速换向，中央顶杆推动簧片脱离静触点。这里以截面曲线表达跳变，未模拟电流。',
  english: {
    title: 'Snap-disc thermostat',
    summary: 'A shallow metal dome snaps through and opens a contact.',
    detail:
      'At the chosen temperature threshold the curvature changes sign. The central pushrod lifts a spring leaf off a stationary contact. The section illustrates motion only.',
  },
  keywords: '拱高 翻转阈值',
  angle: 103,
  controls: [range('拱高', 0.21, 0.55, 0.02, 0.43), range('翻转阈值', 0.31, 0.78, 0.01, 0.59)],
  build(g, [rise, threshold]) {
    panel(g, 5.739, 4.451)
    for (const s of [-1, 1]) {
      box(g, iron, s * 1.96, -0.746, 0.206, 0.435, 0.594, 0.336)
      box(g, brass, s * 1.663, -0.833, 0.208, 0.115, 0.174, 0.284)
      box(g, iron, s * 0.337, 0.092, 0.183, 0.387, 0.103, 0.316)
    }
    const snap = ribbon(g, copper, 0.185, 0.089, 0.312, 72)
    const upper = ribbon(g, bright, 0.185, 0.058, 0.312, 72)
    const plunger = box(g, ceramic, 0, 0, 0.179, 0.239, 1.264, 0.303)
    box(g, brass, -1.895, 0.765 - rise, 0.177, 0.364, 0.331, 0.286)
    box(g, brass, 1.998, 0.314 - rise, 0.17, 0.48, 0.383, 0.295)
    const point = disc(g, orange, 1.978, 0, 0.189, 0.104, 0.332)
    const scale = dial(g, -1.992, -1.571, 0.023, 0.277, 20)
    const needle = blade(scale, orange, 0, 0, 0.076, 0.254, 0.072, 0.048, false)
    disc(scale, red, 0.276 * cos(PI * (1 - threshold)), 0.276 * sin(PI * (1 - threshold)), 0.015, 0.047, 0.03)
    return rig(
      (t, u) => {
        const h = rise * (2 * smooth(phase(u, threshold - 0.046, threshold + 0.046)) - 1)
        needle.rotation.z = PI * (1 - u)
        snap.bend(v => [(v - 0.5) * 3.322, -0.619 + h * 4 * v * (1 - v)])
        plunger.position.y = h + 0.074
        upper.bend(v => [-1.697 + 3.911 * v, 0.767 - rise + (h + rise) * smooth(phase(v, 0, 0.371))])
        point.position.y = 0.761 + h - 0.136
      },
      tag('双金属跳片', snap, -1.111, -0.597, 0.203, -1, 1),
      tag('绝缘顶杆', plunger, 0, 0, 0.168),
      tag('动触点', point, 0, 0, 0.178)
    )
  },
})
