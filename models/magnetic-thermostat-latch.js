import {
  model,
  range,
  box,
  steel,
  iron,
  group,
  red,
  brass,
  dark,
  orange,
  disc,
  bright,
  coil,
  smooth,
  phase,
  cos,
  sin,
  tag,
} from '../lib/solid.js'
import { panel, blade, stud, ceramic, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 21,
  modern: true,
  cat: '电磁',
  facets: {
    motion: ['状态变化 → 位移', '摆动 → 直线'],
    purpose: ['锁定与释放', '切换与联锁'],
    scene: ['家用电器'],
  },
  title: '电饭锅磁钢跳闸',
  type: '状态变化 → 位移',
  desc: '用温度滑杆改变保持力，观察锁杆脱开与按键回弹。',
  detail:
    '底部橙色游标表示升温。感温件的吸力随温度升高而减弱，低于回位力时磁座下落、右侧按键抬起。力和温度采用相对值，降温段包含手动重新扣合的示意。',
  english: {
    title: 'Magnetic thermostat latch',
    summary: 'As the sensor warms, a magnet releases the cooking lever.',
    detail:
      'The lower cursor indicates relative temperature. When magnetic attraction falls below the return force, the button rises. Cooling includes a manual reset. Forces are relative.',
  },
  keywords: '保持力 复位弹力',
  angle: 117,
  controls: [
    range('冷态保持力', 0.7, 1.4, 0.05, 1),
    range('回位力', 0.31, 0.61, 0.02, 0.47),
    range('温度上限', 0.55, 1, 0.05, 1),
  ],
  build(g, [hold, force, heat]) {
    panel(g, 6.124, 4.264)
    box(g, steel, -0.419, 1.542, 0.186, 4.244, 0.27, 0.33)
    box(g, iron, -1.33, 1.195, 0.166, 1.031, 0.386, 0.276)
    const mag = group(g, -1.33, 0, 0.158)
    box(mag, red, 0, 0.807, 0, 0.949, 0.333, 0.271)
    box(mag, brass, 0, 0.246, 0, 0.291, 0.797, 0.236)
    box(mag, dark, 0, 0, 0.036, 0.803, 0.263, 0.272)
    const lever = blade(g, orange, -1.33, 0, 0.461, 3.726, 0.218, 0.18)
    disc(g, steel, 0, 0, 0.181, 0.237, 0.345)
    stud(g, 0, 0, 0.575, 0.134)
    const key = box(g, bright, 2.39, 0, 0.192, 0.772, 0.276, 0.323)
    for (const x of [-1.954, -0.706]) box(g, iron, x, 0.294, 0.114, 0.224, 0.219, 0.181)
    const spring = coil(g, bright, [2.39, -1.364, 0.19], [2.39, -0.158, 0.19], 0.145, 0.016, 8)
    box(g, iron, 2.39, -1.454, 0.19, 0.737, 0.123, 0.31)
    box(g, ceramic, -0.512, -1.384, 0.094, 3.326, 0.086, 0.142)
    const trip = (1 - force / hold) ** 0.33333
    box(g, red, -2.163 + 3.3 * trip, -1.559, 0.089, 0.058, 0.177, 0.127)
    const pointer = box(g, orange, 0, -1.371, 0.224, 0.143, 0.341, 0.082)
    return rig(
      (t, u) => {
        const tau = u * heat
        pointer.position.x = -2.163 + 3.3 * tau
        const a = 0.356 * smooth(phase(tau, trip - 0.035, trip + 0.035))
        lever.rotation.z = a
        lever.position.set(-1.33 * cos(a), -1.33 * sin(a), 0.461)
        mag.position.y = lever.position.y
        key.position.y = 2.396 * sin(a)
        spring.join([2.39, -1.355, 0.19], [2.39, key.position.y - 0.185, 0.19])
      },
      tag('感温磁座', mag, 0, 0.861, 0.163, -1),
      tag('煮饭键', key, 0, 0, 0.191),
      tag('温度游标', pointer, 0, 0, 0.064, 1, 1)
    )
  },
})
