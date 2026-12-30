import {
  model,
  range,
  bench,
  box,
  teal,
  deg,
  group,
  steel,
  paint,
  brass,
  ball,
  bright,
  rodY,
  coil,
  dark,
  abs,
  tan,
  min,
  cos,
  tag,
} from '../lib/solid.js'
import { pillar, washerY, copper, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 177,
  modern: true,
  cat: '电子器件',
  facets: {
    motion: ['直线 → 直线', '柔性变形'],
    purpose: ['导向与支承', '连接与紧固'],
    scene: ['音响与电子', '微机电'],
    also: ['弹性结构'],
  },
  title: '磁吸充电触针',
  type: '直线 → 直线',
  desc: '多个独立触针在倾斜接触面下分别压缩，显示剩余行程。',
  detail:
    '上方接触板倾斜下移时，各针头先后接触并独立缩回。外套筒提供轴向导向，露出的针身显示剩余可压行程。压板达到最长针的允许行程后停止。',
  english: {
    title: 'Spring contact array',
    summary: 'Spring contacts take up an uneven charging surface.',
    detail:
      'As the plate descends the pins touch in sequence, then retract independently. Each sleeve guides its plunger. Travel stops when the most compressed pin reaches its limit.',
  },
  keywords: '倾角 针头行程',
  angle: 118,
  controls: [range('接触面倾角', -11, 11, 1, 7, '°'), range('可压缩量', 0.91, 1.49, 0.02, 1.25)],
  build(g, [incline, stroke]) {
    bench(g, -1.897, 7.782, 3.343)
    box(g, teal, 0, -1.638, 0, 6.836, 0.463, 2.411)
    for (const x of [-2.83, 2.83]) pillar(g, x, -1.396, 3.541, -1.096, 0.192, 0.22)
    const pins = []
    const a = incline * deg,
      r = 0.189
    const plate = group(g)
    box(plate, steel, 0, 0.118, 0, 6.328, 0.236, 1.724)
    box(plate, paint, 0, 0.364, 0, 6.462, 0.257, 1.912)
    plate.rotation.z = a
    for (let i = -2; i <= 2; i++) {
      const x = i * 1.034
      washerY(g, brass, x, -0.577, 0, 0.322, 0.211, 1.645)
      const pin = group(g, x, 0, 0)
      ball(pin, bright, 0, 0, 0, r)
      rodY(pin, steel, 0, -0.376, 0, 0.173, 0.726)
      const coilPart = coil(g, copper, [x, -1.366, 0], [x, 0.122, 0], 0.149, 0.014, 8)
      pins.push({ x, pin, coilPart })
    }
    for (const s of [-1, 1]) rodY(g, dark, s * 2.949, -0.641, 0, 0.226, 1.489)
    return rig(
      (t, u) => {
        const first = 2.068 * abs(tan(a)),
          free = stroke + 0.536
        const h = (plate.position.y = free + first + 0.481 - (stroke + 0.245) * u)
        for (const { x, pin, coilPart } of pins) {
          const y = (pin.position.y = min(free, h + x * tan(a) - (r + 0.023) / cos(a)))
          coilPart.join([x, -1.354, 0], [x, y - 0.789, 0])
        }
      },
      tag('接触板', plate, 1.784, 0.435, 0.489),
      tag('弹性触针', pins[0].pin, 0, 0, 0.193, -1),
      tag('导向套筒', g, 1.046, -0.617, 0.279, 1, 1)
    )
  },
})
