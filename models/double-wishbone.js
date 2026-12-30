import {
  model,
  range,
  bench,
  group,
  strut,
  orange,
  teal,
  disc,
  steel,
  box,
  iron,
  rodX,
  brass,
  PI,
  asin,
  sin,
  xy,
  crossing,
  angle,
  place,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { roadWheel } from '../lib/assemblies/road.js'

export default model({
  refs: [],
  project: 62,
  modern: true,
  cat: '车轮悬架',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['导向与支承', '平衡与补偿'],
    scene: ['汽车'],
    also: ['连杆'],
  },
  title: '双横臂独立悬架',
  type: '摆动 → 摆动',
  desc: '上下两根不同长度的横臂约束轮架，比较压缩时轮胎姿态。',
  detail:
    '上、下横臂分别围绕车架铰轴转动。由两圆交点求轮架上球头位置，整个行程保持轮架长度不变。缩短上臂后比较上跳时的轮胎外倾。',
  english: {
    title: 'Double wishbone',
    summary: 'Two unequal wishbones constrain a rigid upright.',
    detail:
      'The upper joint is the intersection of two circles, preserving both the arm length and the distance between ball joints. Compare camber in bump with a short upper arm.',
  },
  keywords: '上下臂长比 轮跳',
  angle: 73,
  controls: [range('上下臂长比', 0.65, 0.96, 0.01, 0.77), range('轮跳幅度', 0.21, 0.73, 0.02, 0.55)],
  build(g, [ratio, travel]) {
    bench(g, -2.501, 7.412, 3.955)
    const L = 2.645,
      H = 1.821,
      low = [-1.966, -0.972],
      high = [low[0] + L * (1 - ratio), low[1] + H]
    const arms = [low, high].map(([x, y], i) => {
      const o = group(g, x, y, 0),
        length = i ? L * ratio : L
      for (const s of [-1, 1]) {
        const z = s * 0.883
        pillar(g, x, -2.501, y + 0.085, s * 1.264, 0.273, 0.274)
        strut(o, i ? orange : teal, [0.179, 0, z], [length - 0.069, 0, 0.322 * s], 0.111)
        disc(o, steel, 0.039, 0, z, 0.131, 0.429)
      }
      disc(o, steel, length, 0, 0, 0.162, 0.582)
      return o
    })
    const knuckle = group(g)
    box(knuckle, iron, 0, H / 2, 0, 0.336, H - 0.359, 0.423)
    rodX(knuckle, brass, 0.482, H / 2, 0, 0.188, 0.707)
    roadWheel(knuckle, 1.072, H / 2, 0, 1.224, 0.697).rotation.y = PI / 2
    return rig(
      t => {
        const a = asin((travel * sin(t)) / L)
        const b = xy(...low, L, a)
        const c = crossing(high, b, L * ratio, H, 1)
        arms[0].rotation.z = a
        arms[1].rotation.z = angle(high, c)
        place(knuckle, b, angle(b, c) - PI / 2)
      },
      tag('上横臂', arms[1], 0.81, 0, 0.703, -1),
      tag('下横臂', arms[0], 1.525, 0, 0.623, -1, 1),
      tag('轮架', knuckle, 0.294, 0.561, 0.218)
    )
  },
})
