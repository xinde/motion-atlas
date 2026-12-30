import {
  model,
  range,
  box,
  orange,
  teal,
  disc,
  steel,
  brass,
  dark,
  xy,
  crossing,
  face,
  tag,
} from '../lib/solid.js'
import { panel, pine, blade, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 4,
  modern: true,
  cat: '连杆',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['折叠与展开', '导向与支承'],
    scene: ['建筑与家具'],
  },
  title: '橱柜大角度暗铰链',
  type: '摆动 → 摆动',
  desc: '多连杆让厚门先向外避开侧板，再大角度打开。',
  detail:
    '俯看的装配投影中，两根不等长摇臂同时约束安装杯。门板随短连板平移和转动，转轴位置并不固定。改变铰点间距可比较门边的避让量。',
  english: {
    title: 'Wide-angle concealed hinge',
    summary: 'Two offset arms move the cup away from the cabinet as the door swings.',
    detail:
      'The two links constrain a short coupler. A circle intersection locates the second joint, so the instantaneous hinge center moves. Compare the clearance with different pivot offsets.',
  },
  keywords: '门板厚度 铰点偏置',
  angle: 92,
  controls: [range('门板厚度', 0.18, 0.44, 0.02, 0.3), range('铰点偏置', 0.64, 0.76, 0.01, 0.72)],
  build(g, [thick, gap]) {
    panel(g, 6.7, 4.3)
    box(g, pine, -0.91, -0.452, 0.14, 2.987, 0.456, 0.244)
    const a = blade(g, orange, -0.56, -0.1, 0.107, 1.05, 0.21, 0.172)
    const b = blade(g, teal, gap - 0.56, -0.1, 0.319, 1.16, 0.238, 0.16)
    disc(g, steel, gap - 0.56, -0.1, 0.121, 0.153, 0.225)
    const cup = blade(g, steel, 0, 0, 0.558, 0.713, 0.258, 0.163)
    disc(cup, brass, 0, 0, -0.192, 0.078, 0.213)
    const door = box(cup, pine, 1, 0, 0.28, 2.648, thick, 0.306)
    box(cup, dark, 0.442, 0, 0.133, 1.126, 0.387, 0.108)
    return rig(
      (t, u) => {
        const phi = 0.57 + 2.473 * u,
          c = xy(-0.56, -0.1, 1.05, phi),
          pivot = [gap - 0.56, -0.1]
        const d = crossing(c, pivot, 0.713, 1.16, 1)
        a.rotation.z = phi
        face(b, pivot, d)
        face(cup, c, d)
      },
      tag('安装杯', cup, 0.487, 0, 0.091, -1),
      tag('柜门', door, 0.98, 0, 0.161)
    )
  },
})
