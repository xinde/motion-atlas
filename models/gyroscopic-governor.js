import {
  PI,
  cos,
  sin,
  group,
  model,
  range,
  deg,
  bench,
  pin,
  ball,
  box,
  ring,
  pulley,
  disc,
  rodY,
  coil,
  sector,
  tag,
  orange,
  dark,
  iron,
  bright,
  paint,
  brass,
} from '../lib/solid.js'
import { bevel, lateral, gearbox, bevelAngle } from '../lib/bevel.js'

export default model({
  refs: [357],
  cat: '调速',
  facets: {
    motion: ['状态变化 → 位移', '空间复合运动'],
    purpose: ['调速与稳速'],
    scene: ['发动机', '工业传动'],
    also: ['空间运动'],
  },
  title: '陀螺调速器',
  type: '转速变化 → 转子偏转',
  desc: '外架绕立轴旋转，小锥齿沿固定轮滚动，同时带动倾斜的飞轮自转。',
  detail:
    '把转速调高，橙色转子逐渐接近竖直，它的轴端会改变高度。用转速参数表示平衡倾角，省略完整阀系，以球铰表示传动万向节。弹簧仅示意回位方向。',
  english: {
    title: 'Gyroscopic governor',
    summary:
      'The frame revolves about a vertical axis. A small bevel gear rolls on a fixed gear to spin the tilted flywheel.',
    detail:
      'Raise the speed setting and watch the orange rotor approach vertical as its shaft end changes height. The speed setting determines the equilibrium tilt. A ball joint represents the universal joint, and the spring shows the return direction. The valve train is omitted.',
  },
  controls: [range('相对转速', 0.53, 1.55, 0.01, 1, '×'), range('弹簧预置', 7, 24, 1, 13, '°')],

  build(g, [v, pre]) {
    const h = -2.614,
      a = (pre + 21 - 16 * v) * deg
    bench(g, h, 5.427, 5.476)
    const V = gearbox(g),
      frame = group(g)
    const fixed = lateral(V, 1, PI)
    bevel(fixed, 24, 14, 0.073, dark)
    const side = lateral(gearbox(frame), -1)
    const wheel = bevel(side, 14, 24, 0.073, iron)
    pin(side, 0, 0, 0.189, 1.611)
    rodY(g, paint, 0, -1.575, 0, 0.237, 2.012)
    sector(frame, iron, 0, 0, 0, 2.014, 1.858, -1.362, PI + 1.362, 0.201)
    const arm = group(frame)
    arm.rotation.z = a
    const axle = lateral(arm)
    disc(axle, bright, 0, 0, 0.813, 0.094, 1.693)
    ball(arm, brass, 0, 0, 0, 0.226)
    const rotor = pulley(axle, 0, 0, 1.062, 0.867, orange, 0.254, 5)
    const P = [1.578 * cos(a), 1.578 * sin(a), 0]
    coil(frame, brass, [P[0], P[1] + 0.158, 0], [1.103, 1.552, 0], 0.116, 0.019)
    ring(arm, dark, 1.578, 0, 0, 0.161, 0.11, 0.197).rotation.y = PI / 2
    for (const s of [-1, 1]) box(frame, dark, -1.746, s * 0.034, 0, 0.364, 0.209, 0.113)
    return {
      move(t) {
        frame.rotation.y = t * v
        wheel.rotation.z = bevelAngle(t * v, 24, 14)
        rotor.rotation.z = (-t * v * 24) / 14
      },
      labels: [tag('转子', rotor, 0, 0.694, 0.163), tag('锥轮', wheel, 0, 0, 1.144, -1)],
    }
  },
})
