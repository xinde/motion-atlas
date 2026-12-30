import {
  model,
  range,
  box,
  iron,
  orange,
  steel,
  teal,
  disc,
  brass,
  dark,
  PI,
  ring,
  deg,
  sin,
  place,
  xy,
  tag,
} from '../lib/solid.js'
import { panel, blade, rig } from '../lib/assemblies/exhibit.js'
import { visual } from '../lib/flow.js'
import { cyan, laser } from '../lib/assemblies/optics.js'

export default model({
  refs: [],
  project: 87,
  modern: true,
  cat: '并联机构',
  facets: {
    motion: ['摆动 → 摆动', '摆动 → 直线'],
    purpose: ['导向与支承', '轨迹绘制'],
    scene: ['机器人', '仪器仪表'],
    also: ['连杆'],
  },
  title: '远心转动支架',
  type: '摆动 → 摆动',
  desc: '复合平行四边形使工具始终通过空间里的同一虚拟支点。',
  detail:
    '近端平行四边形让两根横杆保持水平，远端工具座与输入摆臂平行。两横杆长度相同，因此工具轴延长线始终通过十字标出的虚拟转心。进深可独立调节。',
  english: {
    title: 'Remote center of motion',
    summary: 'A pair of parallelograms preserves a virtual center of rotation.',
    detail:
      'The first parallelogram holds the cross links horizontal. The remote guide stays parallel to the input crank, so the tool axis always passes through the marked point even when insertion changes.',
  },
  keywords: '进深 摆角',
  angle: 59,
  controls: [range('工具进深', 0.21, 1.17, 0.02, 0.79), range('摆角', 11, 36, 1, 28, '°')],
  build(g, [depth, arc]) {
    panel(g, 7.843, 6.194)
    const A = [-1.841, 1.126],
      B = [-2.936, 1.126],
      w = 3.145,
      r = 1.512
    const O = [A[0] + w, A[1]]
    box(g, iron, -2.358, A[1], 0.093, 1.643, 0.467, 0.161)
    const crank = blade(g, orange, ...A, 0.303, 2.798, 0.224, 0.191)
    const mate = blade(g, steel, ...B, 0.301, r, 0.221, 0.191)
    const upper = blade(g, steel, 0, 0, 0.56, w + 1.095, 0.205, 0.168)
    const lower = blade(g, teal, 0, 0, 0.572, w, 0.207, 0.184)
    disc(crank, brass, r, 0, 0.126, 0.095, 0.081)
    const sleeve = blade(g, dark, 0, 0, 0.812, 1.286, 0.329, 0.164)
    const tool = blade(g, brass, 0, 0, 1.017, 3.108, 0.113, 0.104, false)
    for (let i = 0; i < 2; i++)
      visual(box(g, cyan, ...O, 1.211, 0.566, 0.034, 0.03, 0.008)).rotation.z = (i * PI) / 2
    visual(ring(g, laser, ...O, 1.184, 0.168, 0.143, 0.018, 0.002))
    return rig(
      t => {
        const a = -PI / 2 + arc * deg * sin(t)
        crank.rotation.z = mate.rotation.z = a
        place(upper, xy(...B, r, a))
        place(lower, xy(...A, 2.798, a))
        place(sleeve, xy(...O, r, a), a)
        place(tool, xy(...O, -depth, a), a)
      },
      tag('虚拟转心', g, ...O, 1.226),
      tag('输入摆臂', crank, 0.786, 0, 0.112, -1),
      tag('工具导套', sleeve, 0.593, 0, 0.136, 1, 1)
    )
  },
})
