import {
  model,
  range,
  xy,
  deg,
  iron,
  teal,
  steel,
  disc,
  brass,
  orange,
  group,
  box,
  dark,
  paint,
  crossing,
  angle,
  sqrt,
  place,
  face,
  tag,
} from '../lib/solid.js'
import { panel, drum, blade, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 76,
  modern: true,
  cat: '连杆',
  facets: {
    motion: ['旋转 → 直线', '摆动 → 摆动'],
    purpose: ['行程调节', '压缩'],
    scene: ['发动机', '汽车'],
    also: ['活塞'],
  },
  title: '多连杆可变压缩比',
  type: '旋转 → 直线',
  desc: '控制轴移动下连杆支点，观察活塞上止点如何改变。',
  detail:
    '控制轴带动偏心支点，使下连杆在曲轴转动时改变姿态。下连杆另一端再通过上连杆驱动活塞。保持相位不动调控制轴，比较活塞与缸盖的剩余高度。',
  english: {
    title: 'Variable compression linkage',
    summary: 'An eccentric control pivot changes the piston path through a multi-link crank.',
    detail:
      'The control link sets the attitude of the lower link. Its far end drives the piston through an upper rod. Hold the crank still and adjust the control shaft to compare deck clearance.',
  },
  keywords: '控制轴角 下连杆尺寸',
  angle: 60,
  controls: [range('控制轴角', -44, 51, 1, 12, '°'), range('下连杆长度', 1.12, 1.46, 0.01, 1.3)],
  build(g, [control, lower]) {
    panel(g, 5.988, 6.512)
    const axis = [-1.844, -1.046],
      base = xy(...axis, 0.283, control * deg)
    const rotor = drum(g, iron, 0, -1.083, 0.122, 0.627, 0.223)
    const reg = drum(g, teal, ...axis, 0.121, 0.537, 0.211)
    reg.rotation.z = control * deg
    const tie = blade(g, steel, ...base, 0.473, 1.683, 0.206, 0.213)
    disc(g, brass, ...base, 0.312, 0.098, 0.097)
    const balance = blade(g, orange, 0, 0, 0.744, lower + 0.814, 0.271, 0.174)
    disc(balance, brass, lower, 0, -0.198, 0.119, 0.167)
    const rod = blade(g, brass, 0, 0, 0.996, 3.083, 0.187, 0.174)
    const piston = group(g, 0.446, 0, 0.254)
    box(piston, steel, 0, 0, 0, 1.128, 0.681, 0.427)
    for (const s of [-1, 1]) {
      box(piston, dark, 0, s * 0.207, 0.214, 1.142, 0.067, 0.089)
      box(g, iron, 0.446 + s * 0.742, 1.781, 0.252, 0.297, 2.493, 0.45)
    }
    box(g, paint, 0.446, 3.079, 0.257, 1.887, 0.132, 0.453)
    disc(piston, orange, 0, 0, 0.433, 0.125, 0.394)
    const crank = disc(g, brass, 0, 0, 0.371, 0.099, 0.153)
    return rig(
      t => {
        const p = xy(0, -1.083, 0.397, t)
        const q = crossing(p, base, lower, 1.683, -1)
        const tip = xy(...p, 0.814, angle(q, p))
        const y = tip[1] + sqrt(3.083 ** 2 - (tip[0] - 0.446) ** 2)
        rotor.rotation.z = t
        place(crank, p)
        face(tie, base, q)
        face(balance, q, p)
        face(rod, tip, [0.446, y])
        piston.position.y = y
      },
      tag('控制偏心轴', reg, 0.239, 0, 0.179, -1),
      tag('下连杆', balance, 0.679, 0, 0.126, 1, 1),
      tag('上连杆', rod, 1.361, 0, 0.127)
    )
  },
})
