import {
  model,
  range,
  deg,
  bench,
  V,
  group,
  rodY,
  brass,
  dark,
  bright,
  paint,
  orange,
  steel,
  teal,
  strut,
  mix,
  tan,
  cos,
  sin,
  tag,
} from '../lib/solid.js'
import { pillar, washerY } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 7,
  cat: '连杆',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['导向与支承', '折叠与展开'],
    scene: ['机器人', '建筑与家具'],
    also: ['空间运动'],
  },
  title: '贝内特空间四杆',
  type: '摆动 → 摆动',
  desc: '四根铰轴两两相邻却不相交，也不平行，四杆仍能连续折转。',
  detail:
    '这里选用等长的贝内特四杆。相对两杆的扭角匹配，每一根杆都沿相邻轴的公垂线布置。轴的位置和方向由同一套闭环几何求出。两端套环分居轴心两侧，便于观察。',
  tryIt: [
    '切到俯视图，看上方横杆何时离开底杆正上方。改变扭角，比较从动臂的摆角读数。',
    'In Top view, watch the upper link leave the vertical plane of the base. Vary the twist and compare follower angles.',
  ],
  reading: [
    {
      label: 'WO 2004/057134 · Deployable structure',
      url: 'https://patents.google.com/patent/WO2004057134A1/en',
    },
  ],
  english: {
    title: 'Bennett spatial linkage',
    summary: 'An overconstrained loop stays mobile even though adjacent hinge axes are skew.',
    detail:
      'This equal-span Bennett linkage has matched twists on opposite links. Each common normal fixes an axis spacing. Solving the loop sets the moving hinge directions as well as their positions. Sleeves sit on opposite sides of each joint.',
    keywords: 'Bennett linkage|skew four bar|overconstrained',
  },
  keywords: '贝奈特 过约束 空间四杆 扭角',
  angle: 83,
  viewDirection: [7, 7, 11],
  controls: [range('相邻轴扭角', 23, 59, 1, 41, '°'), range('公垂线长度', 2.16, 2.88, 0.03, 2.52)],
  build(g, [twist, length]) {
    const a = (twist * deg) / 2,
      L = length
    bench(g, -1.877, 7.437, 4.512)
    const A = V(-L / 2, -1.142, 0),
      B = V(L / 2, -1.142, 0)
    for (const p of [A, B]) pillar(g, p.x, -1.877, p.y - 0.201, 0, 0.311, 0.362)
    const joints = Array.from({ length: 4 }, () => {
      const o = group(g)
      rodY(o, brass, 0, 0, 0, 0.072, 0.796)
      for (const s of [-1, 1]) {
        washerY(o, dark, 0, s * 0.139, 0, 0.178, 0.092, 0.233)
        rodY(o, bright, 0, s * 0.329, 0, 0.132, 0.093)
      }
      return o
    })
    const bars = [paint, orange, steel, teal].map(m => strut(g, m, [0, 0, 0], [1, 0, 0], 0.091))
    const up = V(0, 1, 0)
    let follower
    return measured(
      (t, u) => {
        const theta = mix(0.607, 1.997, u)
        // In the equal-span case, closure reduces to a half-angle ratio.
        follower = 2 * Math.atan(tan(theta / 2) / cos(2 * a))
        const C = B.clone().add(V(L * cos(follower), L * sin(follower) * cos(a), -L * sin(follower) * sin(a)))
        const D = A.clone().add(V(L * cos(theta), L * sin(theta) * cos(a), L * sin(theta) * sin(a)))
        const corners = [A, B, C, D]
        const sides = corners.map((p, i) => corners[(i + 1) % 4].clone().sub(p).normalize())
        const axes = sides.map((s, i) => sides[(i + 3) % 4].clone().cross(s).normalize())
        corners.forEach((p, i) => {
          const k = (i + 1) % 4
          joints[i].position.copy(p)
          joints[i].quaternion.setFromUnitVectors(up, axes[i])
          const s = i % 2 ? 0.139 : -0.139
          const p1 = p.clone().addScaledVector(axes[i], s).addScaledVector(sides[i], 0.194)
          const p2 = corners[k].clone().addScaledVector(axes[k], s).addScaledVector(sides[i], -0.194)
          bars[i].join(p1.toArray(), p2.toArray())
        })
      },
      '从动臂摆角',
      () => follower / deg,
      '°',
      tag('空间铰轴', joints[3], 0, 0.376, 0, -1),
      tag('从动臂', bars[1], 0, 0, 0.09),
      tag('对边连杆', bars[2], 0, 0, 0.09)
    )
  },
})
