import {
  model,
  range,
  iron,
  PI,
  box,
  brass,
  xy,
  steel,
  tan,
  deg,
  abs,
  ball,
  bright,
  orange,
  disc,
  cos,
  sin,
  min,
  atan2,
  asin,
  hypot,
  tag,
} from '../lib/solid.js'
import { panel, drum, blade, span, rubber, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 68,
  modern: true,
  cat: '棘轮',
  facets: {
    motion: ['状态变化 → 位移', '直线 → 摆动'],
    purpose: ['制动与止逆', '锁定与释放'],
    scene: ['汽车'],
  },
  title: '安全带摆锤锁止',
  type: '状态变化 → 位移',
  desc: '车体加速度使惯性球离开低点，推起锁杆限制卷轴放带。',
  detail:
    '钢球受等效惯性作用向球座较高处滚动，举起触发杆。杆端拨爪靠近卷轴的锁止齿，放带随之停止。用规定运动展示触发顺序，未标定真实车辆的锁止条件。',
  english: {
    title: 'Inertia reel sensor',
    summary: 'An inertia ball rolls up a cup and actuates the reel catch.',
    detail:
      'The raised ball lifts the sensing lever. The pawl then reaches the reel teeth and payout stops. The sequence uses prescribed motion, without vehicle-specific trigger calibration.',
  },
  keywords: '加速度方向 球座坡度',
  angle: 96,
  controls: [range('加速度方向', -25, 25, 1, 17, '°'), range('球座坡角', 16, 35, 1, 26, '°')],
  build(g, [slope, seat]) {
    panel(g, 5.826, 5.103)
    const ringGear = drum(g, iron, 0.552, 0.867, 0.212, 1.293, 0.382)
    for (let i = 0; i < 18; i++) {
      const a = (i * PI) / 9
      box(ringGear, brass, ...xy(0, 0, 1.316, a), 0.045, 0.143, 0.216, 0.287, 0.027).rotation.z = a
    }
    const cup = ribbon(g, steel, 0.248, 0.122, 0.451, 44)
    const k = tan(seat * deg)
    cup.bend(v => [(v - 0.5) * 2.69, -2.122 + k * 1.345 * abs(2 * v - 1)])
    const mass = ball(g, bright, 0, 0, 0.293, 0.258)
    const catchArm = blade(g, orange, -1.407, -1.234, 0.691, 2.446, 0.131, 0.127)
    disc(g, steel, -1.407, -1.234, 0.323, 0.159, 0.597)
    box(catchArm, orange, 2.373, 0.162, 0, 0.151, 0.421, 0.13)
    const strap = span(g, rubber, 0.139, 0.17, 0.237)
    strap.between(-2.588, 2.373, 0.514, 2.373)
    return rig(
      (t, u) => {
        const travel = 0.946 * cos(slope * deg) * u
        mass.position.set(
          travel,
          -2.105 + 0.336 / cos(seat * deg) + k * travel,
          0.299 + 0.059 * sin(slope * deg) * u
        )
        mass.rotation.z = -travel / 0.258
        const h = mass.position.y + 1.234,
          d = travel + 1.407
        catchArm.rotation.z = min(0.219, atan2(h, d) + asin(0.333 / hypot(h, d)))
        ringGear.rotation.z = -min(travel, 0.404 / k) * 1.446
      },
      tag('惯性球', mass, 0, 0, 0.262, 1, 1),
      tag('锁止杆', catchArm, 0.67, 0, 0.155, -1),
      tag('卷收器', ringGear, 0, 0.584, 0.303)
    )
  },
})
