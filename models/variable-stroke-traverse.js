import {
  PI,
  TAU,
  cos,
  sin,
  mod,
  clamp,
  smooth,
  round,
  floor,
  abs,
  range,
  model,
  bench,
  post,
  group,
  pulley,
  disc,
  rodX,
  ring,
  box,
  tag,
  orange,
  iron,
  dark,
  steel,
  bright,
  brass,
  paint,
} from '../lib/solid.js'
import { screw, nut } from '../lib/helix.js'
import { lateral } from '../lib/bevel.js'
import { Xguide } from '../lib/linkage.js'

export default model({
  refs: [173],
  cat: '螺旋',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 间歇'],
    purpose: ['行程调节', '往复驱动', '进给'],
    scene: ['纺织与缝纫'],
    also: ['间歇'],
  },
  title: '逐圈调幅排线器',
  type: '间歇调径 → 变行程往复',
  desc: '圆盘带着一根横向丝杠旋转，每圈碰到一次挡销，螺母就沿丝杠走一小步。',
  detail:
    '注意盘上小轮经过外侧挡销的瞬间。调节丝杠的转角改变偏心销半径，继而改变导杆下一次往复的行程。模型到达限位后自动反向调节。',
  english: {
    title: 'Variable-stroke traverse',
    summary:
      'A disc carries a transverse lead screw. Once per turn a fixed pin indexes the screw and shifts the nut a step.',
    detail:
      'Watch the small wheel meet the stop pin. Each adjustment changes the radius of the crankpin, setting a new stroke for the next traverse. The model reverses the adjustment automatically at the travel limits.',
  },
  controls: [range('螺距', 0.256, 0.448, 0.004, 0.368), range('拨轮齿数', 4, 8, 1, 5, ' 齿')],

  build(g, [p, n]) {
    const C = [-1.776, 0],
      h = -2.117
    bench(g, h, 8.485, 3.828)
    post(g, ...C, h, -1.252, -0.223)
    const drive = pulley(g, ...C, -0.675, 1.647, iron, 0.397)
    const axis = lateral(drive)
    const spindle = screw(axis, steel, -0.735, 0, 0.757, 0.112, 0.191, p, 1.531)
    const pad = nut(axis, orange, -0.735, 0, 0.757, 0.112, 0.191, p, 0.354, { sides: 8, outer: 0.321 })
    disc(spindle, steel, 0, 0, -0.937, 0.146, 0.472)
    const gearEnd = group(spindle, 0, 0, 0.876)
    disc(gearEnd, dark, 0, 0, 0, 0.244, 0.223)
    for (let j = 0; j < n; j++)
      disc(gearEnd, brass, 0.283 * cos((j * TAU) / n), 0.283 * sin((j * TAU) / n), 0.098, 0.055, 0.19)
    for (const x of [-0.328, 1.351]) {
      box(drive, paint, x, 0, 0.321, 0.178, 0.31, 0.333)
      ring(drive, dark, x, 0, 0.735, 0.242, 0.198, 0.192, 0.006).rotation.y = PI / 2
    }
    post(g, C[0] + 2.089, 0, h, -0.831, 0.346)
    const yoke = group(g, 0, 0, 0.715)
    for (const i of [-1, 1]) box(yoke, steel, 0.147 * i, 0, 0, 0.084, 2.864, 0.19)
    for (const y of [-1.443, 1.443]) box(yoke, dark, 0, y, 0, 0.373, 0.124, 0.196)
    rodX(yoke, bright, 2.807, 0, 0, 0.102, 5.242)
    Xguide(g, 1.724, 0, h, 0.715)
    const central = disc(pad, brass, -0.472, 0, 0, 0.093, 0.476)
    central.rotation.y = PI / 2
    const maxSteps = Math.max(2, floor((0.394 * n) / p))
    return {
      move(t) {
        const i = floor(t / TAU) + smooth(clamp((mod(t) - TAU + 0.342) / 0.342, 0, 1))
        const f = maxSteps - abs(mod(i, 2 * maxSteps) - maxSteps)
        const a = (TAU / n) * (f - maxSteps * 0.5)
        drive.rotation.z = t
        spindle.rotation.z = a
        pad.position.z = 0.757 - (p * a) / TAU
        yoke.position.x = C[0] + pad.position.z * cos(t)
      },
      labels: [tag('拨轮', gearEnd, 0.142, 0, 0.157, -1), tag('排线杆', yoke, 2.037, 0, 0.126)],
      metric: '每次调径 ' + round(p / n, 3),
    }
  },
})
