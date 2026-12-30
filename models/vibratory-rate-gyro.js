import {
  model,
  range,
  bench,
  disc,
  iron,
  group,
  paint,
  brass,
  teal,
  box,
  orange,
  steel,
  coil,
  bright,
  deg,
  sin,
  cos,
  tag,
} from '../lib/solid.js'
import { pillar, frame, copper, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 174,
  modern: true,
  cat: '振动',
  facets: {
    motion: ['摆动 → 摆动', '状态变化 → 位移'],
    purpose: ['计数与测量'],
    scene: ['微机电', '仪器仪表'],
    also: ['电子器件'],
  },
  title: '振动式微陀螺',
  type: '摆动 → 摆动',
  desc: '驱动方向往复振荡，底座转动时正交检测方向出现位移。',
  detail:
    '旋转框架中，驱动质量沿横向往复。垂直于驱动方向的检测位移与底座角速度和驱动速度的乘积成比例。把角速度调为零可观察仅有主振动的状态。',
  english: {
    title: 'Vibratory rate gyro',
    summary: 'A vibrating mass gains an orthogonal sense motion during rotation.',
    detail:
      'In the rotating frame the transverse displacement scales with the product of drive velocity and base angular speed. Set the yaw rate to zero to isolate the driven oscillation.',
  },
  keywords: '角速度 振动相位',
  angle: 151,
  controls: [range('底座角速度', -0.8, 0.8, 0.05, 0.45), range('驱动相位', -90, 90, 5, 35, '°')],
  build(g, [rate, offset]) {
    bench(g, -2.941, 6.439, 3.566)
    pillar(g, 0, -2.941, 0, -0.839, 0.813, 0.62)
    disc(g, iron, 0, 0, -0.357, 0.641, 0.315)
    const base = group(g)
    disc(base, paint, 0, 0, -0.001, 2.546, 0.331)
    disc(base, brass, 0, 2.232, 0.203, 0.107, 0.091)
    const drive = group(base)
    frame(drive, teal, 0, 0, 0.304, 2.341, 2.847, 0.196, 0.242)
    const sense = group(drive)
    box(sense, orange, 0, 0, 0.306, 1.565, 1.331, 0.253)
    for (const s of [-1, 1]) {
      box(base, steel, s * 2.137, 0, 0.257, 0.238, 0.746, 0.144)
      box(drive, copper, 0, s * 1.183, 0.285, 1.334, 0.128, 0.162)
    }
    const springs = [-1, 1].map(s => ({
      s,
      x: coil(base, steel, [s * 2, 0, 0.317], [s * 1.328, 0, 0.317], 0.108, 0.013, 6),
      y: coil(drive, bright, [0, s * 0.746, 0.281], [0, s * 1.106, 0.281], 0.071, 0.009, 4),
    }))
    return rig(
      t => {
        const a = 4 * t + offset * deg
        base.rotation.z = rate * t
        const d = (drive.position.x = 0.493 * sin(a))
        const q = (sense.position.y = -0.308 * rate * cos(a))
        for (const { s, x, y } of springs) {
          x.join([s * 1.981, 0, 0.306], [d + 1.207 * s, 0, 0.306])
          y.join([0, q + 0.692 * s, 0.282], [0, 1.085 * s, 0.282])
        }
      },
      tag('驱动框', drive, -1.047, 0.341, 0.462, -1),
      tag('检测质量', sense, 0.165, 0.144, 0.467),
      tag('旋转基座', base, 0, 2.247, 0.315)
    )
  },
})
