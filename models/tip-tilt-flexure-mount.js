import {
  model,
  range,
  bench,
  group,
  rodY,
  iron,
  bright,
  dark,
  ball,
  brass,
  strut,
  orange,
  teal,
  box,
  glass,
  asin,
  sin,
  V,
  tag,
} from '../lib/solid.js'
import { ray, cyan, laser } from '../lib/assemblies/optics.js'
import { visual } from '../lib/flow.js'
import { rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 110,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['直线 → 摆动', '空间复合运动'],
    purpose: ['导向与支承', '通光调节'],
    scene: ['微机电', '摄影与影像'],
    also: ['光学'],
  },
  title: '柔性微调镜架',
  type: '直线 → 摆动',
  desc: '两个独立微调输入绕柔性铰链改变镜面法向，查看反射点偏移。',
  detail:
    '镜面背部由一个柔性支点和两根微调支柱支承。进给量改变镜面法线，入射线按反射关系投到上方参考面。拉长光程可以放大光斑位移。',
  english: {
    title: 'Tip-tilt flexure mount',
    summary: 'Two actuators tip a mirror about a compliant support.',
    detail:
      'The actuator displacements change the mirror normal. A reflected ray meets an overhead reference plane. Increase the propagation distance to magnify spot motion.',
  },
  keywords: '两轴进给量 光程',
  angle: 58,
  controls: [
    range('横轴进给', -0.25, 0.25, 0.01, 0.19),
    range('纵轴进给', -0.23, 0.23, 0.01, -0.14),
    range('光程', 1.8, 3.6, 0.1, 2.8),
  ],
  build(g, [dx, dz, distance]) {
    bench(g, -1.656, 5.771, 4.941)
    const frame = group(g)
    rodY(frame, iron, 0, 0.184, 0, 1.496, 0.244)
    rodY(frame, bright, 0, 0.339, 0, 1.432, 0.064)
    const q = [
      [-0.724, -0.731],
      [0.821, -0.731],
      [-0.724, 0.823],
    ]
    const actuators = q.map(([x, z], i) => {
      rodY(g, dark, x, -1.277, z, 0.259, 0.723)
      ball(frame, brass, x, -0.031, z, 0.119)
      return strut(g, i ? orange : teal, [x, -0.886, z], [x, -0.187, z], i ? 0.119 : 0.07)
    })
    const input = ray(g, cyan, 0.019),
      output = ray(g, laser, 0.019)
    const spot = visual(ball(g, laser, 0, distance, 0, 0.078))
    visual(box(g, glass, 0, distance + 0.049, 0, 4.074, 0.038, 3.807))
    return rig(
      (t, u) => {
        frame.rotation.set(-asin((dz * sin(t)) / 1.554), 0, asin((dx * (2 * u - 1)) / 1.545), 'ZXY')
        const rotate = p => p.applyQuaternion(frame.quaternion)
        const fixed = V(q[0][0], -0.031, q[0][1])
        frame.position.copy(fixed.clone().sub(rotate(fixed)))
        const point = (x, y, z) => rotate(V(x, y, z)).add(frame.position)
        actuators.forEach((o, i) => {
          const [x, z] = q[i]
          o.join([x, -0.896, z], point(x, -0.175, z).toArray())
        })
        const n = rotate(V(0, 1, 0)),
          P = point(0, 0.371, 0)
        const hit = V(0, P.dot(n) / n.y, 0),
          direction = V(0, -1, 0).reflect(n)
        const target = hit.clone().addScaledVector(direction, (distance - hit.y) / direction.y)
        input.join([0, distance - 0.074, 0], hit.toArray())
        output.join(hit.toArray(), target.toArray())
        spot.position.copy(target)
      },
      tag('柔性支点', actuators[0], 0, 0, 0.107, -1),
      tag('调节镜面', frame, 0.618, 0.382, 0.605),
      tag('反射光斑', spot, 0, 0, 0.088)
    )
  },
})
